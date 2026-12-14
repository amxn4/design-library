"use client";

import * as React from "react";

export type SparkRange = {
  label: string;
  values: number[];
  start: string;
  end: string;
};

export type State = {
  active?: number;
  open?: boolean;
  expanded?: number;
  reveal?: number;
  previous?: number;
  blend?: number;
  selected?: string;
  query?: string;
  notice?: string;
  highlighted?: boolean;
};

export type Props = {
  title?: string;
  subtitle?: string;
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  className?: string;
  ranges?: SparkRange[];
};

const sampleRanges: SparkRange[] = [
  {
    label: "7D",
    values: [42800, 43100, 43020, 43600, 43540, 44200, 44680],
    start: "Oct 01",
    end: "Oct 07",
  },
  {
    label: "1M",
    values: [
      38400, 39600, 39100, 40300, 39800, 41600, 41200, 42900, 42400, 43700, 43000, 44680,
    ],
    start: "Sep 08",
    end: "Oct 07",
  },
  {
    label: "3M",
    values: [
      29400, 32100, 30600, 34700, 33900, 37100, 36400, 38900, 41000, 40300, 42300, 44680,
    ],
    start: "Jul 08",
    end: "Oct 07",
  },
  {
    label: "1Y",
    values: [
      14600, 18300, 17600, 22100, 25900, 23400, 28600, 31200, 33900, 37100, 41300, 44680,
    ],
    start: "Oct 2025",
    end: "Oct 2026",
  },
];

function useStateValue(
  initial: State,
  controlled: State | undefined,
  notify: Props["onStateChange"],
) {
  const [local, update] = React.useState(initial);
  const value = controlled ?? local;
  const set = (patch: Partial<State>) => {
    const next = { ...value, ...patch };
    update(next);
    notify?.(next);
  };
  return [value, set] as const;
}

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));

function curve(points: number[][]) {
  if (!points.length) return "";
  return points
    .map((p, i) => {
      if (!i) return `M ${p[0]} ${p[1]}`;
      const a = points[i - 1],
        b = points[Math.max(0, i - 2)],
        c = points[Math.min(points.length - 1, i + 1)];
      return `C ${a[0] + (p[0] - b[0]) / 6} ${a[1] + (p[1] - b[1]) / 6}, ${p[0] - (c[0] - a[0]) / 6} ${p[1] - (c[1] - a[1]) / 6}, ${p[0]} ${p[1]}`;
    })
    .join(" ");
}

