import { Call, CallRecording } from "@stream-io/video-react-sdk";
import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";

import Loader from "./Loader";
import { useGetCalls } from "@/hooks/useGetCalls";
import MeetingCard from "./MeetingCard";
import { useToast } from './ui/use-toast';
import { getBackendUrl } from '../lib/api';
import AttendanceModal from "./AttendanceModal";
import { Radio, Calendar, Sparkles, CalendarX, Plus, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export type UpcomingFilterType = "all" | "live" | "scheduled";

interface CallListProps {
  type: "ended" | "upcoming" | "recordings";
  searchQuery?: string;
  activeFilter?: UpcomingFilterType;
  onFilterChange?: (filter: UpcomingFilterType) => void;
  hideFilterHeader?: boolean;
  onResetSearch?: () => void;
  onRecordingsCountChange?: (count: number) => void;
}

interface RecordingEntry {
  recording: CallRecording;
  callType: string;
  callId: string;
}

const CallList = ({
  type,
  searchQuery = "",
  activeFilter,
  onFilterChange,
  hideFilterHeader = false,
  onResetSearch,
  onRecordingsCountChange,
}: CallListProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getToken } = useAuth();
  const { liveCalls, upcomingCalls, endedCalls, callRecordings, isLoading } =
    useGetCalls();

  const [recordingEntries, setRecordingEntries] = useState<RecordingEntry[]>([]);
  const [isRecordingsLoading, setIsRecordingsLoading] = useState(type === "recordings");
  const hasLoadedRecordingsRef = useRef(false);
  const [internalFilter, setInternalFilter] = useState<UpcomingFilterType>("all");
  const [attendanceModal, setAttendanceModal] = useState<{
    isOpen: boolean;
    meetingId: string;
    meetingTitle: string;
  }>({
    isOpen: false,
    meetingId: "",
    meetingTitle: "",
  });

  const currentFilter = activeFilter ?? internalFilter;
  const setFilter = onFilterChange ?? setInternalFilter;

  const handleViewAttendance = (meetingId: string, meetingTitle: string) => {
    setAttendanceModal({
      isOpen: true,
      meetingId,
      meetingTitle,
    });
  };

  const rawCalls = useMemo(() => {
    switch (type) {
      case "ended":
        return endedCalls;
      case "recordings":
        return recordingEntries.map((e) => e.recording);
      case "upcoming": {
        if (currentFilter === "live") return liveCalls;
        if (currentFilter === "scheduled") return upcomingCalls;
        return [...liveCalls, ...upcomingCalls];
      }
      default:
        return [];
    }
  }, [type, endedCalls, recordingEntries, currentFilter, liveCalls, upcomingCalls]);

  const calls = useMemo(() => {
    if (!searchQuery.trim()) return rawCalls;
    const q = searchQuery.toLowerCase().trim();
    return rawCalls.filter((meeting: Call | CallRecording) => {
      const isCall = !("filename" in meeting);
      if (isCall) {
        const c = meeting as Call;
        const title = c.state?.custom?.heading || c.state?.custom?.description || "";
        const id = c.id || "";
        const code = c.state?.custom?.meetingCode || "";
        return (
          title.toLowerCase().includes(q) ||
          id.toLowerCase().includes(q) ||
          code.toLowerCase().includes(q)
        );
      } else {
        const r = meeting as CallRecording;
        const filename = (r.filename || "").toLowerCase();
        let dateStr = "";
        if (r.start_time) {
          const parsed = new Date(r.start_time);
          if (!isNaN(parsed.getTime())) {
            dateStr = parsed
              .toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
              .toLowerCase();
          }
        }
        return filename.includes(q) || dateStr.includes(q) || (r.url || "").toLowerCase().includes(q);
      }
    });
  }, [rawCalls, searchQuery]);

  const handleDeleteRecording = async (recording: CallRecording) => {
    try {
      const confirmed = window.confirm(
        "Are you sure you want to delete this recording? This action cannot be undone."
      );
      if (!confirmed) return;

      const entry = recordingEntries.find(
        (e) =>
          (recording.url && e.recording.url === recording.url) ||
          (recording.filename && e.recording.filename === recording.filename) ||
          e.recording === recording
      );

      const recordingId = recording.filename || recording.url;
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication required");
      }

      const response = await fetch(
        `${getBackendUrl()}/api/stream/recordings/${encodeURIComponent(
          recordingId
        )}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            callType: entry?.callType || "default",
            callId: entry?.callId || "",
            sessionId:
              (recording as CallRecording & { session_id?: string }).session_id || "",
            filename: recording.filename || "",
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete recording");
      }

      setRecordingEntries((prev) => {
        const next = prev.filter((e) => {
          const r = e.recording;
          if (recording.url && r.url) return r.url !== recording.url;
          if (recording.filename && r.filename) return r.filename !== recording.filename;
          return r !== recording;
        });
        onRecordingsCountChange?.(next.length);
        return next;
      });

      toast({
        title: "Recording deleted",
        description: "The recording has been permanently removed.",
      });
    } catch (error) {
      console.error("Error deleting recording:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to delete recording. Please try again.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchRecordings = async () => {
      if (isLoading) return;
      if (!hasLoadedRecordingsRef.current) {
        setIsRecordingsLoading(true);
      }
      try {
        const callsToQuery = callRecordings ?? [];
        const settledCalls = await Promise.allSettled(
          callsToQuery.map(async (meeting) => ({
            meeting,
            res: await meeting.queryRecordings(),
          }))
        );

        const entries: RecordingEntry[] = [];
        for (const res of settledCalls) {
          if (res.status === "fulfilled" && Array.isArray(res.value.res?.recordings)) {
            for (const rec of res.value.res.recordings) {
              entries.push({
                recording: rec,
                callType: res.value.meeting.type || "default",
                callId: res.value.meeting.id,
              });
            }
          }
        }

        if (isMounted) {
          hasLoadedRecordingsRef.current = true;
          setRecordingEntries(entries);
          onRecordingsCountChange?.(entries.length);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to query recordings:", err);
        }
      } finally {
        if (isMounted) {
          setIsRecordingsLoading(false);
        }
      }
    };

    if (type === "recordings") {
      fetchRecordings();
    }

    return () => {
      isMounted = false;
    };
  }, [type, callRecordings, isLoading, onRecordingsCountChange]);

  if (isLoading || (type === "recordings" && isRecordingsLoading)) return <Loader />;

  const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
  const totalUpcomingCount = (liveCalls?.length ?? 0) + (upcomingCalls?.length ?? 0);

  return (
    <div className="flex flex-col gap-6 w-full">
      {!hideFilterHeader && type === "upcoming" && totalUpcomingCount > 0 && (
        <div className="flex items-center gap-2 p-1.5 rounded-xl dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] max-w-fit">
          <button
            onClick={() => setFilter("all")}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer",
              currentFilter === "all"
                ? "bg-[#E0672B] text-[#EFE6D2]"
                : "dark:text-[#B9A791] text-[#5C4938] hover:text-[#1F1711] dark:hover:text-[#EFE6D2]"
            )}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>All ({totalUpcomingCount})</span>
          </button>

          <button
            onClick={() => setFilter("live")}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer",
              currentFilter === "live"
                ? "bg-[#B83227] text-[#EFE6D2]"
                : "dark:text-[#B9A791] text-[#5C4938] hover:text-[#B83227]"
            )}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            <span>Live Now ({liveCalls.length})</span>
          </button>

          <button
            onClick={() => setFilter("scheduled")}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer",
              currentFilter === "scheduled"
                ? "bg-[#245C52] text-[#EFE6D2]"
                : "dark:text-[#B9A791] text-[#5C4938] hover:text-[#245C52]"
            )}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Scheduled ({upcomingCalls.length})</span>
          </button>
        </div>
      )}

      <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {calls && calls.length > 0 ? (
          calls.map((meeting: Call | CallRecording) => {
            const isCall = !("filename" in meeting);
            const isLive =
              isCall &&
              liveCalls.some((c) => c.id === (meeting as Call).id);

            return (
              <MeetingCard
                key={
                  (meeting as Call).id ||
                  (meeting as CallRecording).filename ||
                  (meeting as CallRecording).url
                }
                icon={
                  type === "ended"
                    ? "/icons/previous.svg"
                    : isLive
                    ? "/icons/upcoming.svg"
                    : type === "upcoming"
                    ? "/icons/upcoming.svg"
                    : "/icons/recordings.svg"
                }
                isLive={isLive}
                title={
                  (meeting as Call).state?.custom?.heading ||
                  (meeting as Call).state?.custom?.description ||
                  (meeting as CallRecording).filename?.substring(0, 24) ||
                  "Class Meeting"
                }
                date={
                  !isCall
                    ? (meeting as CallRecording).start_time
                      ? (() => {
                          const d = new Date((meeting as CallRecording).start_time);
                          return !isNaN(d.getTime())
                            ? d.toLocaleString([], {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : "Date not set";
                        })()
                      : "Date not set"
                    : (meeting as Call).state?.startsAt
                    ? (() => {
                        const d = new Date((meeting as Call).state.startsAt!);
                        return !isNaN(d.getTime())
                          ? d.toLocaleString([], {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Date not set";
                      })()
                    : "Date not set"
                }
                isPreviousMeeting={type === "ended"}
                link={
                  type === "recordings"
                    ? (meeting as CallRecording).url
                    : `${baseUrl}/meeting/${(meeting as Call).id}`
                }
                buttonIcon1={type === "recordings" ? "/icons/play.svg" : undefined}
                buttonText={
                  type === "recordings"
                    ? "Play"
                    : isLive
                    ? "Join Live Class"
                    : "Start Class"
                }
                handleClick={
                  type === "recordings"
                    ? () => window.open((meeting as CallRecording).url, "_blank")
                    : () => navigate(`/meeting/${(meeting as Call).id}`)
                }
                showDeleteButton={type === "recordings"}
                showAttendees={type !== "recordings"}
                meetingId={(meeting as Call)?.id}
                meetingCode={(meeting as Call)?.state?.custom?.meetingCode}
                onViewAttendance={type === "ended" ? handleViewAttendance : undefined}
                onDelete={() =>
                  type === "recordings"
                    ? handleDeleteRecording(meeting as CallRecording)
                    : undefined
                }
              />
            );
          })
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center p-10 sm:p-14 rounded-2xl dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] text-center shadow-[4px_4px_0px_#1F1711] dark:shadow-[4px_4px_0px_#0E0A07]">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center bg-[#E0672B]/15 border-2 border-[#E0672B]/40 text-[#E0672B] mb-4">
              {searchQuery ? (
                <CalendarX className="w-8 h-8" />
              ) : currentFilter === "live" ? (
                <Radio className="w-8 h-8 text-[#B83227] animate-pulse" />
              ) : (
                <Calendar className="w-8 h-8" />
              )}
            </div>

            <h3
              className="text-xl font-bold dark:text-[#EFE6D2] text-[#1F1711] mb-1.5"
              style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
            >
              {searchQuery
                ? "No Classrooms Found"
                : currentFilter === "live"
                ? "No Live Classrooms Active Right Now"
                : type === "upcoming"
                ? "No Upcoming Classrooms Scheduled"
                : type === "recordings"
                ? "No Session Recordings Available"
                : "No Previous Calls"}
            </h3>

            <p className="text-sm dark:text-[#B9A791] text-[#5C4938] max-w-md mb-6 leading-relaxed">
              {searchQuery
                ? `No sessions match "${searchQuery}". Check the meeting title, code, or reset your search.`
                : currentFilter === "live"
                ? "There are currently no active peer video streams. Scheduled sessions will automatically show the live badge when launched."
                : type === "upcoming"
                ? "You're all caught up! Create an instant classroom session or schedule an upcoming lecture from the command dashboard."
                : type === "recordings"
                ? "Recorded lecture sessions and video replays will appear here once saved from a meeting."
                : "Completed meeting sessions and attendance histories will appear here."}
            </p>

            <div className="flex items-center gap-3 flex-wrap justify-center">
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono font-bold text-xs text-[#EFE6D2] bg-[#E0672B] hover:bg-[#c8561f] border-2 border-[#1F1711] shadow-[2px_2px_0px_#1F1711] active:translate-y-0.5 transition-all cursor-pointer"
              >
                <Plus size={15} />
                <span>Go to Dashboard & Schedule</span>
              </button>

              {searchQuery && (
                <button
                  onClick={() => (onResetSearch ? onResetSearch() : navigate(0))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono font-semibold dark:bg-[#1F1711] bg-[#DDD3C4] hover:border-[#E0672B] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] transition-all cursor-pointer"
                >
                  <RefreshCw size={13} />
                  <span>Reset Search</span>
                </button>
              )}
            </div>
          </div>
        )}

        {type === "ended" && (
          <AttendanceModal
            isOpen={attendanceModal.isOpen}
            onClose={() => setAttendanceModal((prev) => ({ ...prev, isOpen: false }))}
            meetingId={attendanceModal.meetingId}
            meetingTitle={attendanceModal.meetingTitle}
          />
        )}
      </div>
    </div>
  );
};

export default CallList;
