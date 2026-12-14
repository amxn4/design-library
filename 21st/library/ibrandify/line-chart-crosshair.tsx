"use client";
import * as React from "react";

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

export type Point = {
  label: string;
  value: number;
};

export type Props = {
  title?: string;
  subtitle?: string;
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  theme?: "light" | "dark";
  className?: string;
  data?: Point[];
  currency?: string;
};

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

const sampleData: Point[] = [
  8200, 10400, 9600, 13400, 11800, 14200, 17480, 16300, 19200, 17600, 22400, 24680,
].map((value, i) => ({ label: `Oct ${String(i + 1).padStart(2, "0")}`, value }));

export default function LineChartCrosshair({
  title = "Revenue overview",
  subtitle = "Daily revenue trajectory with interactive point inspection.",
  data = sampleData,
  currency = "$",
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useStateValue({ active: 6 }, state, onStateChange);
  const index = clamp(v.active ?? 6, 0, Math.max(0, data.length - 1));
  const id = React.useId();

  const max = Math.max(1, ...data.map((d) => d.value));
  const points = data.map((d, i) => {
    const x = 32 + (i / Math.max(1, data.length - 1)) * 536;
    const y = 202 - (d.value / max) * 174;
    return [x, y];
  });
  const path = curve(points);
  const point = points[index] ?? [32, 202];
  const item = data[index];

  const select = (next: number) => {
    const clamped = clamp(next, 0, data.length - 1);
    set({ active: clamped });
    if (data[clamped]) {
      onAction?.(`${data[clamped].label}: ${data[clamped].value}`);
    }
  };

  return (
    <section
      className={`w-full max-w-[760px] mx-auto relative rounded-2xl border border-border bg-background p-6 sm:p-8 text-foreground text-left shadow-xs ${
        seeking ? "[&_*]:!transition-none [&_*]:!animate-none" : ""
      } ${className}`}
      data-seeking={seeking}
      aria-label="Revenue chart"
    >
      <header className="flex justify-between items-start gap-4 mb-6">
        <div>
          <span className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground font-semibold">
            Analytics / Growth
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-2 mb-1">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground m-0">{subtitle}</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground font-semibold block">
            {item?.label ?? "Selected"}
          </span>
          <span className="text-xl sm:text-2xl font-semibold font-mono tracking-tight text-foreground block mt-1">
            {currency}
            {item?.value.toLocaleString("en-US") ?? "0"}
          </span>
        </div>
      </header>

      {/* SVG Chart Container */}
      <div
        className="relative w-full rounded-xl bg-muted/20 border border-border p-3 sm:p-4 my-6 cursor-crosshair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring select-none"
        role="slider"
        tabIndex={0}
        aria-label="Inspect daily revenue"
        aria-valuemin={0}
        aria-valuemax={Math.max(0, data.length - 1)}
        aria-valuenow={index}
        aria-valuetext={`${item?.label ?? "No data"}: ${currency}${item?.value ?? 0}`}
        onKeyDown={(e) => {
          if (
            ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "Home", "End"].includes(e.key)
          ) {
            e.preventDefault();
            select(
              e.key === "Home"
                ? 0
                : e.key === "End"
                ? data.length - 1
                : index + (["ArrowLeft", "ArrowDown"].includes(e.key) ? -1 : 1),
            );
          }
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          select(
            Math.round(
              ((((e.clientX - r.left) / r.width) * 600 - 32) / 536) * (data.length - 1),
            ),
          );
        }}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          select(
            Math.round(
              ((((e.clientX - r.left) / r.width) * 600 - 32) / 536) * (data.length - 1),
            ),
          );
        }}
      >
        <svg viewBox="0 0 600 232" className="w-full h-auto overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={id + "area"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" className="text-foreground" stopOpacity="0.12" />
              <stop offset="1" stopColor="currentColor" className="text-foreground" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[28, 86, 144, 202].map((y, i) => (
            <g key={y}>
              <line
                x1="32"
                x2="568"
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-border"
                strokeDasharray="3 5"
              />
              <text
                x="568"
                y={y - 6}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-[9px]"
              >
                {currency}
                {Math.round((max * (1 - i / 3)) / 1000)}k
              </text>
            </g>
          ))}

          {/* Area & Line */}
          {points.length > 0 && (
            <>
              <path
                d={`${path} L ${points[points.length - 1][0]} 202 L 32 202 Z`}
                fill={`url(#${id}area)`}
              />
              <path
                d={path}
                fill="none"
                stroke="currentColor"
                className="text-foreground"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Vertical Crosshair Line */}
              <line
                x1={point[0]}
                x2={point[0]}
                y1="18"
                y2="202"
                stroke="currentColor"
                className="text-muted-foreground"
                strokeDasharray="3 4"
              />
              {/* Outer Indicator Ring */}
              <circle
                cx={point[0]}
                cy={point[1]}
                r="8"
                stroke="currentColor"
                className="fill-background text-border"
                strokeWidth="2"
              />
              {/* Center Dot */}
              <circle
                cx={point[0]}
                cy={point[1]}
                r="3.5"
                stroke="none"
                className="fill-foreground"
              />
            </>
          )}

          {/* X Axis Labels */}
          <text x="32" y="225" className="fill-muted-foreground font-mono text-[10px]">
            {data[0]?.label}
          </text>
          <text
            x="568"
            y="225"
            textAnchor="end"
            className="fill-muted-foreground font-mono text-[10px]"
          >
            {data[data.length - 1]?.label}
          </text>
        </svg>
      </div>

      <footer className="flex items-center justify-between pt-4 border-t border-border text-xs text-muted-foreground font-medium">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-foreground" />
          Daily revenue
        </span>
        <span>Sample data · Hover or use arrow keys</span>
      </footer>

      {/* Accessible Table */}
      <details className="mt-4 pt-3 border-t border-border/50 text-xs text-muted-foreground">
        <summary className="cursor-pointer hover:text-foreground transition-colors font-medium select-none">
          View raw data table
        </summary>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="py-1.5 font-medium">Date</th>
                <th className="py-1.5 font-medium text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.label} className="border-b border-border/40 hover:bg-muted/30">
                  <td className="py-1 font-mono text-[11px]">{p.label}</td>
                  <td className="py-1 font-mono text-[11px] text-right">
                    {currency}
                    {p.value.toLocaleString("en-US")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
