import { useState } from "react";
import { useNavigate } from "react-router-dom";

import HomeCard from "./HomeCard";
import MeetingModal from "./MeetingModal";
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useUser } from "@clerk/clerk-react";
import Loader from "./Loader";
import { Textarea } from "./ui/textarea";
import ReactDatePicker from "react-datepicker";
import { useToast } from "./ui/use-toast";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { generateMeetingCode } from "@/lib/meetingUtils";
import { copyToClipboard } from "@/lib/clipboard";
import "react-datepicker/dist/react-datepicker.css";

const createInitialValues = () => ({
  dateTime: new Date(),
  description: "",
  heading: "",
  subheading: "",
  link: "",
  meetingCode: "",
});

const studioInput =
  "dark:border-2 dark:border-[#3A2B22] border-2 border-[#C8B9A3] dark:bg-[#1F1711] bg-[#DDD3C4] dark:text-[#EFE6D2] text-[#1F1711] placeholder:text-[#8E7A66] focus-visible:ring-2 focus-visible:ring-[#E0672B]/40 focus-visible:border-[#E0672B] transition-all duration-200 rounded-lg font-mono text-sm";

const studioLabel =
  "text-xs font-mono font-bold uppercase tracking-wider dark:text-[#B9A791] text-[#5C4938]";

interface MeetingTypeListProps {
  onJoinClick?: () => void;
  onScheduleClick?: () => void;
}

