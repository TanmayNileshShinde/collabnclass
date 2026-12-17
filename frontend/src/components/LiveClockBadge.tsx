import React, { useState, useEffect, memo } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiveClockBadgeProps {
  className?: string;
  dateMode?: "full" | "condensed";
}

export const LiveClockBadge: React.FC<LiveClockBadgeProps> = memo(({
  className,
  dateMode = "full",
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const dateStr =
    dateMode === "condensed"
      ? new Intl.DateTimeFormat("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        }).format(now)
      : new Intl.DateTimeFormat("en-US", {
          dateStyle: "full",
        }).format(now);

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-xl dark:bg-[#1F1711] bg-[#DDD3C4] border-2 dark:border-[#3A2B22] border-[#C8B9A3] shrink-0",
        className
      )}
    >
      <div className="p-2 rounded-lg bg-[#E0672B]/15 text-[#E0672B]">
        <Clock className="w-5 h-5" aria-hidden="true" />
      </div>
      <div className="flex flex-col">
        <span className="text-base sm:text-lg font-bold font-mono tracking-wider dark:text-[#EFE6D2] text-[#1F1711]">
          {timeStr}
        </span>
        <span className="text-[11px] font-mono dark:text-[#B9A791] text-[#5C4938]">
          {dateStr}
        </span>
      </div>
    </div>
  );
});

LiveClockBadge.displayName = "LiveClockBadge";

export const HeroLiveClock: React.FC<{ className?: string }> = memo(({ className }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateStr = new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(now);

  return (
    <div className={cn("flex flex-col", className)}>
      <h1
        className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight select-none leading-none dark:text-[#EFE6D2] text-[#1F1711]"
        style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
      >
        {timeStr}
      </h1>
      <p className="text-xs sm:text-base font-mono font-semibold dark:text-[#B9A791] text-[#5C4938] mt-1 sm:mt-2 tracking-wide">
        {dateStr}
      </p>
    </div>
  );
});

HeroLiveClock.displayName = "HeroLiveClock";

export default LiveClockBadge;
