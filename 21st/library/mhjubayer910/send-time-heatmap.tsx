// Send-Time Heatmap from the Loopo dashboard system by Ingot UI (https://ingotui.com/systems/loopo). MIT.
"use client";
import * as React from "react";

export interface SendTimeHeatmapProps {
  /** One row per day (Mon to Sun), one value per two-hour slot from 6 AM to 10 PM. */
  data?: number[][];
  days?: string[];
  /** Start hour of each slot, 24h clock. The last slot ends two hours after the last start. */
  slots?: number[];
  /** Unit shown in the tooltip, e.g. "open rate". */
  metric?: string;
  className?: string;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = [6, 8, 10, 12, 14, 16, 18, 20];

// Email open rate (%) by day and send time.
const DEFAULT: number[][] = [
  [18.2, 41.6, 36.8, 29.4, 27.9, 31.2, 26.5, 21.4],
  [20.1, 44.9, 47.3, 33.0, 30.6, 34.8, 28.2, 22.7],
  [19.4, 39.8, 42.1, 35.6, 29.1, 37.9, 30.4, 23.9],
  [21.7, 43.2, 45.6, 31.8, 28.4, 36.1, 33.7, 25.0],
  [17.6, 35.4, 33.9, 27.2, 24.8, 26.3, 22.1, 19.8],
  [12.3, 16.8, 24.5, 28.9, 26.1, 22.4, 25.7, 27.3],
  [11.8, 15.2, 21.9, 26.4, 29.8, 30.5, 34.2, 31.6],
];

function hourLabel(h: number) {
  const hh = h % 24;
  const suffix = hh < 12 ? "AM" : "PM";
  const n = hh % 12 === 0 ? 12 : hh % 12;
  return n + " " + suffix;
}

/** Day by time-of-day grid. Cell strength follows the value; the best slot is ringed. Hover any cell for its exact value. */
export function SendTimeHeatmap({
  data = DEFAULT,
  days = DAYS,
  slots = SLOTS,
  metric = "open rate",
  className = "",
}: SendTimeHeatmapProps) {
  const [hover, setHover] = React.useState<{ d: number; s: number } | null>(null);
  const flat = data.flat();
  const min = Math.min(...flat);
  const max = Math.max(...flat);
  const best = React.useMemo(() => {
    let b = { d: 0, s: 0 };
    data.forEach((row, d) => row.forEach((v, s) => { if (v > data[b.d][b.s]) b = { d, s }; }));
    return b;
  }, [data]);
  const strength = (v: number) => 0.12 + ((v - min) / (max - min || 1)) * 0.83;
  const cols = "2.5rem repeat(" + slots.length + ", minmax(0, 1fr))";
  const shown = hover ?? best;
  const range = (s: number) => hourLabel(slots[s]) + " to " + hourLabel(slots[s] + 2);

  return (
    <div className={"w-full " + className}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px]">
        <p className="text-muted-foreground">
          {hover ? "" : "Best slot "}
          <span className="font-medium text-foreground">
            {days[shown.d]}, {range(shown.s)}
          </span>
        </p>
        <p className="tabular-nums text-muted-foreground">
          <span className="font-medium text-foreground">{data[shown.d][shown.s].toFixed(1)}%</span> {metric}
        </p>
      </div>

      <div className="grid gap-1 sm:gap-1.5" style={{ gridTemplateColumns: cols }} onMouseLeave={() => setHover(null)}>
        {data.map((row, d) => (
          <React.Fragment key={days[d]}>
            <span className="self-center text-xs font-medium text-muted-foreground">{days[d]}</span>
            {row.map((v, s) => {
              const isBest = d === best.d && s === best.s;
              const isHover = hover?.d === d && hover?.s === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-label={days[d] + " " + range(s) + ": " + v.toFixed(1) + "% " + metric}
                  onMouseEnter={() => setHover({ d, s })}
                  onFocus={() => setHover({ d, s })}
                  onBlur={() => setHover(null)}
                  className={
                    "relative h-7 overflow-hidden rounded-md bg-muted outline-none transition-transform duration-150 sm:h-8 " +
                    (isHover ? "scale-[1.06] " : "") +
                    (isBest ? "ring-2 ring-primary ring-offset-2 ring-offset-card " : "") +
                    "focus-visible:ring-2 focus-visible:ring-ring"
                  }
                >
                  <span
                    className="absolute inset-0 rounded-md bg-primary transition-opacity duration-150"
                    style={{ opacity: isHover ? Math.min(1, strength(v) + 0.1) : strength(v) }}
                  />
                </button>
              );
            })}
          </React.Fragment>
        ))}
        <span />
        {slots.map((h, s) => (
          <span key={h} className={"relative text-[11px] text-muted-foreground tabular-nums " + (s % 2 ? "hidden sm:block" : "")}>
            {hourLabel(h)}
            {s === slots.length - 1 && <span className="absolute right-0 top-0 hidden lg:block">{hourLabel(h + 2)}</span>}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
        <span>Less</span>
        {[0.12, 0.33, 0.54, 0.75, 0.95].map((o) => (
          <span key={o} className="relative size-3 overflow-hidden rounded-[3px] bg-muted">
            <span className="absolute inset-0 bg-primary" style={{ opacity: o }} />
          </span>
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