const MeetingTypeList: React.FC<MeetingTypeListProps> = () => {
  const navigate = useNavigate();
  const [meetingState, setMeetingState] = useState<
    "isScheduleMeeting" | "isJoiningMeeting" | "isInstantMeeting" | undefined
  >(undefined);
  const [values, setValues] = useState(createInitialValues);
  const [callDetail, setCallDetail] = useState<Call>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const client = useStreamVideoClient();
  const { user } = useUser();
  const { toast } = useToast();

  const resetForm = () => {
    setValues(createInitialValues());
    setMeetingState(undefined);
  };

  const joinMeetingByCodeOrLink = async (rawInput: string) => {
    if (!client || isJoining) return;
    setIsJoining(true);
    try {
      const trimmed = rawInput.trim();
      if (!trimmed) {
        toast({ title: "Please enter a meeting code or link" });
        return;
      }

      const urlMatch = trimmed.match(/\/meeting\/([a-zA-Z0-9_-]+(?:\?[^\s#]*)?)/);
      if (urlMatch && urlMatch[1]) {
        navigate(`/meeting/${urlMatch[1]}`);
        toast({ title: "Joining classroom..." });
        return;
      }

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(trimmed)) {
        navigate(`/meeting/${trimmed}`);
        toast({ title: "Joining classroom..." });
        return;
      }

      const normalizedCode = trimmed.replace(/[^A-Z0-9]/gi, "").toUpperCase();
      if (normalizedCode.length !== 8) {
        toast({
          title: "Invalid meeting code or link",
          description: "Meeting code must be 8 characters, or paste a valid meeting URL.",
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
          description: "No active meeting found with this code",
          variant: "destructive",
        });
        return;
      }

      const call = calls[0];
      if (call.state.endedAt) {
        toast({
          title: "Meeting has ended",
          description: "This meeting has already concluded",
          variant: "destructive",
        });
        return;
      }

      navigate(`/meeting/${call.id}`);
      toast({ title: "Connecting to classroom..." });
    } catch (error) {
      console.error("Error joining meeting by code/link:", error);
      toast({
        title: "Failed to join meeting",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const createMeeting = async () => {
    if (!client || !user || isSubmitting) return;
    setIsSubmitting(true);
    const isInstantMeeting = meetingState === "isInstantMeeting";
    const isScheduledMeeting = meetingState === "isScheduleMeeting";
    try {
      if (isScheduledMeeting && (!values.dateTime || !values.dateTime.getTime)) {
        toast({ title: "Please select a date and time" });
        return;
      }
      const generateSafeId = () => {
        if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
          return crypto.randomUUID();
        }
        return `room-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      };
      const id = generateSafeId();
      const call = client.call("default", id);
      if (!call) throw new Error("Failed to create call object");
      const startsAt = isInstantMeeting ? new Date().toISOString() : values.dateTime.toISOString();
      const description = values.description || (isInstantMeeting ? "Instant Meeting" : "Scheduled Meeting");
      const heading = values.heading || (isInstantMeeting ? "Instant Meeting" : "Scheduled Meeting");
      const subheading = values.subheading || "";
      const meetingCode = generateMeetingCode();
      await call.getOrCreate({
        data: {
          starts_at: startsAt,
          custom: { description, heading, subheading, meetingCode },
        },
      });
      if (isInstantMeeting) {
        navigate(`/meeting/${call.id}`);
        toast({ title: "Instant Classroom Started" });
        return;
      }
      if (isScheduledMeeting) {
        setCallDetail(call);
        toast({ title: "Classroom Scheduled Successfully" });
      }
    } catch (error) {
      console.error("Error creating meeting:", error);
      toast({
        title: "Failed to create Meeting",
        description: error instanceof Error ? error.message : "Failed to create meeting",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!client || !user) return <Loader />;

  const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
  const meetingLink = `${baseUrl}/meeting/${callDetail?.id}`;
  const meetingCode = callDetail?.state.custom?.meetingCode || "";

  return (
    <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      <HomeCard
        img="/icons/add-meeting.svg"
        title="New Meeting"
        description="Launch an instant live classroom with HD video, screen sharing & AI"
        badge="Instant Live"
        accent="cyan"
        handleClick={() => setMeetingState("isInstantMeeting")}
      />
      <HomeCard
        img="/icons/join-meeting.svg"
        title="Join Meeting"
        description="Connect to an existing classroom via 8-digit code or meeting URL"
        badge="Quick Code"
        accent="blue"
        handleClick={() => setMeetingState("isJoiningMeeting")}
      />
      <HomeCard
        img="/icons/schedule.svg"
        title="Schedule Lecture"
        description="Plan lectures, configure agendas, and sync class calendars"
        badge="Calendar"
        accent="amber"
        handleClick={() => setMeetingState("isScheduleMeeting")}
      />
      <HomeCard
        img="/icons/recordings.svg"
        title="Class Archives"
        description="Access past recordings, attendance analytics, and lecture notes"
        badge="Vault"
        accent="purple"
        handleClick={() => navigate("/recordings")}
      />

      {!callDetail ? (
        <MeetingModal
          isOpen={meetingState === "isScheduleMeeting"}
          onClose={resetForm}
          title="Schedule Classroom Session"
          buttonText={isSubmitting ? "Scheduling..." : "Schedule Meeting"}
          isLoading={isSubmitting}
          handleClick={createMeeting}
        >
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Lecture Heading</label>
            <Input
              className={studioInput}
              placeholder="e.g. CS101: Distributed Systems & Consensus"
              value={values.heading}
              onChange={(e) => setValues({ ...values, heading: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Subheading / Module</label>
            <Input
              className={studioInput}
              placeholder="e.g. Week 4: Raft Consensus Algorithm"
              value={values.subheading}
              onChange={(e) => setValues({ ...values, subheading: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Lesson Agenda / Description</label>
            <Textarea
              className={studioInput}
              placeholder="Outline topics covered, prerequisites, or required readings..."
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </div>
          <div className="flex w-full flex-col gap-2">
            <label className={studioLabel}>Schedule Date & Time</label>
            <ReactDatePicker
              selected={values.dateTime}
              onChange={(date) => setValues({ ...values, dateTime: date! })}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              timeCaption="time"
              dateFormat="MMMM d, yyyy h:mm aa"
              className="w-full rounded-lg border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#1F1711] bg-[#DDD3C4] dark:text-[#EFE6D2] text-[#1F1711] p-3 font-mono text-sm focus:outline-none focus:border-[#E0672B] transition-all duration-200"
            />
          </div>
        </MeetingModal>
      ) : (
        <MeetingModal
          isOpen={meetingState === "isScheduleMeeting"}
          onClose={() => { setMeetingState(undefined); setCallDetail(undefined); }}
          title="Classroom Scheduled"
          handleClick={async () => {
            const ok = await copyToClipboard(meetingLink);
            toast({ title: ok ? "Class Link Copied!" : "Failed to copy link" });
          }}
          image={"/icons/checked.svg"}
          buttonIcon="/icons/copy.svg"
          className="text-center"
          buttonText="Copy Classroom Link"
        >
          <div className="flex flex-col gap-4">
            {meetingCode && (
              <div className="flex flex-col gap-2">
                <label className={studioLabel}>Classroom Code</label>
                <div className="flex items-center gap-3">
                  <div className="flex-1 px-4 py-4 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border-2 border-[#E0672B]">
                    <p className="text-2xl font-mono font-extrabold tracking-widest text-center uppercase text-[#E0672B]">
                      {meetingCode.length === 8
                        ? `${meetingCode.slice(0, 4)}-${meetingCode.slice(4)}`
                        : meetingCode}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={async (e) => {
                      e.stopPropagation();
                      const ok = await copyToClipboard(meetingCode);
                      toast({ title: ok ? "Classroom Code Copied" : "Failed to copy code" });
                    }}
                    className="border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#1F1711] bg-[#DDD3C4] hover:border-[#E0672B] text-[#E0672B] cursor-pointer"
                  >
                    <img src="/icons/copy.svg" alt="copy" width={16} height={16} className="brightness-0 dark:invert" />
                  </Button>
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <label className={studioLabel}>Direct Meeting URL</label>
              <div className="flex-1 px-4 py-3 rounded-lg dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3]">
                <p className="text-xs font-mono truncate dark:text-[#EFE6D2] text-[#1F1711]">
                  {meetingLink}
                </p>
              </div>
            </div>
          </div>
        </MeetingModal>
      )}

      <MeetingModal
        isOpen={meetingState === "isJoiningMeeting"}
        onClose={() => { setMeetingState(undefined); setValues(createInitialValues()); }}
        title="Join Classroom"
        className="text-center"
        buttonText={isJoining ? "Connecting..." : "Connect to Classroom"}
        isLoading={isJoining}
        handleClick={async () => {
          const code = values.meetingCode.trim();
          const link = values.link.trim();
          if (code) {
            await joinMeetingByCodeOrLink(code);
          } else if (link) {
            await joinMeetingByCodeOrLink(link);
          } else {
            toast({ title: "Please enter a meeting code or link" });
          }
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Enter 8-Digit Classroom Code</label>
            <Input
              placeholder="ABCD-1234"
              value={values.meetingCode}
              onChange={(e) => {
                const input = e.target.value.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 8);
                const formatted = input.length > 4 ? `${input.slice(0, 4)}-${input.slice(4)}` : input;
                setValues({ ...values, meetingCode: formatted });
              }}
              maxLength={9}
              className={`${studioInput} text-center text-2xl font-mono font-bold tracking-widest uppercase text-[#E0672B]`}
            />
          </div>
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t dark:border-[#3A2B22] border-[#C8B9A3]"></div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider dark:text-[#8E7A66] text-[#6B5744]">OR PASTE LINK</span>
            <div className="flex-1 border-t dark:border-[#3A2B22] border-[#C8B9A3]"></div>
          </div>
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Classroom Link or UUID</label>
            <Input
              placeholder="https://collabclass.app/meeting/uuid or UUID"
              value={values.link}
              onChange={(e) => setValues({ ...values, link: e.target.value })}
              className={studioInput}
            />
          </div>
        </div>
      </MeetingModal>

      <MeetingModal
        isOpen={meetingState === "isInstantMeeting"}
        onClose={resetForm}
        title="Launch Instant Classroom"
        className="text-center"
        buttonText={isSubmitting ? "Starting..." : "Start Session Now"}
        isLoading={isSubmitting}
        handleClick={createMeeting}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Classroom Heading</label>
            <Input
              className={studioInput}
              placeholder="e.g. Quick Office Hours / Discussion"
              value={values.heading}
              onChange={(e) => setValues({ ...values, heading: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Subject / Topic (Optional)</label>
            <Input
              className={studioInput}
              placeholder="e.g. React 18 Concurrency & Hooks review"
              value={values.subheading}
              onChange={(e) => setValues({ ...values, subheading: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className={studioLabel}>Session Notes</label>
            <Textarea
              className={studioInput}
              placeholder="Add key goals or announcements for participants..."
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </div>
        </div>
      </MeetingModal>
    </section>
  );
};

export default MeetingTypeList;
