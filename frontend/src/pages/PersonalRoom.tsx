import { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useNavigate } from "react-router-dom";
import {
  Copy,
  Video,
  Link2,
  Calendar,
  Check,
  Radio,
  Sparkles,
  ShieldCheck,
  Share2,
  Play,
  UserCheck,
} from "lucide-react";

import { useGetCallById } from "@/hooks/useGetCallById";
import { useToast } from "@/components/ui/use-toast";
import { formatMeetingCode } from "@/lib/meetingUtils";
import { copyToClipboard } from "@/lib/clipboard";
import LiveClockBadge from "@/components/LiveClockBadge";

const PersonalRoom = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const client = useStreamVideoClient();
  const { toast } = useToast();

  const [isCopiedLink, setIsCopiedLink] = useState(false);
  const [isCopiedId, setIsCopiedId] = useState(false);
  const [isCopiedInvitation, setIsCopiedInvitation] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const meetingId = user?.id || "";
  const { call } = useGetCallById(meetingId);

  const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
  const meetingLink = `${baseUrl}/meeting/${meetingId}?personal=true`;
  const roomTopic = `${user?.fullName || user?.username || "Host"}'s Personal Classroom`;

  const startRoom = async () => {
    if (!client || !user || !meetingId) return;
    try {
      setIsStarting(true);
      const newCall = client.call("default", meetingId);
      if (!call) {
        await newCall.getOrCreate({
          data: {
            starts_at: new Date().toISOString(),
            custom: {
              heading: roomTopic,
              description: "Personal Classroom Stage Session",
            },
          },
        });
      }
      navigate(`/meeting/${meetingId}?personal=true`);
    } catch (err) {
      console.error("Error starting personal room:", err);
      toast({
        title: "Launch Failed",
        description: "Could not initialize personal room call. Please try again.",
        variant: "destructive",
      });
      setIsStarting(false);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(meetingLink);
    if (!ok) return;
    setIsCopiedLink(true);
    toast({
      title: "Classroom Link Copied",
      description: "Direct invitation URL copied to your clipboard.",
    });
    setTimeout(() => setIsCopiedLink(false), 2200);
  };

  const handleCopyId = async () => {
    if (!meetingId) return;
    const ok = await copyToClipboard(meetingId);
    if (!ok) return;
    setIsCopiedId(true);
    toast({
      title: "Meeting ID Copied",
      description: meetingId,
    });
    setTimeout(() => setIsCopiedId(false), 2200);
  };

  const handleCopyInvitation = async () => {
    const invitationText = `Join my personal classroom on CollabClass!\nTopic: ${roomTopic}\nMeeting ID: ${meetingId}\nJoin Link: ${meetingLink}`;
    const ok = await copyToClipboard(invitationText);
    if (!ok) return;
    setIsCopiedInvitation(true);
    toast({
      title: "Full Invitation Copied",
      description: "Complete classroom invitation ready to share.",
    });
    setTimeout(() => setIsCopiedInvitation(false), 2200);
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden transition-colors duration-300 dark:bg-[#1F1711] bg-[#DDD3C4] flex flex-col gap-8 pb-16">
      <div
        className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-20"
        style={{
          backgroundImage: "radial-gradient(rgba(31, 23, 17, 0.22) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <div className="relative z-10 flex flex-col gap-8 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <section className="relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10 border-2 transition-all duration-300 dark:bg-[#261C15] bg-[#EFE6D2] dark:border-[#3A2B22] border-[#C8B9A3] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B]" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col gap-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-md text-xs font-mono font-bold uppercase tracking-widest border border-[#E0672B]/40 bg-[#E0672B]/10 text-[#E0672B] w-fit">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E0672B] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E0672B]" />
                </span>
                <span>Transmission Hub • Personal Classroom Stage</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711] leading-[1.15]"
                style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
              >
                PERSONAL <span className="text-[#E0672B]">STAGE</span>
              </h1>

              <p className="text-sm sm:text-base dark:text-[#B9A791] text-[#5C4938] font-normal leading-relaxed">
                Your dedicated, permanent video broadcast space. Share your persistent meeting ID or invitation link with students and peers for instant zero-friction sessions.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0 w-full sm:w-auto">
              <LiveClockBadge dateMode="condensed" />

              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#245C52]/15 border border-[#245C52]/40 text-[#245C52] dark:text-[#6EC6B7]">
                  <span className="h-2 w-2 rounded-full bg-[#245C52] dark:bg-[#6EC6B7]" />
                  <span>Stage Active & Ready</span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E0672B]" />
                  <span>E2E Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Host Identity & Stage Info */}
          <div className="lg:col-span-2 relative overflow-hidden rounded-2xl p-6 sm:p-8 border-2 transition-all duration-300 dark:bg-[#261C15] bg-[#EFE6D2] dark:border-[#3A2B22] border-[#C8B9A3] shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07] flex flex-col justify-between gap-6">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B]" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {user?.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt={user.fullName || "Host"}
                    className="w-14 h-14 rounded-xl object-cover border-2 border-[#E0672B]"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-[#E0672B]/15 border-2 border-[#E0672B] text-[#E0672B] font-mono font-bold text-xl">
                    {user?.firstName?.charAt(0) || user?.username?.charAt(0) || "H"}
                  </div>
                )}
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold font-mono dark:text-[#EFE6D2] text-[#1F1711] tracking-tight">
                      {user?.fullName || user?.username || "Lead Instructor"}
                    </h2>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-[#E0672B]/15 text-[#E0672B] border border-[#E0672B]/30">
                      <UserCheck className="w-3 h-3" />
                      Host
                    </span>
                  </div>
                  <p className="text-xs font-mono dark:text-[#B9A791] text-[#5C4938] mt-0.5">
                    {user?.primaryEmailAddress?.emailAddress || `@${user?.username || "user"}`}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold dark:bg-[#1F1711] bg-[#DDD3C4] dark:text-[#EFE6D2] text-[#1F1711] border dark:border-[#3A2B22] border-[#C8B9A3]">
                <Radio className="w-3.5 h-3.5 text-[#E0672B] animate-pulse" />
                <span>WebRTC Mesh Stream</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3.5 p-4 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
                <div className="p-2 rounded-lg bg-[#E0672B]/15 text-[#E0672B] shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider dark:text-[#8E7A66] text-[#6B5744]">
                    Classroom Topic
                  </span>
                  <span className="text-sm font-semibold dark:text-[#EFE6D2] text-[#1F1711] truncate mt-0.5">
                    {roomTopic}
                  </span>
                </div>
              </div>

              <div className="flex items-start justify-between gap-2 p-4 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2 rounded-lg bg-[#E0672B]/15 text-[#E0672B] shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-wider dark:text-[#8E7A66] text-[#6B5744]">
                      Personal Meeting ID
                    </span>
                    <span className="text-sm font-mono font-semibold text-[#E0672B] truncate mt-0.5">
                      {meetingId ? formatMeetingCode(meetingId) : "Generating..."}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCopyId}
                  className="p-2 rounded-lg dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:text-[#EFE6D2] text-[#1F1711] transition-all shrink-0 cursor-pointer"
                  title="Copy Meeting ID"
                >
                  {isCopiedId ? (
                    <Check size={14} className="text-[#245C52] dark:text-[#6EC6B7]" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 p-4 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#E0672B]">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Permanent Classroom URL</span>
                </div>
                <span className="text-[11px] font-mono dark:text-[#8E7A66] text-[#6B5744] hidden sm:inline">
                  Never expires • Reusable
                </span>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 px-3 py-2 rounded-lg dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3] text-xs font-mono dark:text-[#EFE6D2] text-[#1F1711] truncate select-all">
                  {meetingLink}
                </div>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] transition-all shrink-0 cursor-pointer"
                >
                  {isCopiedLink ? (
                    <>
                      <Check size={13} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Quick Launch Command Hub */}
          <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 border-2 transition-all duration-300 dark:bg-[#261C15] bg-[#EFE6D2] dark:border-[#3A2B22] border-[#C8B9A3] shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07] flex flex-col justify-between gap-6">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-[#245C52]" />

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#E0672B]/15 border border-[#E0672B]/40 text-[#E0672B]">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono font-bold bg-[#245C52]/15 text-[#245C52] dark:text-[#6EC6B7] border border-[#245C52]/30">
                  <Sparkles className="w-3 h-3" />
                  <span>Instant Entry</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold font-mono dark:text-[#EFE6D2] text-[#1F1711]">
                  Broadcast Stage
                </h3>
                <p className="text-xs dark:text-[#B9A791] text-[#5C4938] mt-1 leading-relaxed">
                  Start your personal classroom room immediately. Attendees with your link or meeting code can join anytime.
                </p>
              </div>

              <div className="space-y-2 pt-2 font-mono">
                <div className="flex items-center gap-2 text-xs dark:text-[#EFE6D2] text-[#1F1711]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E0672B]" />
                  <span>HD Video & Low-Latency Audio</span>
                </div>
                <div className="flex items-center gap-2 text-xs dark:text-[#EFE6D2] text-[#1F1711]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E0672B]" />
                  <span>Integrated Real-time Whiteboard</span>
                </div>
                <div className="flex items-center gap-2 text-xs dark:text-[#EFE6D2] text-[#1F1711]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E0672B]" />
                  <span>Screen Sharing & Peer Code Review</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={startRoom}
                disabled={isStarting}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-mono font-bold text-sm text-[#EFE6D2] bg-[#E0672B] hover:bg-[#c8561f] border-2 border-[#1F1711] shadow-[3px_3px_0px_#1F1711] active:translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isStarting ? "Initializing Call..." : "Start Personal Meeting"}</span>
              </button>

              <button
                onClick={handleCopyInvitation}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-mono font-semibold dark:bg-[#1F1711] bg-[#DDD3C4] hover:border-[#E0672B] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] transition-all cursor-pointer"
              >
                {isCopiedInvitation ? (
                  <>
                    <Check size={14} className="text-[#245C52] dark:text-[#6EC6B7]" />
                    <span className="text-[#245C52] dark:text-[#6EC6B7]">Invitation Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 size={14} className="text-[#E0672B]" />
                    <span>Copy Full Invitation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalRoom;
