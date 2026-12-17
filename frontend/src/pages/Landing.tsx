import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/contexts/ThemeContext";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  PenTool,
  Bot,
  Video,
  Sun,
  Moon,
  Menu,
  X,
  Plus,
  Minus,
  Radio,
} from "lucide-react";

type PageKey = "overview" | "platform" | "workflow" | "faq";

interface PageMeta {
  key: PageKey;
  num: string;
  label: string;
  h1: string;
  lead: string;
  bubble: string;
  tint: string;
}

const PAGES: PageMeta[] = [
  {
    key: "overview",
    num: "01",
    label: "Overview",
    h1: "TEACH, CODE & COLLABORATE — BUILT FOR LIVE CLASSROOMS.",
    lead: "A real-time virtual classroom combining ultra-low-latency WebRTC video, an infinite Excalidraw whiteboard, live GitHub repo inspection, and an AI study copilot.",
    bubble: "Zero-lag WebRTC.",
    tint: "linear-gradient(180deg, rgba(79,174,232,0.18) 0%, rgba(143,212,245,0.08) 65%, rgba(31,23,17,0.35) 100%)",
  },
  {
    key: "platform",
    num: "02",
    label: "Platform",
    h1: "FOUR CORE TOOLS, ONE UNIFIED WORKSPACE.",
    lead: "Switch seamlessly between HD video tiles, collaborative sketching, live repository trees, and instant AI explanations without leaving your room.",
    bubble: "Canvas synced live!",
    tint: "linear-gradient(180deg, rgba(45,181,173,0.72) 0%, rgba(122,219,211,0.45) 65%, rgba(31,23,17,0.48) 100%)",
  },
  {
    key: "workflow",
    num: "03",
    label: "Workflow",
    h1: "FIVE STEPS. ZERO SETUP FRICTION.",
    lead: "Launch a personal room or generate an 8-character meeting code in seconds. Students join straight from their browser with automatic attendance tracking.",
    bubble: "Five steps. Ready.",
    tint: "linear-gradient(180deg, rgba(181,74,28,0.78) 0%, rgba(35,122,91,0.72) 70%, rgba(31,23,17,0.6) 100%)",
  },
  {
    key: "faq",
    num: "04",
    label: "Stack & FAQ",
    h1: "BUILT FOR SPEED, SECURITY & CLARITY.",
    lead: "Powered by Stream Video, Clerk Auth, Supabase, Excalidraw, and Groq Llama 3.3 failover. Every session stays responsive on desktop and mobile.",
    bubble: "Ask anything!",
    tint: "linear-gradient(180deg, rgba(91,181,236,0.45) 0%, rgba(245,184,149,0.58) 65%, rgba(31,23,17,0.55) 100%)",
  },
];

const PLATFORM_TABS = [
  {
    id: "video",
    label: "VIDEO",
    title: "WEBRTC ULTRA-LOW LATENCY VIDEO",
    desc: "Adaptive HD multi-participant mesh with active speaker focus, preflight mic/camera controls, and crisp 60fps screen sharing.",
    tags: ["<45ms Latency", "60fps Screen Share", "Preflight Controls"],
    icon: Video,
  },
  {
    id: "canvas",
    label: "CANVAS",
    title: "INFINITE COLLABORATIVE WHITEBOARD",
    desc: "Powered by Excalidraw with real-time multi-user sync, freehand diagrams, architecture blocks, and instant snapshot export.",
    tags: ["Excalidraw Sync", "Architecture Blocks", "PNG Export"],
    icon: PenTool,
  },
  {
    id: "ai",
    label: "AI COPILOT",
    title: "IN-MEETING AI STUDY ASSISTANT",
    desc: "Summarize lectures, explain algorithms, or generate 3 quick quiz questions on demand using Groq Llama 3.3 with 8B failover.",
    tags: ["Llama 3.3 70B", "Auto Failover", "Markdown + Code"],
    icon: Bot,
  },
  {
    id: "github",
    label: "GITHUB",
    title: "LIVE GITHUB REPOSITORY EXPLORER",
    desc: "Paste any public GitHub repository URL to inspect file trees, read syntax-highlighted source code, and walk through PRs live.",
    tags: ["File Tree Browser", "Syntax Highlight", "Cached API"],
    icon: Code2,
  },
];