export default function SelectableRangeSparkline({
  title = "The bigger picture.",
  subtitle = "Recurring revenue, without the noise.",
  ranges = sampleRanges,
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useStateValue({ active: 1 }, state, onStateChange);
  const id = React.useId().replace(/:/g, "");
  const active = clamp(v.active ?? 1, 0, Math.max(0, ranges.length - 1));
  const range = ranges[active] ?? { label: "No data", values: [], start: "", end: "" };
  const values = range.values;
  const minimum = values.length ? Math.min(...values) : 0;
  const maximum = Math.max(...values, 1);
  const span = Math.max(1, maximum - minimum);
  const low = minimum - span * 0.2;
  const high = maximum + span * 0.2;

  const points = values.map((value, i) => [
    8 + (i / Math.max(1, values.length - 1)) * 564,
    152 - ((value - low) / (high - low)) * 135,
  ]);
  const path = curve(points);
  const current = values[values.length - 1] ?? 0;
  const change =
    values.length > 1 && values[0] !== 0
      ? ((current - values[0]) / Math.abs(values[0])) * 100
      : 0;
  const isPositive = change >= 0;

  return (
    <section
      className={`w-full max-w-[760px] mx-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-8 shadow-sm transition-colors ${className}`}
      data-seeking={seeking}
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Business pulse
          </span>
          <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-foreground mt-1 mb-1">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground max-w-[380px] leading-relaxed">
            {subtitle}
          </p>
        </div>
        <div className="relative flex h-3 w-3 mt-2 shrink-0" aria-label="Sample data live indicator">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
        </div>
      </header>

      {/* Main Metric readout */}
      <div className="flex items-center gap-3.5 mt-2 flex-wrap">
        <span className="text-3xl sm:text-4xl font-semibold tracking-tight font-mono text-foreground">
          ${current.toLocaleString("en-US")}
        </span>
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border ${
            isPositive
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
              : "bg-muted text-muted-foreground border-border"
          }`}
        >
          <span>{isPositive ? "↗" : "↘"}</span>
          <span>{Math.abs(change).toFixed(1)}%</span>
        </span>
      </div>

      <p className="text-xs text-muted-foreground mt-2">
        Monthly recurring revenue <span className="text-muted-foreground/80">· {range.label} view</span>
      </p>

      {/* Sparkline Visual Art */}
      <div className="mt-5 mb-3" key={active}>
        <svg
          className="w-full h-auto overflow-visible"
          viewBox="0 0 580 175"
          role="img"
          aria-label={`${range.label} recurring revenue from ${values[0] ?? 0} to ${current} dollars`}
        >
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" className="text-foreground" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" className="text-foreground" />
            </linearGradient>
          </defs>
          <line x1="8" x2="572" y1="152" y2="152" className="stroke-border" strokeWidth="1" />
          {points.length > 0 && (
            <>
              <path
                d={`${path} L 572 152 L 8 152 Z`}
                fill={`url(#${id}-fill)`}
              />
              <path
                d={path}
                fill="none"
                className="stroke-foreground"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={points[points.length - 1][0]}
                cy={points[points.length - 1][1]}
                r="4.5"
                className="fill-foreground stroke-card"
                strokeWidth="2"
              />
            </>
          )}
          <text x="8" y="171" className="fill-muted-foreground text-[10px] font-medium">
            {range.start}
          </text>
          <text x="572" y="171" textAnchor="end" className="fill-muted-foreground text-[10px] font-medium">
            {range.end}
          </text>
        </svg>
      </div>

      {/* Range switcher toolbar */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-border">
        <div
          className="inline-flex items-center p-1 rounded-xl bg-muted/70 border border-border/50 text-xs"
          role="radiogroup"
          aria-label="Chart range"
        >
          {ranges.map((r, i) => {
            const isSelected = active === i;
            return (
              <button
                key={r.label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  set({ active: i });
                  onAction?.(r.label);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-background text-foreground shadow-sm font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          USD
        </span>
      </div>

      {/* Period summary statistics */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-5 border-t border-border mt-4 text-left">
        <div>
          <span className="text-[11px] text-muted-foreground block mb-1">Opening</span>
          <strong className="font-mono text-sm sm:text-base font-semibold text-foreground">
            ${(values[0] ?? 0).toLocaleString("en-US")}
          </strong>
        </div>
        <div>
          <span className="text-[11px] text-muted-foreground block mb-1">Period high</span>
          <strong className="font-mono text-sm sm:text-base font-semibold text-foreground">
            ${Math.max(...values, 0).toLocaleString("en-US")}
          </strong>
        </div>
        <div>
          <span className="text-[11px] text-muted-foreground block mb-1">Net change</span>
          <strong
            className={`font-mono text-sm sm:text-base font-semibold ${
              current - (values[0] ?? 0) >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground"
            }`}
          >
            {current - (values[0] ?? 0) >= 0 ? "+" : "−"}$
            {Math.abs(current - (values[0] ?? 0)).toLocaleString("en-US")}
          </strong>
        </div>
      </div>

      {/* Accessible data table */}
      <details className="mt-5 pt-3 border-t border-border/70 text-xs text-muted-foreground">
        <summary className="cursor-pointer hover:text-foreground font-medium select-none py-1">
          View data table
        </summary>
        <table className="w-full mt-3 text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 font-semibold text-foreground">Observation</th>
              <th className="py-2 font-semibold text-foreground">Revenue (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {values.map((val, i) => (
              <tr key={i}>
                <td className="py-1.5 text-muted-foreground">{i + 1}</td>
                <td className="py-1.5 font-mono text-foreground">${val.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      {/* Footer */}
      <footer className="flex items-center justify-between gap-4 flex-wrap mt-6 pt-4 border-t border-border text-[11px] text-muted-foreground">
        <span>Perspective changes everything.</span>
        <span>Sample data</span>
      </footer>
    </section>
  );
}
