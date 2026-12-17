import { useState } from "react";
import { avatarImages } from "@/constants";
import { useToast } from "./ui/use-toast";
import { Users, Copy, Play, Trash2, Radio, Clock, Check, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMeetingCode } from "@/lib/meetingUtils";
import { copyToClipboard } from "@/lib/clipboard";

interface MeetingCardProps {
  title: string;
  date: string;
  icon: string;
  isPreviousMeeting?: boolean;
  isLive?: boolean;
  buttonIcon1?: string;
  buttonText?: string;
  handleClick: () => void;
  link: string;
  onDelete?: () => void;
  showDeleteButton?: boolean;
  showAttendees?: boolean;
  meetingId?: string;
  meetingCode?: string;
  onViewAttendance?: (meetingId: string, meetingTitle: string) => void;
}

const MeetingCard = ({
  icon,
  title,
  date,
  isPreviousMeeting,
  isLive = false,
  buttonIcon1,
  handleClick,
  link,
  buttonText,
  onDelete,
  showDeleteButton,
  showAttendees = true,
  meetingId,
  meetingCode,
  onViewAttendance,
}: MeetingCardProps) => {
  const { toast } = useToast();
  const [isCopiedLink, setIsCopiedLink] = useState(false);
  const [isCopiedCode, setIsCopiedCode] = useState(false);
  const displayCode = meetingCode || meetingId;

  const copyLink = async () => {
    const ok = await copyToClipboard(link);
    if (!ok) {
      toast({ title: "Copy failed", variant: "destructive" });
      return;
    }
    setIsCopiedLink(true);
    toast({ title: "Classroom Link Copied", description: "Meeting URL ready to share." });
    setTimeout(() => setIsCopiedLink(false), 2200);
  };

  const copyCode = async () => {
    if (!displayCode) return;
    const ok = await copyToClipboard(displayCode);
    if (!ok) {
      toast({ title: "Copy failed", variant: "destructive" });
      return;
    }
    setIsCopiedCode(true);
    toast({ title: "Meeting Code Copied", description: formatMeetingCode(displayCode) });
    setTimeout(() => setIsCopiedCode(false), 2200);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-all duration-200 overflow-hidden border-2",
        "hover:-translate-y-1 shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07]",
        isLive
          ? "dark:bg-[#2A1715] bg-[#F7E5DF] border-[#B83227]"
          : "dark:bg-[#261C15] bg-[#EFE6D2] dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B]"
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[3px] pointer-events-none",
          isLive ? "bg-[#B83227]" : "bg-[#E0672B]"
        )}
      />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:scale-105",
              isLive
                ? "bg-[#B83227]/15 border-[#B83227]/40 text-[#B83227] dark:text-[#FF8A7A]"
                : "bg-[#E0672B]/15 border-[#E0672B]/40 text-[#E0672B]"
            )}
          >
            {isLive ? (
              <Radio className="w-5 h-5 animate-pulse" />
            ) : buttonIcon1 ? (
              <img src={buttonIcon1} alt="Icon" width={22} height={22} className="object-contain brightness-0 dark:invert" />
            ) : icon ? (
              <img src={icon} alt="Icon" width={22} height={22} className="object-contain brightness-0 dark:invert" />
            ) : (
              <Calendar className="w-5 h-5 text-[#E0672B]" />
            )}
          </div>

          {isLive ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono font-extrabold uppercase tracking-wider bg-[#B83227]/15 border border-[#B83227]/50 text-[#B83227] dark:text-[#FF8A7A]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B83227] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B83227]" />
              </span>
              <span>LIVE NOW</span>
            </span>
          ) : isPreviousMeeting ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono font-semibold uppercase tracking-wider dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#B9A791] text-[#5C4938]">
              Concluded
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-[#245C52]/15 border border-[#245C52]/30 text-[#245C52] dark:text-[#6EC6B7]">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              <span>Scheduled</span>
            </span>
          )}
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-bold font-mono tracking-tight dark:text-[#EFE6D2] text-[#1F1711] line-clamp-1 group-hover:text-[#E0672B] transition-colors">
            {title}
          </h2>

          <div className="flex items-center gap-1.5 text-xs font-mono dark:text-[#B9A791] text-[#5C4938] mt-2">
            <Clock className="w-3.5 h-3.5 text-[#E0672B] shrink-0" />
            <span className="truncate">{date}</span>
          </div>

          {displayCode && (
            <button
              onClick={copyCode}
              className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:text-[#EFE6D2] text-[#1F1711] transition-colors cursor-pointer"
              title="Click to copy meeting code"
            >
              <span className="text-[10px] uppercase font-bold dark:text-[#8E7A66] text-[#6B5744]">CODE:</span>
              <span className="font-semibold tracking-wider text-[#E0672B]">
                {formatMeetingCode(displayCode)}
              </span>
              {isCopiedCode ? (
                <Check size={12} className="text-[#245C52] dark:text-[#6EC6B7] shrink-0" />
              ) : (
                <Copy size={12} className="dark:text-[#8E7A66] text-[#6B5744] shrink-0" />
              )}
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 w-full h-px dark:bg-[#3A2B22] bg-[#C8B9A3] my-4" />

      <div className="relative z-10 flex flex-col gap-3">
        {showAttendees && (
          <div className="flex items-center gap-2">
            <div className="flex items-center -space-x-2 overflow-hidden">
              {avatarImages.slice(0, 4).map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt="Attendee"
                  className="inline-block h-7 w-7 rounded-full border-2 dark:border-[#261C15] border-[#EFE6D2] object-cover"
                />
              ))}
              {avatarImages.length > 4 && (
                <div className="flex h-7 w-7 items-center justify-center rounded-full dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#261C15] border-[#EFE6D2] text-[10px] font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711]">
                  +{avatarImages.length - 4}
                </div>
              )}
            </div>
            <span className="text-[11px] font-mono dark:text-[#B9A791] text-[#5C4938]">
              Classroom Attendees
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-1 flex-wrap">
          <button
            onClick={handleClick}
            className={cn(
              "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-mono font-bold text-xs text-[#EFE6D2] transition-all border-2 border-[#1F1711] shadow-[2px_2px_0px_#1F1711] active:translate-y-0.5 cursor-pointer",
              isLive ? "bg-[#B83227] hover:bg-[#99271e]" : "bg-[#E0672B] hover:bg-[#c8561f]"
            )}
          >
            {isLive ? (
              <>
                <span className="h-2 w-2 rounded-full bg-[#EFE6D2]" />
                <span>Join Live Class</span>
              </>
            ) : (
              <>
                {buttonIcon1 ? (
                  <img src={buttonIcon1} alt="" width={14} height={14} className="brightness-0 invert" />
                ) : (
                  <Play size={13} fill="currentColor" />
                )}
                <span>{buttonText || "Start Class"}</span>
              </>
            )}
          </button>

          <button
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-mono font-semibold dark:bg-[#1F1711] bg-[#DDD3C4] hover:border-[#E0672B] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] transition-all cursor-pointer"
            title="Copy invitation link"
          >
            {isCopiedLink ? (
              <>
                <Check size={13} className="text-[#245C52] dark:text-[#6EC6B7]" />
                <span className="text-[#245C52] dark:text-[#6EC6B7] font-bold">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Copy Link</span>
              </>
            )}
          </button>

          {isPreviousMeeting && meetingId && onViewAttendance && (
            <button
              onClick={() => onViewAttendance(meetingId, title)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-mono font-semibold bg-[#245C52]/15 border-2 border-[#245C52]/40 text-[#245C52] dark:text-[#6EC6B7] hover:bg-[#245C52]/25 transition-all cursor-pointer"
            >
              <Users size={13} />
              <span>Attendance</span>
            </button>
          )}

          {showDeleteButton && onDelete && (
            <button
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-mono font-semibold bg-[#B83227]/15 border-2 border-[#B83227]/40 text-[#B83227] dark:text-[#FF8A7A] hover:bg-[#B83227]/25 transition-all ml-auto cursor-pointer"
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeetingCard;
