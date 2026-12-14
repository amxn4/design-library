"use client";
// Trend line with a highlight band, from the Loopo dashboard system by Ingot UI (https://ingotui.com/systems/loopo). MIT.
import * as React from "react";

export interface TrendLineHighlightProps {
  /** This period's values, one per point. Left out, 52 weeks of demo data are drawn. */
  data?: number[];
  /** The comparison series (e.g. last year), same length as data. */
  compare?: number[];
  /** Line colour as a hex value. */
  color?: string;
  title?: string;
  /** Index of the annotated point. */
  event?: number;
  eventLabel?: string;
  /** X-axis labels, spread evenly. */
  ticks?: string[];
  seriesLabel?: string;
  compareLabel?: string;
  className?: string;
}

function demoSeries(seed: number, n: number, start: number, drift: number, vol: number) {
  let s = seed;
  let v = start;
  return Array.from({ length: n }, () => {
    s = (s * 9301 + 49297) % 233280;
    v = Math.max(start * 0.2, v + drift + (s / 233280 - 0.5) * vol);
    return Math.round(v);
  });
}

/** Dense trend line with a soft area, a dashed comparison, a highlight band and one annotation. Move over the chart to read any point. */
export function TrendLineHighlight({
  data,
  compare,
  color = "#fd4b23",
  title = "Active users",
  event = 33,
  eventLabel = "Launch week +1,015",
  ticks = ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
  seriesLabel = "This year",
  compareLabel = "Last year",
  className = "",
}: TrendLineHighlightProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const series = React.useMemo(() => data ?? demoSeries(7, 52, 4200, 120, 900), [data]);
  const prev = React.useMemo(() => compare ?? demoSeries(19, 52, 3900, 70, 700), [compare]);
  const [hover, setHover] = React.useState<number | null>(null);
  const W = 560;
  const H = 200;
  const all = [...series, ...prev];
  const min = Math.min(...all) * 0.9;
  const max = Math.max(...all) * 1.08;
  const x = (i: number) => (i / (series.length - 1)) * W;
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  const path = (s: number[]) => s.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
  const area = path(series) + " L" + W + " " + H + " L0 " + H + " Z";
  const ev = hover ?? event;
  return (
    <div className={"relative w-full " + className}>
      <svg
        viewBox={"0 0 " + W + " " + (H + 24)}
        className="w-full overflow-visible"
        role="img"
        aria-label={title + " trend"}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left) / r.width) * (series.length - 1));
          setHover(Math.max(0, Math.min(series.length - 1, i)));
        }}
      >
        <defs>
          <linearGradient id={"a" + id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.16" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {Array.from({ length: 5 }, (_, i) => (
          <line
            key={i}
            x1={0}
            x2={W}
            y1={(H / 4) * i}
            y2={(H / 4) * i}
            className="stroke-border"
            strokeDasharray={i === 4 ? undefined : "3 3"}
          />
        ))}
        <path d={area} fill={"url(#a" + id + ")"} />
        <path d={path(prev)} fill="none" stroke={color} strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d={path(series)} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
        <rect x={x(ev) - 10} y={y(series[ev])} width={20} height={H - y(series[ev])} fill={color} opacity="0.08" rx="4" />
        <line x1={x(ev)} x2={x(ev)} y1={y(series[ev])} y2={H} stroke={color} strokeDasharray="2 3" />
        <line x1={x(ev) - 6} x2={x(ev) + 6} y1={H} y2={H} stroke={color} strokeWidth="2" strokeLinecap="round" />
        <circle cx={x(ev)} cy={y(series[ev])} r="4.5" className="fill-card" stroke={color} strokeWidth="2" />
        {ticks.map((t, i) => (
          <text key={t} x={(i / ticks.length) * W + 4} y={H + 18} fontSize="11" className="fill-muted-foreground">
            {t}
          </text>
        ))}
      </svg>
      {hover === null ? (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-full bg-foreground px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-background"
          style={{ left: (x(event) / W) * 100 + "%", top: (y(series[event]) / (H + 24)) * 100 - 3 + "%" }}
        >
          {eventLabel}
        </div>
      ) : (
        <div className="pointer-events-none absolute left-0 top-0 min-w-40 rounded-[10px] border border-border bg-popover px-3 py-2.5 text-popover-foreground shadow-md">
          <p className="text-[11px] text-muted-foreground">Point {hover + 1}</p>
          <div className="mt-1.5 flex flex-col gap-1 text-xs">
            {[
              { label: seriesLabel, value: series[hover], opacity: 1 },
              { label: compareLabel, value: prev[hover], opacity: 0.4 },
            ].map((r) => (
              <div key={r.label} className="flex items-center gap-2">
                <span className="size-2 rounded-[3px]" style={{ background: color, opacity: r.opacity }} />
                <span className="flex-1 text-muted-foreground">{r.label}</span>
                <span className="font-medium tabular-nums">{r.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
