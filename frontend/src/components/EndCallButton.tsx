import { useEffect, useRef, useState } from "react";
import { useCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import { useNavigate } from "react-router-dom";
import { PhoneOff } from "lucide-react";

const EndCallButton = () => {
  const call = useCall();
  const navigate = useNavigate();
  const [isEnding, setIsEnding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) {
        clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  if (!call) {
    throw new Error(
      "useStreamCall must be used within a StreamCall component."
    );
  }

  const { useLocalParticipant } = useCallStateHooks();
  const localParticipant = useLocalParticipant();

  const isMeetingOwner = Boolean(
    localParticipant?.userId &&
      (localParticipant.userId === call.state.createdBy?.id ||
        localParticipant.userId === call.state.custom?.creatorId)
  );

  if (!isMeetingOwner) return null;

  const endCall = async () => {
    if (isEnding) return;
    if (!confirming) {
      setConfirming(true);
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = setTimeout(() => setConfirming(false), 3500);
      return;
    }

    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    setConfirming(false);
    setIsEnding(true);
    try {
      try {
        await call.sendCustomEvent({
          type: "meeting-ended-by-host",
          endedAt: new Date().toISOString(),
          endedBy: localParticipant?.name || "Classroom Host",
        });
      } catch (e) {
        console.warn("Failed to broadcast end-call event:", e);
      }
      await call.endCall();
    } catch (e) {
      console.error("Failed to end call:", e);
    } finally {
      navigate("/");
    }
  };

  return (
    <button
      type="button"
      onClick={endCall}
      disabled={isEnding}
      aria-label={
        confirming
          ? "Click again to confirm ending the classroom session for all participants"
          : "End classroom session for all participants"
      }
      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-bold border-2 transition-all whitespace-nowrap active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        confirming
          ? "bg-[#B83227] hover:bg-[#99271e] border-[#EFE6D2] text-[#EFE6D2]"
          : "bg-[#B83227]/25 hover:bg-[#B83227]/40 border-[#B83227] text-[#FF8A7A]"
      }`}
      title={confirming ? "Click again to end session for everyone" : "End classroom session for all participants"}
    >
      <PhoneOff size={15} className={confirming ? "text-[#EFE6D2]" : "text-[#FF8A7A]"} />
      <span className="hidden sm:inline">
        {isEnding ? "Ending..." : confirming ? "Confirm End?" : "End for All"}
      </span>
    </button>
  );
};

export default EndCallButton;
