// KPI card from the Loopo dashboard system by Ingot UI (https://ingotui.com/systems/loopo). MIT.
import * as React from "react";

export interface KpiCardProps {
  label: string;
  value: string;
  /** Change in percent. Positive is green and points up, negative is red and points down. */
  delta: number;
  /** Values for the sparkline. Left out, a steady demo series is drawn. */
  series?: number[];
  /** Sparkline colour. Defaults to green or red from the delta. */
  color?: string;
  caption?: string;
  icon?: React.ReactNode;
  className?: string;
}

function demoSeries(seed: number, n: number, drift: number) {
  let s = seed;
  let v = 100;
  return Array.from({ length: n }, () => {
    s = (s * 9301 + 49297) % 233280;
    v = Math.max(20, v + drift + (s / 233280 - 0.5) * 22);
    return Math.round(v);
  });
}

function CapsuleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="4.75" y="13.25" width="3.5" height="7" rx="1.75" />
      <rect x="10.25" y="8.75" width="3.5" height="11.5" rx="1.75" />
      <rect x="15.75" y="3.75" width="3.5" height="16.5" rx="1.75" />
    </svg>
  );
}

function DeltaChip({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={
        "inline-flex h-5 items-center gap-1 rounded-full px-1.5 text-[11px] font-medium tabular-nums " +
        (up
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "bg-red-500/10 text-red-700 dark:text-red-400")
      }
    >
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className={up ? "" : "rotate-180"}>
        <path d="M4 1.2 L7.2 6.4 H0.8 Z" fill="currentColor" />
      </svg>
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

/** Metric card: label and icon, value, delta pill and an area sparkline in an inner well. */
export function KpiCard({ label, value, delta, series, color, caption = "vs last month", icon, className = "" }: KpiCardProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const data = series ?? demoSeries(label.length * 13, 24, delta >= 0 ? 2.2 : -1.6);
  const c = color ?? (delta >= 0 ? "#18b170" : "#e5484d");
  const W = 120;
  const H = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - ((v - min) / (max - min || 1)) * (H - 4) - 2]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  return (
    <div className={"flex min-w-64 flex-col gap-3 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-sm " + className}>
      <div className="flex items-center gap-2 px-1 text-[13px] font-medium">
        <span className="flex size-6 items-center justify-center rounded-md bg-muted text-muted-foreground">{icon ?? <CapsuleIcon />}</span>
        {label}
      </div>
      <div className="flex items-end justify-between gap-3 rounded-xl bg-muted/60 p-3 ring-1 ring-border/60">
        <div className="flex flex-col gap-1.5">
          <span className="text-xl font-medium tracking-[-0.02em] tabular-nums">{value}</span>
          <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-muted-foreground">
            <DeltaChip value={delta} />
            {caption}
          </span>
        </div>
        <svg viewBox={"0 0 " + W + " " + H} className="h-9 w-24 min-w-0 shrink" aria-hidden="true">
          <defs>
            <linearGradient id={"k" + id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={c} stopOpacity="0.22" />
              <stop offset="1" stopColor={c} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={line + " L" + W + " " + H + " L0 " + H + " Z"} fill={"url(#k" + id + ")"} />
          <path d={line} fill="none" stroke={c} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