const WORKFLOW_STEPS = [
  { num: "01", title: "Create Room", desc: "Start an instant session or open your permanent instructor room." },
  { num: "02", title: "Share Code", desc: "Send the link or 8-character PIN for frictionless entry." },
  { num: "03", title: "Draw & Code", desc: "Collaborate on the live Excalidraw canvas and GitHub explorer." },
  { num: "04", title: "Ask Copilot", desc: "Generate summaries, code explanations, and quizzes mid-lecture." },
  { num: "05", title: "Export CSV", desc: "Review session recordings and download attendance CSV in 1 click." },
];

const FAQS = [
  {
    num: "01",
    q: "Do students need to install any software or extensions?",
    a: "No. CollabClass runs 100% in the browser using WebRTC video, Excalidraw canvas, and cloud-synced attendance.",
  },
  {
    num: "02",
    q: "How does the in-meeting AI Copilot handle high traffic?",
    a: "The backend routes requests to Groq Llama 3.3 70B with automatic 429/5xx failover to Llama 3.1 8B Instant and a 15-second timeout.",
  },
  {
    num: "03",
    q: "Can hosts export attendance after a lecture?",
    a: "Yes. Every meeting tracks join/leave timestamps in Supabase and lets hosts download a formatted CSV report with one click.",
  },
  {
    num: "04",
    q: "How do instructors share live codebases without switching tabs?",
    a: "The built-in GitHub Repository Explorer fetches any public repo tree and renders syntax-highlighted files right beside the video tiles.",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [pageIdx, setPageIdx] = useState(0);
  const [curtainKey, setCurtainKey] = useState(0);
  const [activeTab, setActiveTab] = useState("video");
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>("01");
  const [showLoader, setShowLoader] = useState(() => {
    try {
      return sessionStorage.getItem("cc_beboldr_loaded") !== "1";
    } catch {
      return false;
    }
  });
  const [loadPct, setLoadPct] = useState(0);

  useEffect(() => {
    if (!showLoader) return;
    let p = 0;
    const id = setInterval(() => {
      p = Math.min(100, p + 20);
      setLoadPct(p);
      if (p >= 100) {
        clearInterval(id);
        setTimeout(() => {
          setShowLoader(false);
          try {
            sessionStorage.setItem("cc_beboldr_loaded", "1");
          } catch {
            // ignore storage errors
          }
        }, 200);
      }
    }, 65);
    return () => clearInterval(id);
  }, [showLoader]);

  const currentPage = PAGES[pageIdx];

  const switchPage = (nextIdx: number) => {
    const normalized = (nextIdx + PAGES.length) % PAGES.length;
    if (normalized === pageIdx) return;
    setCurtainKey((k) => k + 1);
    setPageIdx(normalized);
    setMenuOpen(false);
  };

  return (
    <div className="bb-shell">
      {/* Halftone Preloader */}
      {showLoader && (
        <div className={`bb-preloader ${loadPct >= 100 ? "is-leaving" : ""}`}>
          <span className="bb-corner-sq tl" />
          <span className="bb-corner-sq tr" />
          <span className="bb-corner-sq bl" />
          <span className="bb-corner-sq br" />
          <div className="bb-telemetry-rail">
            COLLABCLASS · WEBRTC CHECK · LATENCY &lt;45MS · READY
          </div>
          <div style={{ textAlign: "center", maxWidth: 420 }}>
            <div className="bb-wordmark-sub" style={{ marginBottom: 10 }}>
              VIRTUAL CLASSROOM STUDIO
            </div>
            <div className="bb-h1" style={{ marginBottom: 18 }}>
              COLLABCLASS
            </div>
            <div
              style={{
                width: 260,
                height: 8,
                background: "rgba(31,23,17,0.14)",
                margin: "0 auto 12px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${loadPct}%`,
                  height: "100%",
                  background: "#E0672B",
                  transition: "width 70ms linear",
                }}
              />
            </div>
            <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 12, color: "var(--bb-muted)" }}>
              WAKING UP... {String(loadPct).padStart(3, "0")}%
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Torn-Paper Curtain Sweep */}
      {curtainKey > 0 && <div key={curtainKey} className="bb-curtain-sweep" />}

      {/* LEFT COLUMN: Persistent Warm-Stone Torn Paper */}
      <aside className="bb-left-paper">
        <div className="bb-torn-edge" aria-hidden="true" />

        {/* Top Wordmark */}
        <div>
          <div className="bb-wordmark">
            <span
              style={{
                width: 32,
                height: 32,
                background: "#1F1711",
                color: "#E0672B",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--bb-font-pixel)",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              CC
            </span>
            <div>
              <div className="bb-wordmark-title">collabclass</div>
              <div className="bb-wordmark-sub">live studio · {currentPage.num}/04</div>
            </div>
          </div>
        </div>

        {/* Center Hero Copy & CTAs */}
        <div style={{ margin: "auto 0" }}>
          <h1 className="bb-h1">{currentPage.h1}</h1>
          <p className="bb-lead">{currentPage.lead}</p>

          <div className="bb-cta-row">
            <button
              type="button"
              onClick={() => navigate("/sign-in")}
              className="bb-btn-primary"
            >
              <span>Enter Classroom</span>
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => switchPage(pageIdx + 1)}
              className="bb-btn-outline"
            >
              <span>Next: {PAGES[(pageIdx + 1) % PAGES.length].label}</span>
            </button>
          </div>

          <div className="bb-marquee-label">Stack Built</div>
          <div className="bb-marquee" aria-hidden="true">
            <div className="bb-marquee-track">
              <span>WEBRTC MESH</span>
              <span>·</span>
              <span>EXCALIDRAW</span>
              <span>·</span>
              <span>GROQ LLAMA 3</span>
              <span>·</span>
              <span>GITHUB API</span>
              <span>·</span>
              <span>CLERK AUTH</span>
              <span>·</span>
              <span>SUPABASE</span>
              <span>·</span>
              <span>WEBRTC MESH</span>
              <span>·</span>
              <span>EXCALIDRAW</span>
              <span>·</span>
              <span>GROQ LLAMA 3</span>
              <span>·</span>
              <span>GITHUB API</span>
            </div>
          </div>
        </div>

        {/* Bottom-Left 1-Bit Pixel Character + Speech Bubble */}
        <div className="bb-pixel-mascot-wrap">
          <svg width="68" height="68" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            {/* Pixel stool & seated student */}
            <rect x="8" y="6" width="8" height="8" fill="#1F1711" />
            <rect x="9" y="8" width="6" height="5" fill="#DDD3C4" />
            <rect x="10" y="9" width="2" height="2" fill="#1F1711" />
            <rect x="13" y="9" width="2" height="2" fill="#1F1711" />
            <rect x="7" y="14" width="10" height="8" fill="#1F1711" />
            <rect x="17" y="15" width="5" height="2" fill="#1F1711" />
            <rect x="7" y="22" width="3" height="6" fill="#1F1711" />
            <rect x="13" y="22" width="3" height="6" fill="#1F1711" />
            <rect x="4" y="20" width="3" height="8" fill="#5B534B" />
            {/* Kite line extending right */}
            <line x1="22" y1="15" x2="32" y2="8" stroke="#E0672B" strokeWidth="1.2" />
          </svg>
          <div className="bb-speech-bubble">{currentPage.bubble}</div>
        </div>
      </aside>

      {/* RIGHT COLUMN: Illustrated Atmospheric World + Internal Scroll */}
      <main className="bb-right-world" role="region" aria-label="CollabClass Showcase">
        <div className="bb-world-backdrop" aria-hidden="true">
          <img src="/art/beboldr-sky.jpg" alt="" />
          <div className="bb-world-tint" style={{ background: currentPage.tint }} />
        </div>

        {/* Floating Burnt-Orange Kite in Sky */}
        <svg
          width="36"
          height="46"
          viewBox="0 0 36 46"
          fill="none"
          aria-hidden="true"
          style={{ position: "fixed", top: 54, left: "48%", zIndex: 4, pointerEvents: "none" }}
        >
          <polygon points="18,2 34,18 18,34 2,18" fill="#E0672B" stroke="#1F1711" strokeWidth="1.5" />
          <line x1="18" y1="2" x2="18" y2="34" stroke="#EFE6D2" strokeWidth="1" />
          <line x1="2" y1="18" x2="34" y2="18" stroke="#EFE6D2" strokeWidth="1" />
          <path d="M18 34 Q22 40 16 45" stroke="#EFE6D2" strokeWidth="1.5" fill="none" />
        </svg>

        <div className="bb-world-content">
          {/* VIEW 01: OVERVIEW + 3 CHROME POLE MONITORS */}
          {currentPage.key === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              <div>
                <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#1F1711", opacity: 0.78 }}>
                  LIVE WORKSPACE PREVIEW
                </div>
                <h2 style={{ margin: "6px 0 0", fontFamily: "var(--bb-font-pixel)", fontSize: "clamp(1.3rem, 2.2vw, 1.8rem)", color: "#1F1711" }}>
                  Three live studios, one room.
                </h2>
              </div>

              <div className="bb-monitors-stage">
                <div className="bb-pole-unit">
                  <div className="bb-chrome-monitor">
                    <div className="bb-monitor-screen">
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: "var(--bb-font-mono)", color: "#FFB37A" }}>
                        <span>WEBRTC</span>
                        <Radio size={13} color="#E0672B" />
                      </div>
                      <div style={{ fontFamily: "var(--bb-font-pixel)", fontSize: 13, marginTop: 12 }}>HD VIDEO MESH</div>
                      <div style={{ fontSize: 11, opacity: 0.7, marginTop: 6 }}>60fps screen share &lt;45ms</div>
                    </div>
                  </div>
                  <div className="bb-pole-stem" style={{ height: 96 }} />
                  <div className="bb-pole-base" />
                </div>

                <div className="bb-pole-unit">
                  <div className="bb-chrome-monitor">
                    <div className="bb-monitor-screen" style={{ minHeight: 176 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: "var(--bb-font-mono)", color: "#FFB37A" }}>
                        <span>CANVAS + CODE</span>
                        <PenTool size={13} color="#E0672B" />
                      </div>
                      <div style={{ fontFamily: "var(--bb-font-pixel)", fontSize: 14, marginTop: 14 }}>EXCALIDRAW + GITHUB</div>
                      <div style={{ fontSize: 11, opacity: 0.75, marginTop: 8 }}>Draw architecture live &amp; inspect repo trees in real time.</div>
                    </div>
                  </div>
                  <div className="bb-pole-stem" style={{ height: 124 }} />
                  <div className="bb-pole-base" />
                </div>

                <div className="bb-pole-unit">
                  <div className="bb-chrome-monitor">
                    <div className="bb-monitor-screen">
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: "var(--bb-font-mono)", color: "#FFB37A" }}>
                        <span>AI COPILOT</span>
                        <Bot size={13} color="#E0672B" />
                      </div>
                      <div style={{ fontFamily: "var(--bb-font-pixel)", fontSize: 13, marginTop: 12 }}>GROQ LLAMA 3.3</div>
                      <div style={{ fontSize: 11, opacity: 0.7, marginTop: 6 }}>Summaries &amp; quizzes mid-class</div>
                    </div>
                  </div>
                  <div className="bb-pole-stem" style={{ height: 82 }} />
                  <div className="bb-pole-base" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
                {[
                  { val: "< 45ms", lbl: "WebRTC Latency" },
                  { val: "4-IN-1", lbl: "Code · Draw · AI · Video" },
                  { val: "100%", lbl: "Zero Install" },
                  { val: "CSV", lbl: "1-Click Attendance" },
                ].map((s) => (
                  <div key={s.lbl} className="bb-card-frosted" style={{ padding: 14 }}>
                    <div style={{ fontFamily: "var(--bb-font-pixel)", fontSize: "1.25rem", color: "#E0672B" }}>{s.val}</div>
                    <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, fontWeight: 600, marginTop: 4 }}>{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 02: PLATFORM TABS + FROSTED CARDS */}
          {currentPage.key === "platform" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#1F1711" }}>
                  WHAT WE BUILT
                </div>
                <h2 style={{ margin: "6px 0 14px", fontFamily: "var(--bb-font-pixel)", fontSize: "clamp(1.25rem, 2.2vw, 1.7rem)", color: "#1F1711" }}>
                  Four engines, built properly.
                </h2>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {PLATFORM_TABS.map((t) => {
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        style={{
                          padding: "8px 14px",
                          borderRadius: 6,
                          border: "1px solid rgba(31,23,17,0.22)",
                          background: active ? "#E0672B" : "rgba(255,255,255,0.84)",
                          color: active ? "#ffffff" : "#1F1711",
                          fontFamily: "var(--bb-font-mono)",
                          fontSize: 11,
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          cursor: "pointer",
                        }}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {PLATFORM_TABS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`bb-card-frosted ${isActive ? "is-active" : ""}`}
                      style={{ cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                        <span style={{ width: 34, height: 34, borderRadius: 8, background: isActive ? "#E0672B" : "#1F1711", color: "#EFE6D2", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                          <Icon size={17} />
                        </span>
                        <h3 style={{ margin: 0, fontFamily: "var(--bb-font-pixel)", fontSize: 14 }}>{item.title}</h3>
                      </div>
                      <p style={{ margin: "0 0 10px", fontSize: 13, lineHeight: 1.55, color: "#5B534B" }}>{item.desc}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {item.tags.map((tag) => (
                          <span key={tag} style={{ fontSize: 11, fontFamily: "var(--bb-font-mono)", padding: "3px 8px", borderRadius: 4, background: "rgba(31,23,17,0.08)", color: "#1F1711" }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 03: WORKFLOW PROCESS TRACK */}
          {currentPage.key === "workflow" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#EFE6D2" }}>
                  HOW A SESSION RUNS
                </div>
                <h2 style={{ margin: "6px 0 0", fontFamily: "var(--bb-font-pixel)", fontSize: "clamp(1.25rem, 2.2vw, 1.7rem)", color: "#EFE6D2" }}>
                  Five steps. No surprises.
                </h2>
              </div>

              <div className="bb-card-frosted" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {WORKFLOW_STEPS.map((st, i) => (
                  <div
                    key={st.num}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "48px 1fr",
                      gap: 12,
                      paddingBottom: i === WORKFLOW_STEPS.length - 1 ? 0 : 12,
                      borderBottom: i === WORKFLOW_STEPS.length - 1 ? 0 : "1px solid rgba(31,23,17,0.14)",
                    }}
                  >
                    <div style={{ fontFamily: "var(--bb-font-pixel)", fontSize: 15, color: "#E0672B" }}>{st.num}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{st.title}</div>
                      <div style={{ fontSize: 13, color: "#5B534B", marginTop: 2 }}>{st.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                <div className="bb-card-dark">
                  <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, color: "#FFB37A", marginBottom: 6 }}>FOR INSTRUCTORS</div>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                    Permanent Personal Room link, host-only End Call controls, and instant CSV attendance export.
                  </p>
                </div>
                <div className="bb-card-dark">
                  <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, color: "#FFB37A", marginBottom: 6 }}>FOR STUDENTS</div>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                    Join via 8-digit PIN, inspect live GitHub code trees, and query the AI Copilot anytime.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 04: STACK & FAQ */}
          {currentPage.key === "faq" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#1F1711" }}>
                  FREQUENT QUESTIONS
                </div>
                <h2 style={{ margin: "6px 0 0", fontFamily: "var(--bb-font-pixel)", fontSize: "clamp(1.25rem, 2.2vw, 1.7rem)", color: "#1F1711" }}>
                  Everything under the hood.
                </h2>
              </div>

              <div className="bb-card-frosted" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {FAQS.map((f) => {
                  const open = openFaq === f.num;
                  return (
                    <div
                      key={f.num}
                      style={{
                        borderBottom: "1px solid rgba(31,23,17,0.14)",
                        paddingBottom: 10,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : f.num)}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          background: "transparent",
                          border: 0,
                          padding: "6px 0",
                          textAlign: "left",
                          color: "#1F1711",
                          cursor: "pointer",
                        }}
                      >
                        <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 13.5 }}>
                          <span style={{ fontFamily: "var(--bb-font-mono)", color: "#E0672B" }}>{f.num}</span>
                          {f.q}
                        </span>
                        {open ? <Minus size={15} color="#E0672B" /> : <Plus size={15} />}
                      </button>
                      {open && (
                        <p style={{ margin: "4px 0 4px 28px", fontSize: 13, lineHeight: 1.55, color: "#5B534B" }}>
                          {f.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="bb-card-dark" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11.5, opacity: 0.85 }}>
                  CollabClass Studio · WebRTC · Excalidraw · Groq · GitHub
                </div>
                <button type="button" onClick={() => navigate("/sign-in")} className="bb-dock-cta">
                  LAUNCH STUDIO <ArrowRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* TOP-RIGHT FLOATING DOCK */}
      <div className="bb-top-dock">
        <button
          type="button"
          onClick={toggleTheme}
          className="bb-dock-icon-btn"
          title="Toggle Theme"
          aria-label="Toggle Theme"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button type="button" onClick={() => navigate("/sign-in")} className="bb-dock-cta">
          Sign In <ArrowRight size={13} />
        </button>
      </div>

      {/* BOTTOM-CENTER BAMBOO MENU DRAWER */}
      {!menuOpen ? (
        <button type="button" onClick={() => setMenuOpen(true)} className="bb-menu-dock">
          <Menu size={14} color="#E0672B" />
          <span>MENU</span>
        </button>
      ) : (
        <div className="bb-bamboo-drawer">
          <div className="bb-bamboo-roller" />
          <div style={{ padding: "18px 22px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, letterSpacing: "0.14em", color: "#FFB37A" }}>
                EXPLORE COLLABCLASS
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                style={{ background: "transparent", border: 0, color: "#EFE6D2", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontFamily: "var(--bb-font-mono)" }}
              >
                CLOSE <X size={15} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
              {PAGES.map((p, idx) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => switchPage(idx)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "8px 10px",
                    borderRadius: 6,
                    background: pageIdx === idx ? "rgba(224,103,43,0.18)" : "transparent",
                    border: pageIdx === idx ? "1px solid rgba(224,103,43,0.45)" : "1px solid transparent",
                    color: pageIdx === idx ? "#FFB37A" : "#EFE6D2",
                    fontFamily: "var(--bb-font-sans)",
                    fontSize: 15,
                    fontWeight: 600,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ fontFamily: "var(--bb-font-mono)", fontSize: 12, color: "#E0672B" }}>{p.num}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            <div style={{ borderTop: "1px solid rgba(239,230,210,0.14)", paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: "var(--bb-font-mono)", fontSize: 11, color: "#FFB37A" }}>
                LIVE VIRTUAL CLASSROOM
              </span>
              <button type="button" onClick={() => navigate("/sign-in")} className="bb-dock-cta">
                SIGN IN <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM-RIGHT PAGINATION DOCK */}
      <div className="bb-pager-dock">
        <button
          type="button"
          onClick={() => switchPage(pageIdx - 1)}
          className="bb-pager-btn"
          aria-label="Previous page"
          title="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => switchPage(pageIdx + 1)}
          className="bb-pager-btn"
          aria-label="Next page"
          title="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
