import { useState, useMemo } from "react";
import { useCallStateHooks, useCall, SfuModels } from "@stream-io/video-react-sdk";
import { useUser } from "@clerk/clerk-react";
import {
  X,
  Search,
  ShieldCheck,
  Mic,
  MicOff,
  Hand,
  VolumeX,
  Pin,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useClassroom } from "@/contexts/ClassroomContext";
import { cn } from "@/lib/utils";

interface CustomParticipantsListProps {
  onClose?: () => void;
  embedded?: boolean;
}

const CustomParticipantsList = ({
  onClose,
  embedded = false,
}: CustomParticipantsListProps) => {
  const { user } = useUser();
  const call = useCall();
  const { useParticipants, useLocalParticipant, useMicrophoneState } = useCallStateHooks();
  const participants = useParticipants();
  const localParticipant = useLocalParticipant();
  const { isMute: isLocalMicMuted } = useMicrophoneState();
  const [searchQuery, setSearchQuery] = useState("");

  const {
    raisedHands,
    isHost,
    lowerHand,
    lowerAllHands,
    muteAll,
    muteParticipant,
  } = useClassroom();

  const getParticipantDisplayName = (participant: any) => {
    if (participant.userId === user?.id) {
      return user?.username || user?.fullName || user?.firstName || "Me";
    }
    if (participant.name) return participant.name;
    return participant.userId || "Unknown User";
  };

  const getParticipantImage = (participant: any) => {
    if (participant.userId === user?.id) {
      return user?.imageUrl;
    }
    return participant.image;
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const allParticipants = useMemo(() => {
    return localParticipant
      ? [
          localParticipant,
          ...participants.filter((p) => p.userId !== localParticipant.userId),
        ]
      : participants;
  }, [localParticipant, participants]);

  const sortedParticipants = useMemo(() => {
    const hostId =
      call?.state.createdBy?.id || call?.state.custom?.creatorId;

    return [...allParticipants].sort((a, b) => {
      const isAHost = a.userId === hostId;
      const isBHost = b.userId === hostId;
      if (isAHost && !isBHost) return -1;
      if (!isAHost && isBHost) return 1;

      const aHand = raisedHands.get(a.userId);
      const bHand = raisedHands.get(b.userId);

      if (aHand && !bHand) return -1;
      if (!aHand && bHand) return 1;
      if (aHand && bHand) {
        return aHand.raisedAt - bHand.raisedAt;
      }

      return 0;
    });
  }, [allParticipants, call, raisedHands]);

  const filteredParticipants = useMemo(() => {
    return sortedParticipants.filter((participant) => {
      const name = getParticipantDisplayName(participant).toLowerCase();
      return name.includes(searchQuery.toLowerCase().trim());
    });
  }, [sortedParticipants, searchQuery, user]);

  const totalRaisedCount = raisedHands.size;

  const content = (
    <div className="flex flex-col h-full w-full min-h-0 bg-transparent text-[#EFE6D2] select-none">
      {!embedded && (
        <div className="flex items-center justify-between p-4 border-b-2 border-[#3A2B22] bg-[#261C15]">
          <h2 className="text-base font-mono font-bold text-[#EFE6D2] flex items-center gap-2">
            <span>Participants</span>
            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[#E0672B]/20 text-[#E0672B] border border-[#E0672B]/40">
              {allParticipants.length}
            </span>
          </h2>
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-[#B9A791] hover:text-[#EFE6D2] hover:bg-[#3A2B22] rounded-lg"
            >
              <X size={18} />
            </Button>
          )}
        </div>
      )}

      {isHost && (
        <div className="p-3 bg-[#261C15] border-b-2 border-[#3A2B22] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-[#F1C453] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Classroom Host Controls
            </span>
            {totalRaisedCount > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-bold bg-[#D99B26]/20 text-[#F1C453] border border-[#D99B26]/40">
                {totalRaisedCount} {totalRaisedCount === 1 ? "Hand" : "Hands"} Raised
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => muteAll()}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-mono font-bold bg-[#B83227]/20 hover:bg-[#B83227]/30 border border-[#B83227]/40 text-[#FF8A7A] transition-all cursor-pointer"
              title="Mute microphones for all participants"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Mute All</span>
            </button>

            {totalRaisedCount > 0 && (
              <button
                onClick={() => lowerAllHands()}
                className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-mono font-bold bg-[#D99B26]/20 hover:bg-[#D99B26]/30 border border-[#D99B26]/40 text-[#F1C453] transition-all cursor-pointer"
                title="Lower all student hands"
              >
                <Hand className="w-3.5 h-3.5" />
                <span>Lower Hands ({totalRaisedCount})</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-3 border-b border-[#3A2B22] bg-[#1F1711] space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-[#B9A791] px-1">
          <span className="font-medium">Class Roster</span>
          <span className="font-bold text-[#E0672B]">
            {allParticipants.length} connected
          </span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8E7A66]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student or teacher..."
            className="pl-9 h-8 text-xs font-mono bg-[#261C15] border-[#3A2B22] text-[#EFE6D2] placeholder:text-[#8E7A66] rounded-lg"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">
        {filteredParticipants.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center text-[#B9A791] text-xs font-mono">
            <p>No participants match "{searchQuery}"</p>
          </div>
        ) : (
          filteredParticipants.map((participant, index) => {
            const displayName = getParticipantDisplayName(participant);
            const participantImage = getParticipantImage(participant);
            const isLocal = participant.userId === user?.id;
            const isCallHost =
              participant.userId === call?.state.createdBy?.id ||
              participant.userId === call?.state.custom?.creatorId;

            const handInfo = raisedHands.get(participant.userId);
            const hasHandRaised = !!handInfo;
            const isMuted = isLocal
              ? Boolean(isLocalMicMuted)
              : !participant.publishedTracks?.includes(SfuModels.TrackType.AUDIO) &&
                !participant.audioStream;
            const isPinned = !!participant.pin;

            return (
              <div
                key={participant.userId || index}
                className={cn(
                  "group relative flex items-center justify-between p-2.5 rounded-xl transition-all border",
                  hasHandRaised
                    ? "bg-[#D99B26]/15 border-[#D99B26]/50"
                    : "bg-[#261C15] hover:bg-[#2F231B] border-[#3A2B22]"
                )}
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className="relative w-9 h-9 rounded-lg bg-[#E0672B] flex items-center justify-center text-[#EFE6D2] text-xs font-mono font-bold overflow-hidden flex-shrink-0">
                    {participantImage ? (
                      <img
                        src={participantImage}
                        alt={displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{getInitials(displayName)}</span>
                    )}

                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#6EC6B7] ring-2 ring-[#1F1711]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-mono font-semibold text-[#EFE6D2] truncate max-w-[130px]">
                        {displayName}
                      </p>

                      {isLocal && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#245C52] text-[#EFE6D2] flex-shrink-0">
                          You
                        </span>
                      )}

                      {isCallHost && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#D99B26] text-[#1F1711] flex-shrink-0">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          Host
                        </span>
                      )}
                    </div>

                    {hasHandRaised ? (
                      <p className="text-[11px] font-mono font-semibold text-[#F1C453] flex items-center gap-1 mt-0.5">
                        <span>✋</span>
                        <span>Question queued</span>
                      </p>
                    ) : (
                      <p className="text-[11px] font-mono text-[#8E7A66] truncate mt-0.5">
                        {participant.userId
                          ? `@${participant.userId.slice(0, 14)}`
                          : "Attendee"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                  {isPinned && (
                    <span title="Pinned on screen" className="p-1 text-[#E0672B]">
                      <Pin className="w-3.5 h-3.5 fill-current" />
                    </span>
                  )}

                  <span
                    title={isMuted ? "Muted" : "Microphone Active"}
                    className={cn(
                      "p-1.5 rounded-lg flex items-center justify-center transition-colors",
                      isMuted
                        ? "text-[#FF8A7A] bg-[#B83227]/20"
                        : "text-[#6EC6B7] bg-[#245C52]/25"
                    )}
                  >
                    {isMuted ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                  </span>

                  {hasHandRaised && (isHost || isLocal) && (
                    <button
                      onClick={() => lowerHand(participant.userId)}
                      className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#D99B26]/20 hover:bg-[#D99B26]/30 text-[#F1C453] border border-[#D99B26]/40 flex items-center gap-1 cursor-pointer"
                      title="Lower this hand"
                    >
                      <span>Lower</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}

                  {isHost && !isLocal && !isMuted && (
                    <button
                      type="button"
                      aria-label={`Mute ${displayName}`}
                      onClick={() => muteParticipant(participant.userId)}
                      className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-[#FF8A7A] bg-[#B83227]/20 hover:bg-[#B83227]/40 border border-[#B83227]/40 transition-all cursor-pointer"
                      title="Mute this participant"
                    >
                      <VolumeX className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="fixed right-10 flex flex-col h-[calc(100vh-86px)] w-[350px] bg-[#1F1711] border-l-2 border-[#3A2B22] shadow-2xl">
      {content}
    </div>
  );
};

export default CustomParticipantsList;
