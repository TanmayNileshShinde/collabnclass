import { useState } from "react";
import CallList from "@/components/CallList";
import { useGetCalls } from "@/hooks/useGetCalls";
import { History, Users, Search, X, Calendar } from "lucide-react";
import LiveClockBadge from "@/components/LiveClockBadge";

const Previous = () => {
  const { endedCalls } = useGetCalls();
  const [searchQuery, setSearchQuery] = useState("");

  const totalEndedCount = endedCalls?.length ?? 0;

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
                <History className="w-3.5 h-3.5" />
                <span>Archive & Attendance Log</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711] leading-[1.15]"
                style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
              >
                PREVIOUS <span className="text-[#E0672B]">CLASSROOMS</span>
              </h1>

              <p className="text-sm sm:text-base dark:text-[#B9A791] text-[#5C4938] font-normal leading-relaxed">
                Review completed lecture sessions, check attendee participation logs, and access historical meeting details.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0 w-full sm:w-auto">
              <LiveClockBadge dateMode="condensed" />

              <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] shrink-0">
                <div className="p-2 rounded-lg bg-[#E0672B]/15 text-[#E0672B]">
                  <Users className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-base sm:text-lg font-bold font-mono tracking-wider dark:text-[#EFE6D2] text-[#1F1711]">
                    {totalEndedCount}
                  </span>
                  <span className="text-[11px] font-mono dark:text-[#B9A791] text-[#5C4938]">
                    Completed Sessions
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 p-1.5 rounded-xl dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3]">
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold bg-[#E0672B] text-[#EFE6D2]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Concluded Sessions ({totalEndedCount})</span>
            </div>
          </div>

          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-[#E0672B]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search past sessions by title, code, or ID..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl text-xs sm:text-sm font-mono transition-all outline-none dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] placeholder:text-[#8E7A66] focus:border-[#E0672B]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center dark:text-[#B9A791] text-[#5C4938] hover:text-[#E0672B] transition-colors cursor-pointer"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <section className="relative w-full">
          <CallList
            type="ended"
            searchQuery={searchQuery}
            onResetSearch={() => setSearchQuery("")}
          />
        </section>
      </div>
    </div>
  );
};

export default Previous;
