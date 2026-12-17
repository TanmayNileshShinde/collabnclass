import React, { useState, useEffect, useRef } from "react";
import { useCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import {
  Activity,
  Wifi,
  Radio,
  ShieldCheck,
  Camera,
  Mic,
  Volume2,
  RefreshCw,
  X,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NetworkDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NetworkDiagnosticsModal: React.FC<NetworkDiagnosticsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const call = useCall();
  const {
    useCameraState,
    useMicrophoneState,
    useSpeakerState,
    useLocalParticipant,
  } = useCallStateHooks();

  const {
    devices: cameraDevices,
    selectedDevice: selectedCamera,
    status: cameraStatus,
  } = useCameraState();

  const {
    devices: micDevices,
    selectedDevice: selectedMicrophone,
    isMute: isMicMuted,
    mediaStream: micStream,
  } = useMicrophoneState();

  const {
    devices: speakerDevices,
    selectedDevice: selectedSpeaker,
  } = useSpeakerState();

  const localParticipant = useLocalParticipant();

  const [audioLevel, setAudioLevel] = useState(0);
  const [isResyncing, setIsResyncing] = useState(false);
  const [resyncSuccess, setResyncSuccess] = useState(false);
  const resyncTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (resyncTimerRef.current) {
        clearTimeout(resyncTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || isMicMuted || !micStream) {
      setAudioLevel(0);
      return;
    }

    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    let animationFrameId: number | null = null;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = new AudioCtx();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.5;

      source = audioContext.createMediaStreamSource(micStream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkVolume = () => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setAudioLevel(normalized);
        animationFrameId = requestAnimationFrame(checkVolume);
      };

      checkVolume();
    } catch (err) {
      console.warn("Audio meter initialization skipped:", err);
    }

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      if (source) source.disconnect();
      if (audioContext && audioContext.state !== "closed") {
        audioContext.close().catch(() => {});
      }
    };
  }, [isOpen, isMicMuted, micStream]);

  if (!isOpen) return null;

  const currentCameraLabel =
    cameraDevices?.find((d) => d.deviceId === selectedCamera)?.label ||
    (cameraStatus === "enabled" ? "Active Web Camera" : "Disabled");

  const currentMicLabel =
    micDevices?.find((d) => d.deviceId === selectedMicrophone)?.label ||
    (isMicMuted ? "Muted Microphone" : "Active Input Microphone");

  const currentSpeakerLabel =
    speakerDevices?.find((d) => d.deviceId === selectedSpeaker)?.label ||
    "System Default Speakers";

  const handleResyncStreams = async () => {
    if (!call) return;
    try {
      setIsResyncing(true);
      if (call.camera.state.status === "enabled") {
        await call.camera.disable();
        await call.camera.enable();
      }

      if (call.microphone.state.status === "enabled") {
        await call.microphone.disable();
        await call.microphone.enable();
      }

      setResyncSuccess(true);
      if (resyncTimerRef.current) {
        clearTimeout(resyncTimerRef.current);
      }
      resyncTimerRef.current = setTimeout(() => {
        setResyncSuccess(false);
      }, 2500);
    } catch (err) {
      console.error("Resync failed:", err);
      setResyncSuccess(false);
    } finally {
      setIsResyncing(false);
    }
  };

  const connectionQuality = localParticipant?.connectionQuality || "excellent";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Stage Telemetry and Hardware Diagnostics"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1711]/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#3A2B22] bg-[#261C15] p-6 text-[#EFE6D2] shadow-[6px_6px_0px_#0E0A07]">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B]" />

        <div className="relative z-10 flex items-center justify-between pb-4 border-b border-[#3A2B22]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E0672B]/15 border border-[#E0672B]/40 text-[#E0672B]">
              <Activity size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#EFE6D2] font-mono">
                Stage Telemetry & Diagnostics
              </h3>
              <p className="text-xs text-[#B9A791]">
                Live WebRTC mesh metrics and hardware checks
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close diagnostics modal"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#1F1711] hover:bg-[#3A2B22] text-[#B9A791] hover:text-[#EFE6D2] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="relative z-10 space-y-4 py-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#1F1711] border border-[#3A2B22] space-y-2.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E0672B] flex items-center gap-1.5">
              <Radio size={12} className="animate-pulse" />
              WebRTC SFU Telemetry
            </span>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 rounded-lg bg-[#261C15] border border-[#3A2B22] flex flex-col gap-0.5">
                <span className="text-[10px] text-[#8E7A66]">Link Status</span>
                <span className="text-xs font-mono font-semibold text-[#6EC6B7] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6EC6B7] animate-ping" />
                  Live Mesh
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#261C15] border border-[#3A2B22] flex flex-col gap-0.5">
                <span className="text-[10px] text-[#8E7A66]">Quality</span>
                <span className="text-xs font-mono font-semibold text-[#E0672B] capitalize flex items-center gap-1">
                  <Wifi size={12} />
                  {String(connectionQuality)}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#261C15] border border-[#3A2B22] flex flex-col gap-0.5">
                <span className="text-[10px] text-[#8E7A66]">Security</span>
                <span className="text-xs font-mono font-semibold text-[#EFE6D2] flex items-center gap-1">
                  <ShieldCheck size={12} className="text-[#6EC6B7]" />
                  DTLS / SRTP
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#1F1711] border border-[#3A2B22] space-y-2.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E0672B] flex items-center gap-1.5">
              <Camera size={12} />
              Connected Peripherals
            </span>

            <div className="space-y-2 text-[#EFE6D2] font-mono text-[11px]">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#261C15] border border-[#3A2B22]">
                <span className="flex items-center gap-2 text-[#B9A791]">
                  <Camera size={13} className="text-[#E0672B] shrink-0" />
                  Camera:
                </span>
                <span className="truncate max-w-[240px] text-[#EFE6D2]">
                  {currentCameraLabel}
                </span>
              </div>

              <div className="p-2 rounded-lg bg-[#261C15] border border-[#3A2B22] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#B9A791]">
                    <Mic size={13} className="text-[#E0672B] shrink-0" />
                    Microphone:
                  </span>
                  <span className="truncate max-w-[240px] text-[#EFE6D2]">
                    {currentMicLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-[#3A2B22]">
                  <span className="text-[10px] text-[#8E7A66] shrink-0">
                    Live Mic Level:
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#1F1711] overflow-hidden relative">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-75",
                        isMicMuted
                          ? "bg-[#B83227] w-0"
                          : audioLevel > 70
                          ? "bg-[#D99B26]"
                          : "bg-[#6EC6B7]"
                      )}
                      style={{ width: `${isMicMuted ? 0 : audioLevel}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-[#E0672B] w-8 text-right shrink-0">
                    {isMicMuted ? "Off" : `${audioLevel}%`}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-[#261C15] border border-[#3A2B22]">
                <span className="flex items-center gap-2 text-[#B9A791]">
                  <Volume2 size={13} className="text-[#E0672B] shrink-0" />
                  Output:
                </span>
                <span className="truncate max-w-[240px] text-[#EFE6D2]">
                  {currentSpeakerLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[#3A2B22]">
          <button
            onClick={handleResyncStreams}
            disabled={isResyncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] text-xs font-mono font-bold transition-all disabled:opacity-50 cursor-pointer"
          >
            {resyncSuccess ? (
              <>
                <CheckCircle2 size={14} />
                <span>Streams Re-synchronized!</span>
              </>
            ) : (
              <>
                <RefreshCw
                  size={14}
                  className={cn(isResyncing && "animate-spin")}
                />
                <span>Re-sync Media Streams</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#1F1711] hover:bg-[#3A2B22] border border-[#3A2B22] text-[#EFE6D2] text-xs font-mono font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default NetworkDiagnosticsModal;
