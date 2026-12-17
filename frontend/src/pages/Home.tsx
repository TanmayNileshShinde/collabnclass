import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";
import MeetingTypeList from "@/components/MeetingTypeList";
import { useGetCalls } from "@/hooks/useGetCalls";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { HeroLiveClock } from "@/components/LiveClockBadge";
import { copyToClipboard } from "@/lib/clipboard";
import {
  Radio,
  Calendar,
  Sparkles,
  Zap,
  ArrowRight,
  Copy,
  Check,
  Video,
  ExternalLink,
  Users,
  Clock,
  PenTool,
  Bot,
  Activity,
  ShieldCheck,
  KeyRound,
  ClipboardPaste
} from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const client = useStreamVideoClient();
  const { toast } = useToast();
  const { liveCalls, upcomingCalls, endedCalls } = useGetCalls();

  const [quickCode, setQuickCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [isCopiedPersonal, setIsCopiedPersonal] = useState(false);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const personalRoomLink = useMemo(() => {
    if (!user?.id) return "";
    const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
    return `${baseUrl}/meeting/${user.id}?personal=true`;
  }, [user?.id]);

  const copyPersonalRoomLink = async () => {
    if (!personalRoomLink) return;
    const ok = await copyToClipboard(personalRoomLink);
    if (!ok) return;
    setIsCopiedPersonal(true);
    toast({ title: "Personal Classroom Link Copied!" });
    setTimeout(() => setIsCopiedPersonal(false), 2500);
  };

  const handleQuickJoin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const rawInput = quickCode.trim();
    if (!rawInput) {
      toast({
        title: "Please enter a code or URL",
        description: "Type an 8-character meeting code or paste a meeting link.",
      });
      return;
    }

    if (!client) {
      toast({ title: "Connecting video client, please retry..." });
      return;
    }

    setIsJoining(true);
    try {
      const urlMatch = rawInput.match(/\/meeting\/([a-zA-Z0-9_-]+(?:\?[^\s#]*)?)/);
      if (urlMatch && urlMatch[1]) {
        navigate(`/meeting/${urlMatch[1]}`);
        toast({ title: "Connecting to classroom..." });
        return;
      }

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(rawInput)) {
        navigate(`/meeting/${rawInput}`);
        toast({ title: "Connecting to classroom..." });
        return;
      }

      const normalizedCode = rawInput.replace(/[^A-Z0-9]/gi, "").toUpperCase();
      if (normalizedCode.length !== 8) {
        toast({
          title: "Invalid classroom code",
          description: "Meeting code must be 8 alphanumeric characters.",
          variant: "destructive",
        });
        return;
      }

      const { calls } = await client.queryCalls({
        filter_conditions: { "custom.meetingCode": normalizedCode },
        limit: 1,
      });

      if (calls.length === 0) {
        toast({
          title: "Meeting not found",
          description: "No active classroom found for this code.",
          variant: "destructive",
        });
        return;
      }

      const call = calls[0];
      if (call.state.endedAt) {
        toast({
          title: "Meeting has concluded",
          description: "This classroom session has already ended.",
          variant: "destructive",
        });
        return;
      }

      navigate(`/meeting/${call.id}`);
      toast({ title: "Entering classroom..." });
    } catch (err) {
      toast({
        title: "Failed to join",
        description: err instanceof Error ? err.message : "Error joining meeting.",
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setQuickCode(text.trim());
        toast({ title: "Pasted from clipboard" });
      }
    } catch {
      toast({ title: "Could not access clipboard" });
    }
  };

  const getRelativeTime = (startsAt?: Date | string) => {
    if (!startsAt) return "";
    const timeMs = startsAt instanceof Date ? startsAt.getTime() : new Date(startsAt).getTime();
    const diffMs = timeMs - Date.now();
    if (diffMs <= 0) return "In progress";
    const mins = Math.round(diffMs / 60000);
    if (mins < 60) return `in ${mins} min${mins === 1 ? "" : "s"}`;
    const hours = Math.round(mins / 60);
    return `in ${hours} hr${hours === 1 ? "" : "s"}`;
  };

  return (
    <section className="w-full flex flex-col gap-6 sm:gap-8 lg:gap-10 dark:text-[#EFE6D2] text-[#1F1711] transition-all duration-300 max-w-7xl mx-auto px-2 sm:px-0 pb-12">
      {/* ===================== HERO STUDIO BANNER ===================== */}
      <div className="min-h-[270px] sm:min-h-[300px] w-full rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all duration-300 dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07]">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B]" />
        <div
          className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20"
          style={{
            backgroundImage: "radial-gradient(rgba(31, 23, 17, 0.25) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        />

        <div className="flex flex-col justify-between h-full p-5 sm:p-7 lg:p-9 relative z-10 gap-5">
          {/* Top Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="size-9 sm:size-10 rounded-lg dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] flex items-center justify-center text-[#E0672B] flex-shrink-0">
                <Sparkles className="size-4 sm:size-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[#E0672B] uppercase font-bold block">
                  ◈ COLLABCLASS STUDIO
                </span>
                <h2 className="text-xs sm:text-sm font-mono font-semibold dark:text-[#B9A791] text-[#5C4938]">
                  {greeting}, <span className="dark:text-[#EFE6D2] text-[#1F1711] font-bold">{user?.firstName || "Scholar"}</span>
                </h2>
              </div>
            </div>

            {liveCalls && liveCalls.length > 0 ? (
              <div
                onClick={() => navigate(`/meeting/${liveCalls[0].id}`)}
                className="cursor-pointer rounded-xl py-1.5 px-3 sm:py-2 sm:px-4 border-2 border-[#B83227] bg-[#B83227]/15 hover:bg-[#B83227]/25 transition-all duration-200 flex items-center gap-2.5 group/live"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B83227] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#B83227]" />
                </span>
                <div className="flex flex-col text-left">
                  <span className="text-[9px] sm:text-[10px] font-mono font-extrabold text-[#B83227] dark:text-[#FF8A7A] uppercase tracking-widest leading-none">
                    Live Class Now
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold dark:text-[#EFE6D2] text-[#1F1711] truncate max-w-[130px] sm:max-w-[160px] mt-0.5">
                    {liveCalls[0]?.state?.custom?.heading || liveCalls[0]?.state?.custom?.description || "In Session"}
                  </span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#B83227] text-[#EFE6D2]">
                  Enter →
                </span>
              </div>
            ) : upcomingCalls && upcomingCalls.length > 0 ? (
              <div
                onClick={() => navigate('/upcoming')}
                className="cursor-pointer rounded-xl py-1.5 px-3 sm:py-2 sm:px-4 dark:border-[#3A2B22] border-[#C8B9A3] border-2 dark:bg-[#1F1711] bg-[#DDD3C4] hover:border-[#E0672B] transition-all duration-200 flex items-center gap-2.5"
              >
                <div className="size-2 rounded-full bg-[#E0672B] animate-pulse" />
                <div className="flex flex-col text-left">
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold text-[#E0672B] uppercase tracking-wider leading-none">
                    Next Lecture · {getRelativeTime(upcomingCalls[0]?.state?.startsAt)}
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold dark:text-[#EFE6D2] text-[#1F1711] truncate max-w-[140px] sm:max-w-[180px] mt-0.5">
                    {upcomingCalls[0]?.state?.custom?.heading || "Scheduled Session"}
                  </span>
                </div>
                <ArrowRight className="size-3.5 text-[#E0672B]" />
              </div>
            ) : (
              <div className="rounded-xl py-1.5 px-3.5 border dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#1F1711] bg-[#DDD3C4] flex items-center gap-2">
                <div className="size-2 rounded-full bg-[#245C52] dark:bg-[#6EC6B7]" />
                <span className="text-[11px] sm:text-xs font-mono font-semibold dark:text-[#EFE6D2] text-[#1F1711]">
                  Studio Ready · All Systems Active
                </span>
              </div>
            )}
          </div>

          {/* Bottom Hero Info */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-auto">
            <HeroLiveClock />

            {user && (
              <div className="flex items-center gap-2 dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] rounded-xl p-2 sm:p-2.5 max-w-full sm:max-w-sm">
                <div className="size-8 rounded-lg bg-[#E0672B]/15 border border-[#E0672B]/30 flex items-center justify-center text-[#E0672B] flex-shrink-0">
                  <KeyRound className="size-4" />
                </div>
                <div className="flex flex-col min-w-0 pr-1 flex-1">
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-[#E0672B]">
                    Personal Classroom Link
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono dark:text-[#EFE6D2] text-[#1F1711] font-semibold truncate">
                    {user.firstName ? `${user.firstName}'s Room` : "My Room"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={copyPersonalRoomLink}
                  className="px-2.5 py-1.5 rounded-lg bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] text-xs font-mono font-bold flex items-center gap-1 transition-all active:scale-95 flex-shrink-0 cursor-pointer"
                >
                  {isCopiedPersonal ? <Check className="size-3" /> : <Copy className="size-3" />}
                  <span>{isCopiedPersonal ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===================== COMMAND / DIRECT JOIN BAR ===================== */}
      <div className="relative z-20">
        <form
          onSubmit={handleQuickJoin}
          className="rounded-xl p-2.5 sm:p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07]"
        >
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] self-start sm:self-auto">
            <Zap className="size-4 text-[#E0672B]" />
            <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider dark:text-[#EFE6D2] text-[#1F1711] whitespace-nowrap">
              Quick Join
            </span>
          </div>

          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Enter 8-character code (e.g. 7X9K-2M4P) or URL..."
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value)}
              className="w-full pr-20 font-mono text-xs sm:text-sm tracking-wide h-10 sm:h-11"
            />
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md dark:bg-[#2A1F18] bg-[#DDD3C4] hover:border-[#E0672B] text-[11px] font-mono font-semibold dark:text-[#EFE6D2] text-[#1F1711] border dark:border-[#3A2B22] border-[#C8B9A3] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ClipboardPaste className="size-3" />
              <span>Paste</span>
            </button>
          </div>

          <Button
            type="submit"
            disabled={isJoining}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-[#1F1711] shadow-[2px_2px_0px_#1F1711] h-10 sm:h-11 text-xs sm:text-sm transition-all cursor-pointer"
          >
            {isJoining ? (
              <span>Connecting...</span>
            ) : (
              <>
                <span>Join Classroom</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      </div>

      {/* ===================== METRICS HUD DOCK ===================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl p-3.5 sm:p-4 flex items-center gap-3 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] shadow-[3px_3px_0px_#1F1711] dark:shadow-[3px_3px_0px_#0E0A07]">
          <div className="size-10 sm:size-11 rounded-lg bg-[#B83227]/15 border border-[#B83227]/40 flex items-center justify-center text-[#B83227] dark:text-[#FF8A7A] flex-shrink-0">
            <Radio className="size-4 sm:size-5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711]">
              {liveCalls?.length ?? 0}
            </div>
            <div className="text-[11px] sm:text-xs font-mono font-semibold dark:text-[#B9A791] text-[#5C4938] truncate">
              Live In Session
            </div>
          </div>
        </div>

        <div className="rounded-xl p-3.5 sm:p-4 flex items-center gap-3 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] shadow-[3px_3px_0px_#1F1711] dark:shadow-[3px_3px_0px_#0E0A07]">
          <div className="size-10 sm:size-11 rounded-lg bg-[#E0672B]/15 border border-[#E0672B]/40 flex items-center justify-center text-[#E0672B] flex-shrink-0">
            <Calendar className="size-4 sm:size-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711]">
              {upcomingCalls?.length ?? 0}
            </div>
            <div className="text-[11px] sm:text-xs font-mono font-semibold dark:text-[#B9A791] text-[#5C4938] truncate">
              Upcoming Classes
            </div>
          </div>
        </div>

        <div className="rounded-xl p-3.5 sm:p-4 flex items-center gap-3 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] shadow-[3px_3px_0px_#1F1711] dark:shadow-[3px_3px_0px_#0E0A07]">
          <div className="size-10 sm:size-11 rounded-lg bg-[#8B5E3C]/15 border border-[#8B5E3C]/40 flex items-center justify-center text-[#8B5E3C] dark:text-[#D5A783] flex-shrink-0">
            <Video className="size-4 sm:size-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711]">
              {endedCalls?.length ?? 0}
            </div>
            <div className="text-[11px] sm:text-xs font-mono font-semibold dark:text-[#B9A791] text-[#5C4938] truncate">
              Completed Classes
            </div>
          </div>
        </div>

        <div className="rounded-xl p-3.5 sm:p-4 flex items-center gap-3 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] shadow-[3px_3px_0px_#1F1711] dark:shadow-[3px_3px_0px_#0E0A07]">
          <div className="size-10 sm:size-11 rounded-lg bg-[#245C52]/15 border border-[#245C52]/40 flex items-center justify-center text-[#245C52] dark:text-[#6EC6B7] flex-shrink-0">
            <Activity className="size-4 sm:size-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-mono font-bold text-[#245C52] dark:text-[#6EC6B7] truncate">
              Stream WebRTC
            </div>
            <div className="text-[11px] sm:text-xs font-mono font-semibold dark:text-[#B9A791] text-[#5C4938] truncate">
              P2P Low Latency
            </div>
          </div>
        </div>
      </div>

      {/* ===================== PRIMARY ACTION CARDS ===================== */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-sm bg-[#E0672B] flex-shrink-0" />
            <h2
              className="text-lg sm:text-xl font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711]"
              style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
            >
              Classroom Operations
            </h2>
          </div>
          <span className="text-xs font-mono dark:text-[#B9A791] text-[#5C4938] font-medium hidden sm:inline">
            Quick Actions & Session Controls
          </span>
        </div>
        <MeetingTypeList />
      </div>

      {/* ===================== LIVE & TODAY'S SCHEDULE DISPATCH ===================== */}
      <div className="rounded-2xl p-5 sm:p-7 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-sm bg-[#E0672B] flex-shrink-0" />
              <h2
                className="text-xl sm:text-2xl font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711]"
                style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
              >
                Classroom Dispatch
              </h2>
            </div>
            <p className="text-xs sm:text-sm dark:text-[#B9A791] text-[#5C4938] mt-1">
              Active live sessions and scheduled upcoming lectures
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/upcoming')}
            className="text-xs font-mono font-bold rounded-lg dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:text-[#EFE6D2] text-[#1F1711] flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Full Calendar</span>
            <ExternalLink className="size-3.5" />
          </Button>
        </div>

        {liveCalls && liveCalls.length > 0 ? (
          <div className="flex flex-col gap-4">
            {liveCalls.map((call) => {
              const meetingTitle = call.state.custom?.heading || call.state.custom?.description || "Live Classroom";
              const meetingCode = call.state.custom?.meetingCode || "";
              const meetingUrl = `${window.location.origin}/meeting/${call.id}`;

              return (
                <div
                  key={call.id}
                  className="rounded-xl p-5 sm:p-6 dark:bg-[#1F1711] bg-[#DDD3C4] border-2 border-[#B83227] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="size-12 rounded-xl bg-[#B83227]/15 border border-[#B83227]/40 flex items-center justify-center text-[#B83227] dark:text-[#FF8A7A] flex-shrink-0">
                      <Radio className="size-6 animate-pulse" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-[#B83227]/15 text-[#B83227] dark:text-[#FF8A7A] border border-[#B83227]/40 flex items-center gap-1.5">
                          <span className="size-1.5 rounded-full bg-[#B83227] animate-ping" />
                          Live In Session
                        </span>
                        {meetingCode && (
                          <span className="text-xs font-mono font-bold text-[#E0672B] px-2 py-0.5 rounded-md dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3]">
                            {meetingCode.length === 8 ? `${meetingCode.slice(0, 4)}-${meetingCode.slice(4)}` : meetingCode}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg sm:text-xl font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] truncate">
                        {meetingTitle}
                      </h3>
                      <p className="text-xs dark:text-[#B9A791] text-[#5C4938] mt-1 line-clamp-1">
                        {call.state.custom?.subheading || "Active virtual lecture. Interactive whiteboard, audio & screen share enabled."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-auto flex-shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyToClipboard(meetingUrl);
                        toast({ title: ok ? "Class Link Copied!" : "Failed to copy link" });
                      }}
                      className="text-xs font-mono font-semibold dark:text-[#EFE6D2] text-[#1F1711] hover:border-[#E0672B] flex items-center gap-1 px-3 py-2 rounded-lg dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3] cursor-pointer"
                    >
                      <Copy className="size-3.5" />
                      <span>Copy Link</span>
                    </button>

                    <Button
                      onClick={() => navigate(`/meeting/${call.id}`)}
                      className="bg-[#B83227] hover:bg-[#99271e] text-[#EFE6D2] font-mono font-bold text-xs sm:text-sm px-5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Join Live Class</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}

            {upcomingCalls && upcomingCalls.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {upcomingCalls.slice(0, 3).map((call) => {
                  const meetingTitle = call.state.custom?.heading || call.state.custom?.description || "Scheduled Lecture";
                  const startsAt = call.state.startsAt ? new Date(call.state.startsAt) : null;
                  const meetingCode = call.state.custom?.meetingCode || "";

                  return (
                    <div
                      key={call.id}
                      className="rounded-xl p-4 sm:p-5 dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] flex flex-col justify-between gap-3 hover:-translate-y-1 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-[#E0672B]/15 text-[#E0672B] border border-[#E0672B]/30 flex items-center gap-1.5">
                          <Clock className="size-3" />
                          {startsAt ? getRelativeTime(call.state.startsAt) : "Scheduled"}
                        </span>
                        {meetingCode && (
                          <span className="text-xs font-mono font-bold text-[#E0672B] px-2 py-0.5 rounded-md dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3]">
                            {meetingCode.length === 8 ? `${meetingCode.slice(0, 4)}-${meetingCode.slice(4)}` : meetingCode}
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] truncate">
                          {meetingTitle}
                        </h4>
                        <p className="text-xs font-mono dark:text-[#B9A791] text-[#5C4938] mt-1">
                          {startsAt
                            ? startsAt.toLocaleDateString([], { month: "short", day: "numeric" }) + " · " + startsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                            : "Scheduled"}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t dark:border-[#3A2B22] border-[#C8B9A3]">
                        <span className="text-xs font-mono dark:text-[#B9A791] text-[#5C4938] flex items-center gap-1">
                          <Users className="size-3.5" />
                          <span>Classroom</span>
                        </span>
                        <Button
                          size="sm"
                          onClick={() => navigate(`/meeting/${call.id}`)}
                          className="bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] font-mono font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <span>Enter</span>
                          <ArrowRight className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : upcomingCalls && upcomingCalls.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingCalls.slice(0, 3).map((call) => {
              const meetingTitle = call.state.custom?.heading || call.state.custom?.description || "Scheduled Lecture";
              const startsAt = call.state.startsAt ? new Date(call.state.startsAt) : null;
              const meetingCode = call.state.custom?.meetingCode || "";
              const meetingUrl = `${window.location.origin}/meeting/${call.id}`;

              return (
                <div
                  key={call.id}
                  className="rounded-xl p-4 sm:p-5 dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] flex flex-col justify-between gap-3 hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-[#E0672B]/15 text-[#E0672B] border border-[#E0672B]/30 flex items-center gap-1.5">
                      <Clock className="size-3" />
                      {startsAt ? getRelativeTime(call.state.startsAt) : "Scheduled"}
                    </span>
                    {meetingCode && (
                      <span className="text-xs font-mono font-bold text-[#E0672B] px-2 py-0.5 rounded-md dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3]">
                        {meetingCode.length === 8 ? `${meetingCode.slice(0, 4)}-${meetingCode.slice(4)}` : meetingCode}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-base font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] truncate">
                      {meetingTitle}
                    </h4>
                    <p className="text-xs font-mono dark:text-[#B9A791] text-[#5C4938] mt-1">
                      {startsAt
                        ? startsAt.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }) + " · " + startsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                        : "Time Pending"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t dark:border-[#3A2B22] border-[#C8B9A3]">
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyToClipboard(meetingUrl);
                        toast({ title: ok ? "Class Link Copied!" : "Failed to copy link" });
                      }}
                      className="text-xs font-mono dark:text-[#B9A791] text-[#5C4938] hover:text-[#E0672B] flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="size-3.5" />
                      <span>Copy Link</span>
                    </button>

                    <Button
                      size="sm"
                      onClick={() => navigate(`/meeting/${call.id}`)}
                      className="bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] font-mono font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <span>Start Early</span>
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10 sm:py-12 px-4 sm:px-6 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] flex flex-col items-center justify-center">
            <div className="size-14 sm:size-16 rounded-xl bg-[#E0672B]/15 border border-[#E0672B]/30 flex items-center justify-center text-[#E0672B] mb-3">
              <Calendar className="size-7 sm:size-8" />
            </div>
            <h3 className="text-base sm:text-lg font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] mb-1">
              No Classroom Sessions Right Now
            </h3>
            <p className="text-xs sm:text-sm dark:text-[#B9A791] text-[#5C4938] max-w-md mb-4 text-center">
              You are all caught up! Launch an instant lecture for spontaneous office hours or schedule an upcoming module with your students.
            </p>
            <Button
              onClick={() => navigate("/upcoming")}
              className="dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:text-[#EFE6D2] text-[#1F1711] font-mono font-bold text-xs px-4 py-2 rounded-lg cursor-pointer"
            >
              View Full Calendar
            </Button>
          </div>
        )}
      </div>

      {/* ===================== CLASSROOM HUB & TOOLS ===================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div
          onClick={() => {
            if (user?.id) {
              navigate(`/meeting/${user.id}?personal=true`);
            } else {
              navigate("/home");
            }
          }}
          className="rounded-xl p-5 sm:p-6 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] hover:border-[#E0672B] cursor-pointer group hover:-translate-y-1 shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07] transition-all duration-200"
        >
          <div className="size-11 sm:size-12 rounded-lg bg-[#E0672B]/15 border border-[#E0672B]/30 flex items-center justify-center text-[#E0672B] mb-3.5 group-hover:scale-105 transition-transform">
            <PenTool className="size-5 sm:size-6" />
          </div>
          <h3 className="text-base sm:text-lg font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] group-hover:text-[#E0672B] transition-colors">
            Collaborative Whiteboard
          </h3>
          <p className="text-xs dark:text-[#B9A791] text-[#5C4938] mt-1.5 leading-relaxed">
            Real-time drawing canvas, sticky notes, architectural diagrams, and math formula rendering for interactive classes.
          </p>
          <div className="mt-4 flex items-center text-xs font-mono font-bold text-[#E0672B] gap-1 group-hover:translate-x-1 transition-transform">
            <span>Launch Canvas</span>
            <ArrowRight className="size-3.5" />
          </div>
        </div>

        <div className="rounded-xl p-5 sm:p-6 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] hover:border-[#245C52] group hover:-translate-y-1 shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07] transition-all duration-200">
          <div className="size-11 sm:size-12 rounded-lg bg-[#245C52]/15 border border-[#245C52]/30 flex items-center justify-center text-[#245C52] dark:text-[#6EC6B7] mb-3.5 group-hover:scale-105 transition-transform">
            <Bot className="size-5 sm:size-6" />
          </div>
          <h3 className="text-base sm:text-lg font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] group-hover:text-[#245C52] dark:group-hover:text-[#6EC6B7] transition-colors">
            AI Study Copilot
          </h3>
          <p className="text-xs dark:text-[#B9A791] text-[#5C4938] mt-1.5 leading-relaxed">
            Generate lecture summaries, 3-question quizzes, code explanations, and flashcards directly during or after live class.
          </p>
          <div className="mt-4 flex items-center text-xs font-mono font-bold text-[#245C52] dark:text-[#6EC6B7] gap-1">
            <span>Available Inside Any Call</span>
            <Sparkles className="size-3.5" />
          </div>
        </div>

        <div
          onClick={() => navigate('/recordings')}
          className="rounded-xl p-5 sm:p-6 border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] hover:border-[#8B5E3C] cursor-pointer group hover:-translate-y-1 shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07] transition-all duration-200"
        >
          <div className="size-11 sm:size-12 rounded-lg bg-[#8B5E3C]/15 border border-[#8B5E3C]/30 flex items-center justify-center text-[#8B5E3C] dark:text-[#D5A783] mb-3.5 group-hover:scale-105 transition-transform">
            <ShieldCheck className="size-5 sm:size-6" />
          </div>
          <h3 className="text-base sm:text-lg font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711] group-hover:text-[#8B5E3C] dark:group-hover:text-[#D5A783] transition-colors">
            Attendance & Cloud Vault
          </h3>
          <p className="text-xs dark:text-[#B9A791] text-[#5C4938] mt-1.5 leading-relaxed">
            Automated student join/leave logs, downloadable CSV reports, and high-definition recordings of every lecture.
          </p>
          <div className="mt-4 flex items-center text-xs font-mono font-bold text-[#8B5E3C] dark:text-[#D5A783] gap-1 group-hover:translate-x-1 transition-transform">
            <span>Explore Archives</span>
            <ArrowRight className="size-3.5" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
