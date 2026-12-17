import React from "react";
import { MessageSquare, Users, Bot, Github, X, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCallStateHooks } from "@stream-io/video-react-sdk";

export type SideDockTab = "chat" | "participants" | "ai" | "github";

interface MeetingSideDockProps {
  isOpen: boolean;
  activeTab: SideDockTab;
  onTabChange: (tab: SideDockTab) => void;
  onClose: () => void;
  participantCount?: number;
  unreadCount?: number;
  children: React.ReactNode;
}

const MeetingSideDock = ({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  participantCount,
  unreadCount,
  children,
}: MeetingSideDockProps) => {
  const { useDominantSpeaker, useParticipants } = useCallStateHooks();
  const dominantSpeaker = useDominantSpeaker();
  const participants = useParticipants();

  const speakingParticipant =
    (dominantSpeaker?.isSpeaking ? dominantSpeaker : null) ||
    participants.find((p) => p.isSpeaking);

  const tabs: { id: SideDockTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "chat",
      label: "Chat",
      icon: <MessageSquare className="h-4 w-4" />,
      badge: unreadCount,
    },
    {
      id: "participants",
      label: "People",
      icon: <Users className="h-4 w-4" />,
      badge: participantCount,
    },
    {
      id: "ai",
      label: "AI Tutor",
      icon: <Bot className="h-4 w-4" />,
    },
    {
      id: "github",
      label: "Code",
      icon: <Github className="h-4 w-4" />,
    },
  ];

  return (
    <aside
      className={cn(
        "fixed right-0 top-0 bottom-0 z-40 w-full sm:w-[420px] flex flex-col transition-transform duration-300 ease-in-out",
        "bg-[#1F1711] border-l-2 border-[#3A2B22] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] text-[#EFE6D2]",
        isOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
      )}
      aria-label="Meeting tools side dock"
    >
      <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B] pointer-events-none" />

      {/* Dock Header with Tabs */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b-2 border-[#3A2B22] bg-[#261C15] gap-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 shrink-0">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all duration-200 cursor-pointer",
                  isActive
                    ? "text-[#EFE6D2] bg-[#E0672B] border border-[#E0672B]"
                    : "text-[#B9A791] hover:text-[#EFE6D2] hover:bg-[#3A2B22]/60 border border-transparent"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <span
                    className={cn(
                      "flex h-4 min-w-4 items-center justify-center rounded-md px-1 text-[10px] font-bold leading-none",
                      isActive
                        ? "bg-[#EFE6D2] text-[#1F1711]"
                        : "bg-[#E0672B]/20 text-[#E0672B] border border-[#E0672B]/40"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 min-w-0 shrink">
          {speakingParticipant && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E0672B]/15 border border-[#E0672B]/40 text-[#E0672B] text-xs"
              title={`${speakingParticipant.name || "Participant"} is currently speaking`}
            >
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate max-w-[80px] sm:max-w-[110px] text-[11px] font-mono font-semibold text-[#EFE6D2]">
                {speakingParticipant.name || "Speaking..."}
              </span>
              <span className="flex h-1.5 w-1.5 rounded-full bg-[#E0672B] animate-pulse" />
            </div>
          )}

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#B9A791] hover:text-[#EFE6D2] hover:bg-[#3A2B22] transition-colors shrink-0 cursor-pointer"
            title="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Dock Body */}
      <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
        {children}
      </div>
    </aside>
  );
};

export default MeetingSideDock;
