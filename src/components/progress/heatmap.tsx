import { useState } from "react";
import { cn } from "@/lib/utils";

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const CELL = 12;
const GAP = 3;

function monthLabel(weekIndex: number, weeks: number) {
  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - (weeks - 1 - weekIndex) * 7);
  return start.toLocaleString("en-US", { month: "short" });
}

const intensityClass = [
  "bg-border/50",
  "bg-primary/20",
  "bg-primary/40",
  "bg-primary/65",
  "bg-primary",
];

export function ContributionHeatmap({ data }: { data: number[][] }) {
  const [hovered, setHovered] = useState<{ w: number; d: number } | null>(null);
  const weeks = data.length;

  let lastMonth = "";

  return (
    <div className="scroll-region overflow-x-auto">
      <div className="inline-flex min-w-full gap-3">
        <div className="flex shrink-0 flex-col gap-[3px] pt-[18px]" style={{ gap: GAP }}>
          {DAY_LABELS.map((d, i) => (
            <span key={i} className="type-cli text-muted-foreground" style={{ height: CELL, lineHeight: `${CELL}px` }}>
              {d}
            </span>
          ))}
        </div>
        <div>
          <div className="flex" style={{ gap: GAP }}>
            {data.map((_, w) => {
              const m = monthLabel(w, weeks);
              const show = m !== lastMonth;
              if (show) lastMonth = m;
              return (
                <span
                  key={w}
                  className="type-cli text-muted-foreground"
                  style={{ width: CELL }}
                >
                  {show ? m : ""}
                </span>
              );
            })}
          </div>
          <div className="mt-1 flex" style={{ gap: GAP }}>
            {data.map((week, w) => (
              <div key={w} className="flex flex-col" style={{ gap: GAP }}>
                {week.map((level, d) => (
                  <div
                    key={d}
                    role="gridcell"
                    tabIndex={0}
                    aria-label={`Week ${w + 1}, day ${d + 1}, intensity ${level}`}
                    title={`Week ${w + 1} · day ${d + 1} · level ${level}/4`}
                    onMouseEnter={() => setHovered({ w, d })}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered({ w, d })}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      "rounded-[2px] outline-none transition-transform duration-150",
                      intensityClass[level] ?? intensityClass[0],
                      hovered?.w === w && hovered?.d === d && "ring-1 ring-border-strong",
                    )}
                    style={{ width: CELL, height: CELL }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="type-caption">Less</span>
        {intensityClass.map((c, i) => (
          <span key={i} className={cn("rounded-[2px]", c)} style={{ width: CELL, height: CELL }} />
        ))}
        <span className="type-caption">More</span>
      </div>
    </div>
  );
}
