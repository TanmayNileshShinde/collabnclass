import { Request, Response } from "express";
import dotenv from "dotenv";
import express from "express";
import Groq from "groq-sdk";
import { verifyAuth } from "./stream";

dotenv.config();

const router = express.Router();

let groqClient: Groq | null = null;
const getGroqClient = (): Groq | null => {
  if (groqClient) return groqClient;
  if (!process.env.GROQ_API_KEY) return null;
  groqClient = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
  return groqClient;
};

// In-memory sliding window rate limiter: 20 requests per minute per identifier
const requestTimestamps = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 60 seconds
const MAX_REQUESTS_PER_WINDOW = 20; // 20 requests per minute
const PRUNE_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

const sweepRateLimiter = (now = Date.now()) => {
  for (const [k, v] of requestTimestamps.entries()) {
    const active = v.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) {
      requestTimestamps.delete(k);
    } else {
      requestTimestamps.set(k, active);
    }
  }
};

// Periodic background cleanup of expired rate limit entries to prevent memory buildup
const rateLimiterSweepInterval = setInterval(() => {
  sweepRateLimiter();
}, PRUNE_INTERVAL_MS);
rateLimiterSweepInterval.unref();

const pruneRateLimiter = (now: number) => {
  if (requestTimestamps.size > 1000) {
    sweepRateLimiter(now);
  }
};

const checkRateLimit = (key: string): { allowed: boolean; retryAfter?: number } => {
  const now = Date.now();
  pruneRateLimiter(now);
  const timestamps = (requestTimestamps.get(key) || []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = timestamps[0];
    const retryAfter = Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfter: Math.max(1, retryAfter) };
  }

  timestamps.push(now);
  requestTimestamps.set(key, timestamps);
  return { allowed: true };
};

// Short cooldown when primary model hits 429 so subsequent requests skip straight to fallback
const PRIMARY_MODEL = "llama-3.3-70b-versatile";
const FALLBACK_MODEL = "llama-3.1-8b-instant";
const MODEL_COOLDOWN_MS = 60 * 1000;
let primaryCooldownUntil = 0;

// Chat endpoint with authentication & rate limiting
router.post("/chatbot", verifyAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId || null;

    // apply limit
    const rateLimitKey = userId || req.ip || req.socket.remoteAddress || "anonymous";
    const rateCheck = checkRateLimit(rateLimitKey);

    if (!rateCheck.allowed) {
      res.setHeader("Retry-After", String(rateCheck.retryAfter || 60));
      return res.status(429).json({
        error: `Rate limit exceeded. Please wait ${rateCheck.retryAfter} seconds before sending another message.`,
      });
    }

    const { message, conversationHistory = [] } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res
        .status(400)
        .json({ error: "A valid 'message' string is required." });
    }

    const sanitizedMessage = message.trim();
    if (sanitizedMessage.length > 4000) {
      return res
        .status(400)
        .json({ error: "Message exceeds maximum allowed length of 4000 characters." });
    }

    const groq = getGroqClient();
    if (!groq) {
      return res.status(503).json({
        error: "AI Chatbot is currently unavailable. Set GROQ_API_KEY in backend .env to enable.",
      });
    }

    // groq context
    let contextMessages: { role: "system" | "user" | "assistant"; content: string }[] = [];

    // recent history
    if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
      contextMessages = conversationHistory
        .slice(-6)
        .filter((msg: any) => msg && typeof msg.content === "string" && msg.content.trim())
        .map((msg: any) => ({
          role: (msg.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
          content: String(msg.content).trim().slice(0, 4000),
        }));
    }
    contextMessages.push({
      role: "user",
      content: sanitizedMessage,
    });

    const systemPrompt = `You are a helpful AI assistant for video meetings. You help users with:
    - Meeting management and scheduling
    - Technical troubleshooting
    - Meeting etiquette and best practices
    - Note-taking and action items
    - General meeting assistance

    Be concise, friendly, and helpful. Keep responses under 150 words when possible.`;

    // groq api with graceful fallback & cooldown for rate limits (429), model availability, or transient 5xx failures
    const primaryInCooldown = Date.now() < primaryCooldownUntil;
    let completion;
    let usedModel = primaryInCooldown ? FALLBACK_MODEL : PRIMARY_MODEL;
    let usedFallback = primaryInCooldown;
    const requestOptions = { timeout: 15000 };
    const payload = {
      messages: [
        { role: "system" as const, content: systemPrompt },
        ...contextMessages,
      ],
      max_tokens: 500,
      temperature: 0.7,
    };
    if (primaryInCooldown) {
      completion = await groq.chat.completions.create(
        { model: FALLBACK_MODEL, ...payload },
        requestOptions
      );
    } else {
      try {
        completion = await groq.chat.completions.create(
          { model: usedModel, ...payload },
          requestOptions
        );
      } catch (groqErr: any) {
        const status = groqErr?.status;
        const shouldRetryFallback =
          !status || status >= 500 || status === 404 || status === 429;
        if (!shouldRetryFallback) {
          throw groqErr;
        }
        if (status === 429) {
          primaryCooldownUntil = Date.now() + MODEL_COOLDOWN_MS;
        }
        console.warn("Primary Groq model failed, trying fallback model:", groqErr);
        usedModel = FALLBACK_MODEL;
        usedFallback = true;
        completion = await groq.chat.completions.create(
          { model: usedModel, ...payload },
          requestOptions
        );
      }
    }

    const response =
      completion.choices[0]?.message?.content ||
      "I'm here to help with your meeting! What would you like to know?";

    res.json({ response, model: usedModel, usedFallback });
  } catch (error: any) {
    console.error("Chatbot error:", error);
    const isRateLimit =
      error?.status === 429 ||
      (typeof error?.message === "string" && error.message.toLowerCase().includes("rate limit"));

    if (isRateLimit) {
      res.setHeader("Retry-After", "30");
      return res.status(429).json({
        error: "AI service rate limit exceeded. Please wait a moment before asking again.",
      });
    }

    res.status(500).json({
      error: "Failed to process message",
    });
  }
});

export { router as chatbotRoutes };
