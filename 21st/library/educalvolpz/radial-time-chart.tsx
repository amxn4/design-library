"use client";

import type { ComponentProps } from "react";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function formatNumber(value: number): string {
  return Number.isFinite(value) ? NUMBER_FORMAT.format(value) : "—";
}

const PALETTE = [
  "var(--ak-chart-1)",
  "var(--ak-chart-2)",
  "var(--ak-chart-3)",
  "var(--ak-chart-4)",
  "var(--ak-chart-5)",
];

type ChartDatum = Record<string, string | number>;

const RADIAL_TIME_VARIANTS = ["rings", "dots", "bands"] as const;
type RadialTimeVariant = (typeof RADIAL_TIME_VARIANTS)[number];

export interface RadialTimeCell {
  /** 0–23. */
  hour: number;
  /** 0 = Monday. */
  day: number;
  value: number;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Hours around the circle, weekdays as rings.
 *
 * Hour-of-day is genuinely cyclical: on a rectangular heatmap 23:00 and 00:00
 * sit at opposite ends, so a burst that straddles midnight reads as two
 * unrelated bursts. Here they are neighbours.
 */
function RadialTimeChartInner({
  data,
  size = 260,
  variant = "rings",
  className,
}: {
  data: RadialTimeCell[];
  size?: number;
  /**
   * `rings` fills each hour cell by opacity. `dots` moves the value into the
   * dot's radius, which survives being printed or read at a glance. `bands`
   * drops the per-cell gaps so each weekday reads as one continuous ring.
   */
  variant?: RadialTimeVariant;
  className?: string;
}) {
  if (!data.length) return <p className="ak-muted">No cyclical data.</p>;

  const max = Math.max(...data.map((cell) => cell.value), 1);
  const centre = size / 2;
  const inner = size * 0.16;
  const ringWidth = (size * 0.42 - inner) / DAYS.length;
  const total = data.reduce((sum, cell) => sum + cell.value, 0);
  const peak = data.reduce((best, cell) => (cell.value > best.value ? cell : best), data[0]);

  // A hair short of a full slot so the segments read as cells, not as a ring
  // that happens to change colour — except in `bands`, which wants the ring.
  const slot = variant === "bands" ? 1 : 0.92;

  const arc = (cell: RadialTimeCell) => {
    const r0 = inner + cell.day * ringWidth;
    const r1 = r0 + ringWidth - (variant === "bands" ? 0 : 1);
    const a0 = (cell.hour / 24) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((cell.hour + slot) / 24) * Math.PI * 2 - Math.PI / 2;
    const p = (radius: number, angle: number) =>
      `${(centre + Math.cos(angle) * radius).toFixed(2)} ${(centre + Math.sin(angle) * radius).toFixed(2)}`;
    return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
  };

  return (
    <div className={className}>
      <svg
        className="ak-radial-time"
        viewBox={`0 0 ${size} ${size}`}
        style={{ height: size }}
        role="img"
        aria-label={`Activity by hour and weekday, ${formatNumber(total)} total, peak ${DAYS[peak.day]} at ${peak.hour}:00`}
      >
        {data.map((cell) => {
          const title = `${DAYS[cell.day]} ${String(cell.hour).padStart(2, "0")}:00 — ${formatNumber(cell.value)}`;
          if (variant === "dots") {
            // Centre of the cell, radius carrying the value.
            const angle = ((cell.hour + 0.5) / 24) * Math.PI * 2 - Math.PI / 2;
            const radius = inner + (cell.day + 0.5) * ringWidth;
            const r = Math.max(0.6, (ringWidth / 2 - 1.2) * Math.sqrt(cell.value / max));
            return (
              <circle
                key={`${cell.day}-${cell.hour}`}
                cx={centre + Math.cos(angle) * radius}
                cy={centre + Math.sin(angle) * radius}
                r={r}
                fill="var(--ak-chart-1, var(--chart-1))"
                fillOpacity={0.85}
              >
                <title>{title}</title>
              </circle>
            );
          }
          return (
            <path
              key={`${cell.day}-${cell.hour}`}
              d={arc(cell)}
              fill="var(--ak-chart-1, var(--chart-1))"
              fillOpacity={0.08 + (cell.value / max) * 0.82}
            >
              <title>{title}</title>
            </path>
          );
        })}
        {[0, 6, 12, 18].map((hour) => {
          const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
          const r = size * 0.46;
          return (
            <text
              key={hour}
              className="ak-radial-hour"
              x={centre + Math.cos(angle) * r}
              y={centre + Math.sin(angle) * r}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {String(hour).padStart(2, "0")}
            </text>
          );
        })}
      </svg>
      <p className="ak-radial-peak">
        Busiest: {DAYS[peak.day]} at {String(peak.hour).padStart(2, "0")}:00
      </p>
    </div>
  );
}

export { RADIAL_TIME_VARIANTS };
export type { RadialTimeVariant };

const STYLES = ".ak-root {\n  --ak-bg: var(--background, #0b0f14);\n  --ak-surface: var(--card, #141b24);\n  --ak-surface-2: var(--muted, #1b2430);\n  --ak-border: var(--border, rgba(255, 255, 255, 0.08));\n  --ak-text: var(--foreground, #eef3f8);\n  --ak-muted: var(--muted-foreground, #8b9bb0);\n  --ak-accent: var(--primary, #6ea8ff);\n  --ak-chart-1: var(--chart-1, var(--ak-accent));\n  --ak-chart-2: var(--chart-2, #7ee0c6);\n  --ak-chart-3: var(--chart-3, #f5c16c);\n  --ak-chart-4: var(--chart-4, #b4a7ff);\n  --ak-chart-5: var(--chart-5, #f07178);\n  --ak-up: #3dd68c;\n  --ak-down: #ff6b7a;\n  \n  --ak-notice: #f0b866;\n  --ak-radius: var(--radius, 18px);\n  --ak-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);\n  --ak-font: var(--font-sans, ui-sans-serif, system-ui, sans-serif);\n  --ak-heading-font: var(--font-heading, var(--ak-font));\n  color: var(--ak-text);\n  font-family: var(--ak-font);\n}\n.ak-root[data-ak-theme=\"light\"] {\n  --ak-bg: var(--background, #f5f7fb);\n  --ak-surface: var(--card, #ffffff);\n  --ak-surface-2: var(--muted, #eef2f7);\n  --ak-border: var(--border, rgba(15, 23, 42, 0.1));\n  --ak-text: var(--foreground, #0f172a);\n  --ak-muted: var(--muted-foreground, #64748b);\n  --ak-accent: var(--primary, #2563eb);\n  --ak-chart-1: var(--chart-1, #2563eb);\n  --ak-chart-2: var(--chart-2, #0f9f6e);\n  --ak-chart-3: var(--chart-3, #f59e0b);\n  --ak-chart-4: var(--chart-4, #7c3aed);\n  --ak-chart-5: var(--chart-5, #ef4444);\n  --ak-up: #16a34a;\n  --ak-down: #ef4444;\n  --ak-notice: #8a4d0a;\n  --ak-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);\n}\n.ak-muted {\n  color: var(--ak-muted);\n  margin: 0;\n  font-size: 13px;\n}\n.ak-radial-time {\n  display: block;\n  margin-inline: auto;\n}\n.ak-radial-hour {\n  fill: var(--ak-muted);\n  font-size: 10px;\n  font-variant-numeric: tabular-nums;\n}\n.ak-radial-peak {\n  margin: 6px 0 0;\n  text-align: center;\n  font-size: 12px;\n  color: var(--ak-muted);\n}";

export default function RadialTimeChart(props: ComponentProps<typeof RadialTimeChartInner>) {
  return (
    <div className="ak-root">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <RadialTimeChartInner {...props} />
    </div>
  );
}
