import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CallList, { UpcomingFilterType } from "@/components/CallList";
import { useGetCalls } from "@/hooks/useGetCalls";
import {
  Calendar,
  Sparkles,
  Search,
  X,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import LiveClockBadge from "@/components/LiveClockBadge";

const Upcoming = () => {
  const navigate = useNavigate();
  const { liveCalls, upcomingCalls } = useGetCalls();

  const [filter, setFilter] = useState<UpcomingFilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const totalUpcomingCount = (liveCalls?.length ?? 0) + (upcomingCalls?.length ?? 0);

  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden transition-colors duration-300 dark:bg-[#1F1711] bg-[#DDD3C4] flex flex-col gap-8 pb-16">
      {/* Subtle Dot-Grid Texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-20"
        style={{
          backgroundImage: "radial-gradient(rgba(31, 23, 17, 0.22) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <div className="relative z-10 flex flex-col gap-8 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {/* Hero Studio Banner */}
        <section className="relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10 border-2 transition-all duration-300 dark:bg-[#261C15] bg-[#EFE6D2] dark:border-[#3A2B22] border-[#C8B9A3] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B]" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col gap-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-md text-xs font-mono font-bold uppercase tracking-widest border border-[#E0672B]/40 bg-[#E0672B]/10 text-[#E0672B] w-fit">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E0672B] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E0672B]" />
                </span>
                <span>Transmission Queue • Classroom Schedule</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711] leading-[1.15]"
                style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
              >
                UPCOMING <span className="text-[#E0672B]">CLASSROOMS</span>
              </h1>

              <p className="text-sm sm:text-base dark:text-[#B9A791] text-[#5C4938] font-normal leading-relaxed">
                Your synchronized schedule of live lecture stages, collaborative whiteboarding sessions, and peer code reviews.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0 w-full sm:w-auto">
              <LiveClockBadge dateMode="condensed" />

              <div className="flex items-center gap-2 flex-wrap">
                {liveCalls.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#B83227]/15 border border-[#B83227]/40 text-[#B83227] dark:text-[#FF8A7A]">
                    <span className="h-2 w-2 rounded-full bg-[#B83227] animate-pulse" />
                    <span>{liveCalls.length} LIVE NOW</span>
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold dark:bg-[#1F1711] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711]">
                  <Calendar className="w-3.5 h-3.5 text-[#E0672B]" />
                  <span>{upcomingCalls.length} Scheduled</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Search & Filter Command Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 p-1.5 rounded-xl dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFilter("all")}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer",
                filter === "all"
                  ? "bg-[#E0672B] text-[#EFE6D2] shadow-[2px_2px_0px_#1F1711]"
                  : "dark:text-[#B9A791] text-[#5C4938] hover:text-[#1F1711] dark:hover:text-[#EFE6D2]"
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>All ({totalUpcomingCount})</span>
            </button>

            <button
              onClick={() => setFilter("live")}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer",
                filter === "live"
                  ? "bg-[#B83227] text-[#EFE6D2] shadow-[2px_2px_0px_#1F1711]"
                  : "dark:text-[#B9A791] text-[#5C4938] hover:text-[#B83227]"
              )}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>Live Now ({liveCalls.length})</span>
            </button>

            <button
              onClick={() => setFilter("scheduled")}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer",
                filter === "scheduled"
                  ? "bg-[#245C52] text-[#EFE6D2] shadow-[2px_2px_0px_#1F1711]"
                  : "dark:text-[#B9A791] text-[#5C4938] hover:text-[#245C52] dark:hover:text-[#6EC6B7]"
              )}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Scheduled ({upcomingCalls.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-64 sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 dark:text-[#8E7A66] text-[#6B5744] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title or code..."
                className="w-full pl-9 pr-8 py-2.5 rounded-xl text-xs font-mono dark:bg-[#261C15] bg-[#EFE6D2] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] placeholder:text-[#8E7A66] focus:outline-none focus:border-[#E0672B] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded dark:text-[#B9A791] text-[#5C4938] hover:text-[#E0672B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-mono font-bold text-xs text-[#EFE6D2] bg-[#E0672B] hover:bg-[#c8561f] border-2 border-[#1F1711] shadow-[3px_3px_0px_#1F1711] active:translate-y-0.5 transition-all shrink-0 cursor-pointer"
              title="Schedule a new classroom session"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">New Session</span>
            </button>
          </div>
        </div>

        {/* Meetings Grid Feed */}
        <section className="relative w-full">
          <CallList
            type="upcoming"
            searchQuery={searchQuery}
            activeFilter={filter}
            onFilterChange={setFilter}
            hideFilterHeader={true}
            onResetSearch={() => setSearchQuery("")}
          />
        </section>
      </div>
    </div>
  );
};

export default Upcoming;
