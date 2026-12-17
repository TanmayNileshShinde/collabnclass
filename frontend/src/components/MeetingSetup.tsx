import { memo, useEffect, useState } from "react";
import {
  VideoPreview,
  useCall,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Settings2,
  Check,
  Copy,
  ChevronLeft,
  ShieldCheck,
  Radio,
  Clock,
  Volume2,
  Loader2,
  Camera,
  Play,
  SlidersHorizontal,
  Activity,
  X,
} from "lucide-react";

import NetworkDiagnosticsModal from "./NetworkDiagnosticsModal";
import Alert from "./Alert";
import { useToast } from "./ui/use-toast";
import { formatMeetingCode } from "@/lib/meetingUtils";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

const SetupClock = memo(() => {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  );
  const dateStr = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setTime(
        new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <span>{time} • {dateStr}</span>;
});
SetupClock.displayName = "SetupClock";

const SetupMicAudioMeter = memo(({ isMicMuted, micStream }: { isMicMuted: boolean; micStream?: MediaStream }) => {
  const [audioLevel, setAudioLevel] = useState(0);

  useEffect(() => {
    if (isMicMuted || !micStream) {
      setAudioLevel(0);
      return;
    }

    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    let animationFrameId = 0;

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
      console.warn("Audio meter setup skipped:", err);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (source) source.disconnect();
      if (audioContext && audioContext.state !== "closed") {
        audioContext.close().catch(() => {});
      }
    };
  }, [isMicMuted, micStream]);

  return (
    <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#1F1711] border border-[#3A2B22] mt-1">
      <span className="text-[10px] text-[#B9A791] font-mono shrink-0">Mic Level:</span>
      <div className="flex-1 h-1.5 rounded-full bg-[#3A2B22] overflow-hidden relative">
        <div
          className={cn(
            "h-full transition-all duration-75 rounded-full",
            isMicMuted
              ? "bg-[#B83227] w-0"
              : audioLevel > 60
              ? "bg-[#D99B26]"
              : "bg-[#6EC6B7]"
          )}
          style={{ width: `${isMicMuted ? 0 : audioLevel}%` }}
        />
      </div>
      <span className="text-[10px] font-mono text-[#E0672B] shrink-0 w-8 text-right">
        {isMicMuted ? "MUTED" : `${audioLevel}%`}
      </span>
    </div>
  );
});
SetupMicAudioMeter.displayName = "SetupMicAudioMeter";

