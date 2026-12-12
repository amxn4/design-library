"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const series = {
  organic: { label: "Organic", color: "var(--color-sky-500)" },
  direct: { label: "Direct", color: "var(--color-violet-500)" },
  social: { label: "Social", color: "var(--color-pink-500)" },
  referral: { label: "Referral", color: "var(--color-amber-500)" },
};

type Source = keyof typeof series;

const chartData = [
  { week: "W1", organic: 0, direct: 0, referral: 0, social: 0 },
  { week: "W2", organic: 4800, direct: 2600, referral: 1000, social: 1500 },
  { week: "W3", organic: 3600, direct: 3400, referral: 1800, social: 900 },
  { week: "W4", organic: 5600, direct: 2200, referral: 1300, social: 1900 },
  { week: "W5", organic: 4200, direct: 3600, referral: 2100, social: 1200 },
  { week: "W6", organic: 6400, direct: 2500, referral: 1500, social: 2300 },
  { week: "W7", organic: 4600, direct: 3800, referral: 2400, social: 1500 },
  { week: "W8", organic: 6900, direct: 2900, referral: 1700, social: 2600 },
];

// Back to front: the first source sits on the rearmost plane
const sources = Object.keys(series) as Source[];

// Oblique 3D projection: every plane is shifted up and to the left of the one in front of it,
// and the time axis rises toward the right to give the floor perspective.
const VIEW = { width: 760, height: 380 };
const FRONT = { x: 110, y: 340 };
const PLANE_WIDTH = 600;
const RISE = 50;
const DEPTH = { x: -16, y: -26, shrink: 0.035 };
const MAX_VALUE = 8000;
const VALUE_HEIGHT = 170;
const TICKS = [0, 2000, 4000, 6000, 8000];

function project(t: number, value: number, plane: number) {
  const width = PLANE_WIDTH * (1 - plane * DEPTH.shrink);
  return {
    x: FRONT.x + plane * DEPTH.x + t * width,
    y: FRONT.y + plane * DEPTH.y - t * RISE - (value / MAX_VALUE) * VALUE_HEIGHT,
  };
}

// Catmull-Rom spline through the points, as cubic bezier segments
function smoothPath(points: { x: number; y: number }[]) {
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
  }
  return d;
}

const formatK = (value: number) => (value === 0 ? "0" : `${value / 1000}k`);

