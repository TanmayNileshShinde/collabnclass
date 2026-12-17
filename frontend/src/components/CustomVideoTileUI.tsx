import React, { useState } from "react";
import {
  SfuModels,
  useParticipantViewContext,
  VideoPlaceholderProps,
  useCall,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { useUser } from "@clerk/clerk-react";
import { MicOff, Pin, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useClassroom } from "@/contexts/ClassroomContext";

export const getParticipantInitials = (name?: string): string => {
  const trimmed = name?.trim();
  if (!trimmed) return "U";
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase() || "U";
};

export const ConnectionQualityBars = ({
  quality,
}: {
  quality?: string | number;
}) => {
  const isPoor =
    quality === "poor" || quality === "bad" || quality === 3 || quality === 4;
  const isGood = quality === "good" || quality === 2;
  const isExcellent =
    quality === "excellent" || quality === 1 || quality === 0;

  return (
    <div
      className="flex items-end gap-0.5 h-3 px-1.5 py-0.5 rounded-md bg-[#1F1711]/85 border border-[#3A2B22]"
      title={`Connection: ${quality ?? "Good"}`}
    >
      <span
        className={cn(
          "w-0.5 h-1 rounded-full",
          isPoor ? "bg-[#D99B26]" : "bg-[#6EC6B7]"
        )}
      />
      <span
        className={cn(
          "w-0.5 h-2 rounded-full",
          isPoor
            ? "bg-[#EFE6D2]/20"
            : isGood || isExcellent
            ? "bg-[#6EC6B7]"
            : "bg-[#EFE6D2]/20"
        )}
      />
      <span
        className={cn(
          "w-0.5 h-3 rounded-full",
          isExcellent ? "bg-[#6EC6B7]" : "bg-[#EFE6D2]/20"
        )}
      />
    </div>
  );
};

export const CustomVideoPlaceholder: React.FC<VideoPlaceholderProps> = ({
  participant,
  style,
  className,
}) => {
  const [imageError, setImageError] = useState(false);
  const { raisedHands } = useClassroom();
  const isSpeaking = participant.isSpeaking;
  const isHandRaised = raisedHands.has(participant.userId);
  const displayName = participant.name || participant.userId || "Participant";
  const initials = getParticipantInitials(displayName);

  return (
    <div
      style={style}
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center select-none overflow-hidden bg-[#1F1711]",
        className
      )}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: "radial-gradient(rgba(239, 230, 210, 0.25) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <div className="relative z-10 flex flex-col items-center px-4">
        <div
          className={cn(
            "relative flex items-center justify-center rounded-2xl transition-all duration-200",
            "w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32",
            isSpeaking
              ? "ring-4 ring-[#E0672B] ring-offset-4 ring-offset-[#1F1711] scale-105"
              : isHandRaised
              ? "ring-4 ring-[#D99B26] ring-offset-4 ring-offset-[#1F1711]"
              : "ring-2 ring-[#3A2B22]"
          )}
        >
          {participant.image && !imageError ? (
            <img
              src={participant.image}
              alt={displayName}
              onError={() => setImageError(true)}
              className="w-full h-full rounded-2xl object-cover"
            />
          ) : (
            <div className="w-full h-full rounded-2xl bg-[#E0672B] flex items-center justify-center text-[#EFE6D2] text-2xl sm:text-3xl md:text-4xl font-bold tracking-wider font-mono">
              {initials}
            </div>
          )}

          {isHandRaised && (
            <span className="absolute -top-2 -right-2 z-20 w-8 h-8 rounded-full bg-[#D99B26] text-[#1F1711] flex items-center justify-center text-base border-2 border-[#1F1711] animate-bounce">
              ✋
            </span>
          )}
        </div>

        {isHandRaised && (
          <div className="flex items-center gap-1 mt-3 px-3 py-1 rounded-lg bg-[#D99B26]/20 border border-[#D99B26]/50">
            <span className="text-xs">✋</span>
            <span className="text-[11px] font-mono font-bold text-[#F1C453] tracking-wide">
              Hand Raised
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const CustomParticipantViewUI = () => {
  const { participant } = useParticipantViewContext();
  const call = useCall();
  const { user } = useUser();
  const { raisedHands } = useClassroom();
  const { useMicrophoneState } = useCallStateHooks();
  const { isMute: isLocalMicMuted } = useMicrophoneState();

  const isSpeaking = participant.isSpeaking;
  const isHandRaised = raisedHands.has(participant.userId);
  const isLocal =
    participant.isLocalParticipant || participant.userId === user?.id;
  const isHost =
    call?.state.createdBy?.id === participant.userId ||
    call?.state.custom?.creatorId === participant.userId;
  const isPinned = Boolean(participant.pin);

  const isMuted = isLocal
    ? Boolean(isLocalMicMuted)
    : !participant.publishedTracks.includes(SfuModels.TrackType.AUDIO) &&
      !participant.audioStream;
  const displayName = participant.name || participant.userId || "Participant";

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl transition-all duration-200">
      <div
        className={cn(
          "absolute inset-0 rounded-xl pointer-events-none transition-all duration-200 z-20",
          isSpeaking
            ? "ring-2 sm:ring-4 ring-[#E0672B] ring-offset-1 ring-offset-[#1F1711]"
            : isHandRaised
            ? "ring-2 sm:ring-4 ring-[#D99B26] ring-offset-1 ring-offset-[#1F1711]"
            : "ring-1 ring-[#3A2B22]"
        )}
      />

      <div className="absolute top-2.5 left-2.5 z-30 flex items-center gap-1.5 pointer-events-auto">
        {isSpeaking ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E0672B] text-[#EFE6D2] text-xs font-mono font-bold">
            <div className="flex items-end gap-0.5 h-3 w-4">
              <span className="w-0.5 h-1.5 bg-[#EFE6D2] rounded-full animate-pulse" />
              <span className="w-0.5 h-3 bg-[#EFE6D2] rounded-full animate-pulse" />
              <span className="w-0.5 h-2 bg-[#EFE6D2] rounded-full animate-pulse" />
            </div>
            <span className="text-[11px] tracking-wide">Speaking</span>
          </div>
        ) : isMuted ? (
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#B83227]/90 border border-[#B83227] text-[#EFE6D2] text-[11px] font-mono font-semibold">
            <MicOff className="w-3 h-3" />
            <span className="hidden sm:inline">Muted</span>
          </div>
        ) : null}

        {isHandRaised && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#D99B26] text-[#1F1711] text-xs font-mono font-bold animate-bounce">
            <span className="text-sm leading-none">✋</span>
            <span className="text-[11px] tracking-wide">Hand Raised</span>
          </div>
        )}
      </div>

      <div className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1.5 pointer-events-auto">
        {isPinned && (
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E0672B] text-[#EFE6D2] text-[10px] font-mono font-bold">
            <Pin className="w-3 h-3 fill-current" />
            <span>Pinned</span>
          </div>
        )}
        <ConnectionQualityBars quality={participant.connectionQuality} />
      </div>

      <div className="absolute bottom-2.5 left-2.5 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F1711]/90 border border-[#3A2B22] max-w-[calc(100%-20px)] pointer-events-auto">
        <span className="w-1.5 h-1.5 rounded-full bg-[#E0672B] shrink-0" />
        <span className="text-xs font-mono font-semibold text-[#EFE6D2] truncate max-w-[120px] sm:max-w-[180px]">
          {displayName}
        </span>

        {isLocal && (
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#245C52] text-[#EFE6D2] shrink-0">
            You
          </span>
        )}

        {isHost && (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#D99B26] text-[#1F1711] shrink-0">
            <ShieldCheck className="w-2.5 h-2.5" />
            Host
          </span>
        )}
      </div>
    </div>
  );
};

export default CustomParticipantViewUI;