const CustomDisabledVideoPreviewCard = memo(({
  userImage,
  userInitial,
  onEnableCamera,
}: {
  userImage?: string;
  userInitial: string;
  onEnableCamera: () => void;
}) => (
  <div className="relative flex flex-col items-center justify-center w-full h-full p-4 text-center select-none bg-[#1F1711] overflow-hidden">
    <div
      className="absolute inset-0 pointer-events-none opacity-20"
      style={{
        backgroundImage: "radial-gradient(rgba(239, 230, 210, 0.25) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    />

    <div className="relative z-10 flex flex-col items-center gap-2">
      <div className="relative">
        {userImage ? (
          <img
            src={userImage}
            alt="User"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border-2 border-[#E0672B]"
          />
        ) : (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center bg-[#E0672B] text-[#EFE6D2] font-bold text-xl font-mono">
            {userInitial}
          </div>
        )}
        <span className="absolute -bottom-1 -right-1 p-1 rounded-md bg-[#B83227] border border-[#1F1711] text-[#EFE6D2]">
          <VideoOff size={11} />
        </span>
      </div>

      <div>
        <h4 className="text-xs sm:text-sm font-mono font-bold text-[#EFE6D2] tracking-tight">
          Camera is Off
        </h4>
        <p className="text-[10px] text-[#B9A791] max-w-xs mt-0.5">
          Turn on camera to preview your feed.
        </p>
      </div>

      <button
        onClick={onEnableCamera}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] transition-all cursor-pointer"
      >
        <Camera size={12} />
        <span>Turn On Camera</span>
      </button>
    </div>
  </div>
));
CustomDisabledVideoPreviewCard.displayName = "CustomDisabledVideoPreviewCard";

const CustomNoCameraPreviewCard = memo(() => (
  <div className="relative flex flex-col items-center justify-center w-full h-full p-4 text-center select-none bg-[#1F1711]">
    <div className="p-2.5 rounded-xl bg-[#D99B26]/15 border border-[#D99B26]/40 text-[#F1C453] mb-1.5">
      <VideoOff size={18} />
    </div>
    <h4 className="text-xs sm:text-sm font-mono font-bold text-[#EFE6D2]">
      No Camera Detected
    </h4>
    <p className="text-[10px] text-[#B9A791] max-w-xs mt-0.5">
      You can still participate with audio and screen sharing.
    </p>
  </div>
));
CustomNoCameraPreviewCard.displayName = "CustomNoCameraPreviewCard";

interface MeetingSetupProps {
  setIsSetupComplete: (value: boolean) => void;
}

const MeetingSetup = ({ setIsSetupComplete }: MeetingSetupProps) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const call = useCall();
  const { toast } = useToast();

  const {
    useCallEndedAt,
    useCallStartsAt,
    useCameraState,
    useMicrophoneState,
    useSpeakerState,
  } = useCallStateHooks();

  const callStartsAt = useCallStartsAt();
  const callEndedAt = useCallEndedAt();
  const callTimeNotArrived =
    callStartsAt && new Date(callStartsAt) > new Date();
  const callHasEnded = !!callEndedAt;

  const {
    devices: cameraDevices,
    selectedDevice: selectedCamera,
    isMute: isCameraMuted,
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

  const [isJoining, setIsJoining] = useState(false);
  const [isMicCamToggled, setIsMicCamToggled] = useState(false);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);
  const [isCopiedCode, setIsCopiedCode] = useState(false);

  if (!call) {
    throw new Error("useStreamCall must be used within a StreamCall component.");
  }

  useEffect(() => {
    if (isMicCamToggled) {
      call.camera.disable().catch(console.warn);
      call.microphone.disable().catch(console.warn);
    } else {
      call.camera.enable().catch(console.warn);
      call.microphone.enable().catch(console.warn);
    }
  }, [isMicCamToggled, call.camera, call.microphone]);

  const handleExitSetup = async () => {
    await Promise.allSettled([
      call.camera.disable(),
      call.microphone.disable(),
    ]);
    navigate("/");
  };

  const toggleCamera = async () => {
    try {
      if (isCameraMuted) {
        await call.camera.enable();
      } else {
        await call.camera.disable();
      }
    } catch (err) {
      console.error("Camera toggle failed:", err);
    }
  };

  const toggleMic = async () => {
    try {
      if (isMicMuted) {
        await call.microphone.enable();
      } else {
        await call.microphone.disable();
      }
    } catch (err) {
      console.error("Microphone toggle failed:", err);
    }
  };

  const handleJoin = async () => {
    try {
      setIsJoining(true);
      await call.join();
      const camMuted = isMicCamToggled || isCameraMuted;
      const micMuted = isMicCamToggled || isMicMuted;
      window.sessionStorage.setItem("join_camera_muted", camMuted ? "true" : "false");
      window.sessionStorage.setItem("join_mic_muted", micMuted ? "true" : "false");
      if (isMicCamToggled) {
        window.sessionStorage.setItem("join_muted", "true");
      } else {
        window.sessionStorage.removeItem("join_muted");
      }
      if (camMuted) {
        await call.camera.disable().catch(console.warn);
      } else if (call.camera.state.status !== "enabled") {
        await call.camera.enable().catch(console.warn);
      }
      if (micMuted) {
        await call.microphone.disable().catch(console.warn);
      } else if (call.microphone.state.status !== "enabled") {
        await call.microphone.enable().catch(console.warn);
      }
      setIsSetupComplete(true);
    } catch (error) {
      console.error("Failed to join call:", error);
      toast({
        title: "Failed to join meeting",
        description:
          error instanceof Error
            ? error.message
            : "Unable to connect to the call. Please check your camera/mic permissions and internet connection.",
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const meetingId = call.id;
  const isPersonalRoom = window.location.search.includes("personal=true");
  const meetingTitle =
    call.state.custom?.heading ||
    call.state.custom?.description ||
    (isPersonalRoom
      ? `${user?.fullName || user?.username || "Host"}'s Personal Classroom`
      : "Classroom Stage Session");

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(meetingId);
    if (!ok) return;
    setIsCopiedCode(true);
    toast({
      title: "Meeting Code Copied",
      description: meetingId,
    });
    setTimeout(() => setIsCopiedCode(false), 2000);
  };

  if (callTimeNotArrived) {
    return (
      <Alert
        title={`Your Meeting has not started yet. It is scheduled for ${callStartsAt.toLocaleString()}`}
      />
    );
  }

  if (callHasEnded) {
    return (
      <Alert
        title="The call has been ended by the host"
        iconUrl="/icons/call-ended.svg"
      />
    );
  }

  const renderDisabledVideoPreview = () => (
    <CustomDisabledVideoPreviewCard
      userImage={user?.imageUrl}
      userInitial={user?.firstName?.charAt(0) || "U"}
      onEnableCamera={toggleCamera}
    />
  );

  return (
    <div className="relative h-screen max-h-screen h-[100dvh] max-h-[100dvh] w-full overflow-hidden transition-colors duration-300 dark:bg-[#1F1711] bg-[#DDD3C4] flex flex-col justify-between p-3 sm:p-5 lg:p-6 xl:p-8 select-none">
      <div
        className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20"
        style={{
          backgroundImage: "radial-gradient(rgba(31, 23, 17, 0.25) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <style>{`
        .meeting-setup-viewport {
          width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
        }
        .meeting-setup-viewport .str-video__video-preview-container {
          width: 100% !important;
          max-width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          min-height: 0 !important;
          border: none !important;
          border-radius: 0.75rem !important;
          background: transparent !important;
          box-shadow: none !important;
          overflow: hidden !important;
        }
        .meeting-setup-viewport .str-video__video-preview {
          width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          object-fit: cover !important;
          border-radius: 0.75rem !important;
        }
      `}</style>

      <header className="relative z-10 w-full max-w-7xl 2xl:max-w-[1560px] mx-auto flex items-center justify-between gap-3 h-10 sm:h-11 shrink-0 px-2 sm:px-4">
        <button
          onClick={handleExitSetup}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] hover:border-[#E0672B] transition-all cursor-pointer"
        >
          <ChevronLeft size={13} />
          <span>Dashboard</span>
        </button>

        <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border border-[#E0672B]/40 bg-[#E0672B]/15 text-[#E0672B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E0672B] animate-pulse" />
          <span>Pre-Flight Chamber • Audio & Video Setup</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3] text-[11px] font-mono dark:text-[#EFE6D2] text-[#1F1711]">
            <Clock size={11} className="text-[#E0672B]" />
            <SetupClock />
          </div>

          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#245C52]/15 border border-[#245C52]/40 text-[#245C52] dark:text-[#6EC6B7]">
            <ShieldCheck size={11} />
            <span>Encrypted</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-7xl 2xl:max-w-[1560px] mx-auto flex-1 min-h-0 flex flex-col justify-center py-2 sm:py-3 lg:py-4 px-2 sm:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 xl:gap-10 items-center w-full my-auto">
          <div className="lg:col-span-7 flex flex-col justify-center items-center w-full">
            <div className="relative w-full aspect-video max-h-[64vh] sm:max-h-[68vh] lg:max-h-[calc(100dvh-130px)] rounded-2xl overflow-hidden border-2 dark:border-[#3A2B22] border-[#1F1711] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07] bg-[#1F1711] flex items-center justify-center">
              <div className="absolute top-2.5 inset-x-3 flex items-center justify-between pointer-events-none z-20">
                <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1F1711]/85 border border-[#3A2B22] text-[10px] font-mono font-bold text-[#EFE6D2]">
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full",
                      isCameraMuted ? "bg-[#B83227]" : "bg-[#6EC6B7] animate-pulse"
                    )}
                  />
                  <span>{isCameraMuted ? "CAM MUTED" : "LIVE PREVIEW"}</span>
                </div>

                <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1F1711]/85 border border-[#3A2B22] text-[10px] font-mono text-[#EFE6D2]">
                  <span className="text-[#B9A791]">MIC:</span>
                  {isMicMuted ? (
                    <span className="text-[#FF8A7A] font-bold">MUTED</span>
                  ) : (
                    <div className="flex items-end gap-0.5 h-2 w-5">
                      <span className="w-1 bg-[#E0672B] rounded-full animate-pulse h-1" />
                      <span className="w-1 bg-[#E0672B] rounded-full animate-pulse h-2" />
                      <span className="w-1 bg-[#E0672B] rounded-full animate-pulse h-1" />
                      <span className="w-1 bg-[#E0672B] rounded-full animate-pulse h-1.5" />
                    </div>
                  )}
                </div>
              </div>

              <div className="meeting-setup-viewport w-full h-full flex items-center justify-center">
                <VideoPreview
                  mirror
                  DisabledVideoPreview={renderDisabledVideoPreview}
                  NoCameraPreview={CustomNoCameraPreviewCard}
                />
              </div>

              <div className="absolute bottom-3.5 sm:bottom-4 inset-x-0 flex items-center justify-center gap-2.5 z-20 pointer-events-auto">
                <button
                  onClick={toggleMic}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-mono font-bold text-xs transition-all border-2 cursor-pointer",
                    isMicMuted
                      ? "bg-[#B83227] hover:bg-[#99271e] text-[#EFE6D2] border-[#1F1711]"
                      : "bg-[#261C15]/90 hover:bg-[#3A2B22] text-[#EFE6D2] border-[#E0672B]"
                  )}
                  title={isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
                >
                  {isMicMuted ? <MicOff size={14} /> : <Mic size={14} className="text-[#E0672B]" />}
                  <span>{isMicMuted ? "Mic Off" : "Mic On"}</span>
                </button>

                <button
                  onClick={toggleCamera}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-mono font-bold text-xs transition-all border-2 cursor-pointer",
                    isCameraMuted
                      ? "bg-[#B83227] hover:bg-[#99271e] text-[#EFE6D2] border-[#1F1711]"
                      : "bg-[#261C15]/90 hover:bg-[#3A2B22] text-[#EFE6D2] border-[#E0672B]"
                  )}
                  title={isCameraMuted ? "Enable Camera" : "Turn Off Camera"}
                >
                  {isCameraMuted ? <VideoOff size={14} /> : <Video size={14} className="text-[#E0672B]" />}
                  <span>{isCameraMuted ? "Cam Off" : "Cam On"}</span>
                </button>

                <button
                  onClick={() => setShowDeviceModal(!showDeviceModal)}
                  className="p-2 rounded-lg bg-[#261C15]/90 hover:bg-[#3A2B22] text-[#EFE6D2] border-2 border-[#3A2B22] transition-all cursor-pointer"
                  title="Configure Audio & Video Devices"
                >
                  <Settings2 size={15} />
                </button>
                <button
                  onClick={() => setIsDiagnosticsOpen(true)}
                  className="p-2 rounded-lg bg-[#261C15]/90 hover:bg-[#3A2B22] text-[#E0672B] border-2 border-[#3A2B22] transition-all cursor-pointer"
                  title="Test Stage Telemetry & Hardware Diagnostics"
                >
                  <Activity size={15} />
                </button>
              </div>

              {showDeviceModal && (
                <div className="absolute inset-0 z-30 bg-[#1F1711]/95 p-4 flex flex-col justify-center gap-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#3A2B22]">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#E0672B] flex items-center gap-1.5">
                      <SlidersHorizontal size={13} />
                      Connected Media Hardware
                    </span>
                    <button
                      onClick={() => setShowDeviceModal(false)}
                      className="p-1 rounded-lg text-[#B9A791] hover:text-[#EFE6D2] cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-mono font-semibold text-[#B9A791] flex items-center gap-1">
                        <Camera size={11} className="text-[#E0672B]" />
                        Camera Input
                      </label>
                      <select
                        value={selectedCamera || ""}
                        onChange={(e) => call.camera.select(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-mono outline-none bg-[#261C15] border border-[#3A2B22] text-[#EFE6D2] focus:border-[#E0672B]"
                      >
                        {cameraDevices && cameraDevices.length > 0 ? (
                          cameraDevices.map((d) => (
                            <option key={d.deviceId} value={d.deviceId}>
                              {d.label || `Camera ${d.deviceId.slice(0, 5)}...`}
                            </option>
                          ))
                        ) : (
                          <option value="">No Camera Found</option>
                        )}
                      </select>
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-mono font-semibold text-[#B9A791] flex items-center gap-1">
                        <Mic size={11} className="text-[#E0672B]" />
                        Microphone Input
                      </label>
                      <select
                        value={selectedMicrophone || ""}
                        onChange={(e) => call.microphone.select(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-mono outline-none bg-[#261C15] border border-[#3A2B22] text-[#EFE6D2] focus:border-[#E0672B]"
                      >
                        {micDevices && micDevices.length > 0 ? (
                          micDevices.map((d) => (
                            <option key={d.deviceId} value={d.deviceId}>
                              {d.label || `Microphone ${d.deviceId.slice(0, 5)}...`}
                            </option>
                          ))
                        ) : (
                          <option value="">No Mic Found</option>
                        )}
                      </select>
                    </div>

                    <SetupMicAudioMeter isMicMuted={isMicMuted} micStream={micStream} />

                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-mono font-semibold text-[#B9A791] flex items-center gap-1">
                        <Volume2 size={11} className="text-[#E0672B]" />
                        Speakers Output
                      </label>
                      <select
                        value={selectedSpeaker || ""}
                        onChange={(e) => call.speaker.select(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-mono outline-none bg-[#261C15] border border-[#3A2B22] text-[#EFE6D2] focus:border-[#E0672B]"
                      >
                        {speakerDevices && speakerDevices.length > 0 ? (
                          speakerDevices.map((d) => (
                            <option key={d.deviceId} value={d.deviceId}>
                              {d.label || `Speaker ${d.deviceId.slice(0, 5)}...`}
                            </option>
                          ))
                        ) : (
                          <option value="">Default Audio Output</option>
                        )}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowDeviceModal(false)}
                    className="mt-1 w-full py-1.5 rounded-lg text-[11px] font-mono font-bold bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] transition-all cursor-pointer"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => {
                      setShowDeviceModal(false);
                      setIsDiagnosticsOpen(true);
                    }}
                    className="mt-0.5 w-full py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-[#261C15] hover:bg-[#3A2B22] text-[#EFE6D2] border border-[#3A2B22] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Activity size={12} className="text-[#E0672B]" />
                    Full Network & Audio Diagnostics
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center w-full">
            <div className="relative overflow-hidden rounded-2xl p-5 sm:p-6 lg:p-7 xl:p-8 border-2 dark:bg-[#261C15] bg-[#EFE6D2] dark:border-[#3A2B22] border-[#C8B9A3] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07] flex flex-col gap-4">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B]" />

              <div className="flex flex-col gap-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-[#E0672B]/15 text-[#E0672B] border border-[#E0672B]/40 w-fit">
                  <Radio size={11} className="animate-pulse" />
                  <span>Live Stage Setup</span>
                </div>

                <h2
                  className="text-2xl sm:text-3xl font-bold dark:text-[#EFE6D2] text-[#1F1711] tracking-tight leading-snug"
                  style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
                >
                  {meetingTitle}
                </h2>

                <p className="text-xs sm:text-sm dark:text-[#B9A791] text-[#5C4938]">
                  Synchronized video room with integrated live chat, code review & whiteboarding.
                </p>
              </div>

              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider dark:text-[#8E7A66] text-[#6B5744]">
                    STAGE ID:
                  </span>
                  <span className="text-xs sm:text-sm font-mono font-bold text-[#E0672B] truncate">
                    {formatMeetingCode(meetingId)}
                  </span>
                </div>

                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono font-semibold dark:bg-[#261C15] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:text-[#EFE6D2] text-[#1F1711] transition-all shrink-0 cursor-pointer"
                  title="Copy meeting code"
                >
                  {isCopiedCode ? (
                    <>
                      <Check size={11} className="text-[#245C52] dark:text-[#6EC6B7]" />
                      <span className="text-[#245C52] dark:text-[#6EC6B7]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={11} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
                  <Camera size={13} className={isCameraMuted ? "text-[#B83227]" : "text-[#245C52] dark:text-[#6EC6B7]"} />
                  <span className="truncate dark:text-[#EFE6D2] text-[#1F1711] font-mono text-[11px]">
                    {isCameraMuted ? "Cam Off" : "Cam Active"}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
                  <Mic size={13} className={isMicMuted ? "text-[#B83227]" : "text-[#245C52] dark:text-[#6EC6B7]"} />
                  <span className="truncate dark:text-[#EFE6D2] text-[#1F1711] font-mono text-[11px]">
                    {isMicMuted ? "Mic Muted" : "Mic Active"}
                  </span>
                </div>
              </div>

              <label className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] cursor-pointer hover:border-[#E0672B] transition-colors">
                <input
                  type="checkbox"
                  checked={isMicCamToggled}
                  onChange={(e) => setIsMicCamToggled(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#E0672B]"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-mono font-bold dark:text-[#EFE6D2] text-[#1F1711]">
                    Join with mic and camera off
                  </span>
                  <span className="text-[10px] dark:text-[#B9A791] text-[#5C4938]">
                    Enter silently without broadcasting immediately
                  </span>
                </div>
              </label>

              <div className="flex items-center justify-between text-[10px] font-mono px-1 dark:text-[#B9A791] text-[#5C4938]">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#245C52] dark:bg-[#6EC6B7]" />
                  Ready to Connect
                </span>
                <span>WebRTC SFU Encrypted</span>
              </div>

              <div className="flex flex-col gap-1.5 pt-0.5">
                <button
                  onClick={handleJoin}
                  disabled={isJoining}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl font-mono font-bold text-sm sm:text-base text-[#EFE6D2] bg-[#E0672B] hover:bg-[#c8561f] border-2 border-[#1F1711] shadow-[3px_3px_0px_#1F1711] active:translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isJoining ? (
                    <div className="flex items-center gap-1.5">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Connecting...</span>
                    </div>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Join Classroom Stage</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleExitSetup}
                  disabled={isJoining}
                  className="w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-mono font-medium dark:text-[#B9A791] text-[#5C4938] hover:text-[#E0672B] transition-colors cursor-pointer"
                >
                  <span>Decline & Exit to Dashboard</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <NetworkDiagnosticsModal
        isOpen={isDiagnosticsOpen}
        onClose={() => setIsDiagnosticsOpen(false)}
      />
    </div>
  );
};

export default MeetingSetup;