export default function AreaChartTrafficSources() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [hidden, setHidden] = useState<Source[]>([]);
  const [active, setActive] = useState<Source | null>(null);

  const toggle = (source: Source) =>
    setHidden((prev) => {
      if (prev.includes(source)) return prev.filter((s) => s !== source);
      // Keep at least one series visible
      return prev.length === sources.length - 1 ? prev : [...prev, source];
    });

  const backPlane = sources.length - 1;
  const lastIndex = chartData.length - 1;

  const planes = useMemo(
    () =>
      sources.map((source, i) => {
        const plane = backPlane - i;
        const points = chartData.map((d, j) => project(j / lastIndex, d[source], plane));
        const baseStart = project(0, 0, plane);
        const baseEnd = project(1, 0, plane);
        const curve = smoothPath(points);
        const peakIndex = chartData.reduce((best, d, j) => (d[source] > chartData[best][source] ? j : best), 0);
        return {
          source,
          plane,
          curve,
          area: `${curve} L${baseEnd.x},${baseEnd.y} L${baseStart.x},${baseStart.y} Z`,
          baseStart,
          baseEnd,
          peak: points[peakIndex],
          total: chartData.reduce((sum, d) => sum + d[source], 0),
        };
      }),
    [backPlane, lastIndex],
  );

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap gap-2">
        {sources.map((source) => {
          const isHidden = hidden.includes(source);
          const total = chartData.reduce((sum, d) => sum + d[source], 0);
          return (
            <button
              key={source}
              type="button"
              onClick={() => toggle(source)}
              onMouseEnter={() => !isHidden && setActive(source)}
              onMouseLeave={() => setActive(null)}
              aria-pressed={!isHidden}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-left transition-opacity",
                isHidden && "opacity-40",
              )}
            >
              <span className="size-2.5 rounded-full" style={{ backgroundColor: series[source].color }} />
              <span className="text-xs text-muted-foreground">{series[source].label}</span>
              <span className="text-xs font-semibold text-foreground tabular-nums">{(total / 1000).toFixed(1)}k</span>
            </button>
          );
        })}
      </div>

      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Weekly traffic by source, drawn as 3D layered areas"
      >
        <defs>
          {sources.map((source) => (
            <linearGradient key={source} id={`${id}-${source}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={series[source].color} stopOpacity={0.95} />
              <stop offset="100%" stopColor={series[source].color} stopOpacity={0.12} />
            </linearGradient>
          ))}
        </defs>

        {/* Back wall grid and value axis */}
        {TICKS.map((tick) => {
          const start = project(0, tick, backPlane);
          const end = project(1, tick, backPlane);
          return (
            <g key={tick}>
              <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="var(--color-border)"
                strokeDasharray="3 4"
              />
              <text
                x={start.x - 10}
                y={start.y + 4}
                textAnchor="end"
                fontSize={12}
                fill="var(--color-muted-foreground)"
              >
                {formatK(tick)}
              </text>
            </g>
          );
        })}

        {/* Floor: each plane's baseline plus the two side edges */}
        {planes.map((p) => (
          <line
            key={p.source}
            x1={p.baseStart.x}
            y1={p.baseStart.y}
            x2={p.baseEnd.x}
            y2={p.baseEnd.y}
            stroke="var(--color-border)"
          />
        ))}
        {[0, 1].map((t) => {
          const front = project(t, 0, 0);
          const back = project(t, 0, backPlane);
          return (
            <line key={t} x1={front.x} y1={front.y} x2={back.x} y2={back.y} stroke="var(--color-border)" />
          );
        })}

        {/* Curtains, painted back to front */}
        {planes.map((p) => {
          if (hidden.includes(p.source)) return null;
          const dimmed = active !== null && active !== p.source;
          return (
            <g
              key={p.source}
              onMouseEnter={() => setActive(p.source)}
              onMouseLeave={() => setActive(null)}
              className="cursor-pointer transition-opacity duration-300"
              style={{ opacity: dimmed ? 0.25 : 1 }}
            >
              <path d={p.area} fill={`url(#${id}-${p.source})`} />
              <path d={p.curve} fill="none" stroke={series[p.source].color} strokeWidth={2} />
            </g>
          );
        })}

        {/* Week labels along the front edge */}
        {chartData.map((d, i) => {
          const point = project(i / lastIndex, 0, 0);
          return (
            <text
              key={d.week}
              x={point.x}
              y={point.y + 22}
              textAnchor="middle"
              fontSize={12}
              fill="var(--color-muted-foreground)"
            >
              {d.week}
            </text>
          );
        })}

        {/* Label for the hovered source, pinned above its peak */}
        {active &&
          !hidden.includes(active) &&
          (() => {
            const p = planes.find((plane) => plane.source === active)!;
            const text = `${series[active].label} · ${(p.total / 1000).toFixed(1)}k`;
            const width = text.length * 7 + 20;
            // Keep the label box inside the chart even when the peak sits at an edge
            const left = Math.min(Math.max(p.peak.x - width / 2, 8), VIEW.width - width - 8);
            return (
              <g pointerEvents="none">
                <rect
                  x={left}
                  y={p.peak.y - 38}
                  width={width}
                  height={26}
                  rx={6}
                  fill="var(--color-background)"
                  stroke="var(--color-border)"
                />
                <circle cx={left + 12} cy={p.peak.y - 25} r={4} fill={series[active].color} />
                <text
                  x={left + 22}
                  y={p.peak.y - 21}
                  fontSize={12}
                  fontWeight={500}
                  fill="var(--color-foreground)"
                >
                  {text}
                </text>
                <circle cx={p.peak.x} cy={p.peak.y} r={4.5} fill="var(--color-background)" stroke={series[active].color} strokeWidth={2} />
              </g>
            );
          })()}
      </svg>
    </div>
  );
}
