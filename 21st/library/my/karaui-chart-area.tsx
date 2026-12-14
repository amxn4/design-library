"use client"

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from lib/ease.ts ----
// Shared motion tokens. Easing curves mirror the CSS custom properties in
// globals.css; springs are the canonical physics used across components.
// Strong custom variants — defaults like `ease-in`/`ease-out` feel weak.

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** CSS string form of EASE_OUT for inline style transitions. */
export const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Press feedback on buttons and other tappable surfaces. */
export const SPRING_PRESS = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.6,
} as const;

/** Content swaps — label/icon slots trading places inside a control. */
export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;

/** Overlay panel entrances — modals and sheets summoned by pointer. */
export const SPRING_PANEL = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
} as const;

/** Shared-layout glides — pills, indicators and panels morphing between positions. */
export const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const;

/** Cursor-follow physics for decorative mouse tracking (magnetic, tilt, dock). */
export const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;

/** Dragged handles and fills (sliders) — critically damped `useSpring` config,
 * so the value follows the pointer butterily and never rebounds off an end. */
export const SPRING_GLIDE = {
  stiffness: 700,
  damping: 50,
  mass: 0.5,
} as const;

// ---- inlined from components/motion/chart/shared.tsx ----
export type ChartSeries = {
  /** Key of the value in each datum. */
  key: string;
  label: string;
  /** Any CSS color. Default: the next `--chart-N` slot, in fixed order. */
  color?: string;
};

export type ChartDatum = Record<string, string | number>;

/** "natural" is a monotone curve: smooth, but never overshoots a data point. */
export type ChartCurve = "natural" | "linear" | "step";

export type TooltipIndicator = "dot" | "line" | "dashed";

// Fixed categorical order, validated for colorblind and normal-vision
// separation (light and dark steps live in the theme's --chart-* tokens).
// Fallbacks are the light steps, for projects without the theme layer.
const SLOT_FALLBACKS = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4"];

/** Color for slot `index`; color follows the series, never its rank. */
export function seriesColor(series: { color?: string }, index: number) {
  if (series.color) return series.color;
  const slot = index % SLOT_FALLBACKS.length;
  return `var(--chart-${slot + 1}, ${SLOT_FALLBACKS[slot]})`;
}

/**
 * Layout width of the element given the returned ref. ResizeObserver reports
 * the untransformed box, unlike getBoundingClientRect (react-use-measure), so a
 * chart inside a scaled container (thumbnails, zoomed stages) still fills it.
 */
export function useChartWidth<T extends Element = HTMLDivElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);
  return [setEl, width] as const;
}

// A fixed locale keeps server and client output identical for hydration.
const FULL = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const COMPACT = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
export const formatFull = (n: number) => FULL.format(n);
export const formatCompact = (n: number) => COMPACT.format(n);

/** Round tick values covering [min, max], about `count` of them. */
export function niceTicks(min: number, max: number, count = 4) {
  if (min === max) max = min + 1;
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) {
    ticks.push(Number(v.toFixed(10)));
  }
  return ticks;
}

/** Keep every k-th label so neighbours stay at least `minGap` px apart. */
export function labelStride(count: number, width: number, minGap = 56) {
  return Math.max(1, Math.ceil(count / Math.max(1, Math.floor(width / minGap))));
}

/** Approximate gutter for axis labels at 12px. */
export function gutterFor(labels: string[]) {
  return Math.max(...labels.map((l) => l.length), 1) * 7 + 12;
}

type Point = [number, number];

/** SVG path through `points` (sorted by x) with the given curve. */
export function curvePath(points: Point[], curve: ChartCurve) {
  if (points.length === 0) return "";
  const [x0, y0] = points[0];
  if (points.length === 1) return `M${x0},${y0}`;
  if (curve === "step") {
    // Changes value halfway between points, like a stepped series.
    let d = `M${x0},${y0}`;
    for (let i = 1; i < points.length; i++) {
      const [px] = points[i - 1];
      const [x, y] = points[i];
      const mid = (px + x) / 2;
      d += `H${mid}V${y}H${x}`;
    }
    return d;
  }
  if (curve === "linear" || points.length < 3) {
    return points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join("");
  }
  // Monotone cubic (Fritsch–Carlson): tangents are clamped so the curve stays
  // between its neighbours and never invents a peak the data doesn't have.
  const n = points.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1][0] - points[i][0];
    slopes.push(dx ? (points[i + 1][1] - points[i][1]) / dx : 0);
  }
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === n - 1) return slopes[n - 2];
    const a = slopes[i - 1];
    const b = slopes[i];
    return a * b <= 0 ? 0 : (a + b) / 2;
  });
  for (let i = 0; i < n - 1; i++) {
    const m = slopes[i];
    if (m === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      continue;
    }
    const a = tangents[i] / m;
    const b = tangents[i + 1] / m;
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      tangents[i] = t * a * m;
      tangents[i + 1] = t * b * m;
    }
  }
  let d = `M${x0},${y0}`;
  for (let i = 0; i < n - 1; i++) {
    const [xa, ya] = points[i];
    const [xb, yb] = points[i + 1];
    const h = (xb - xa) / 3;
    d += `C${xa + h},${ya + tangents[i] * h} ${xb - h},${yb - tangents[i + 1] * h} ${xb},${yb}`;
  }
  return d;
}

// ── tooltip ────────────────────────────────────────────────────────────────

export type TooltipRow = { label: string; value: string; color: string };

function Indicator({ kind, color }: { kind: TooltipIndicator; color: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "shrink-0 rounded-[2px]",
        kind === "dot" && "size-2.5",
        kind === "line" && "w-1 self-stretch",
        kind === "dashed" && "w-0 self-stretch border-[1.5px] border-dashed",
      )}
      style={
        kind === "dashed" ? { borderColor: color } : { background: color }
      }
    />
  );
}

/**
 * Compact readout that springs between data positions: an optional label,
 * then one row per series with a colored indicator, the name and the value.
 */
export function ChartTooltip({
  open,
  x,
  y,
  width,
  label,
  rows,
  indicator = "dot",
}: {
  open: boolean;
  /** Anchor in px, relative to the chart's positioned wrapper. */
  x: number;
  y: number;
  /** Wrapper width, to flip the tooltip before it overflows the edge. */
  width: number;
  label?: string;
  rows: TooltipRow[];
  indicator?: TooltipIndicator;
}) {
  const reduce = useReducedMotion();
  const flip = x > width / 2;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0, x, y, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, x, y, scale: 1 }}
          exit={{ opacity: 0, scale: reduce ? 1 : 0.96, transition: { duration: 0.1 } }}
          transition={
            reduce
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.12 },
                  scale: { duration: 0.15, ease: EASE_OUT },
                  // Tracks the pointer between data positions; firm enough to
                  // never trail behind a quick sweep.
                  default: { type: "spring", stiffness: 520, damping: 42 },
                }
          }
          className="pointer-events-none absolute top-0 left-0 z-10"
        >
          <div
            className={cn(
              "grid min-w-32 -translate-y-1/2 gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs shadow-xl",
              flip ? "-translate-x-[calc(100%+12px)]" : "translate-x-3",
            )}
          >
            {label ? (
              <p className="font-medium text-foreground">{label}</p>
            ) : null}
            {rows.map((row) => (
              <div key={row.label} className="flex items-stretch gap-2">
                <Indicator kind={indicator} color={row.color} />
                <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-mono font-medium tabular-nums text-foreground">
                    {row.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── legend & table ─────────────────────────────────────────────────────────

export function ChartLegend({
  items,
  className,
}: {
  items: { label: string; color: string }[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-3 text-xs text-muted-foreground",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-[2px]"
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** The table view: every value reachable without hovering or seeing color. */
export function ChartTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
}) {
  // The wrapper is what hides it: a <caption> escapes a visually hidden
  // table's clip and would otherwise paint over the chart.
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: rows mirror data order and never reorder.
            <tr key={r}>
              {row.map((cell, c) =>
                c === 0 ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed column order.
                  <th key={c} scope="row">
                    {cell}
                  </th>
                ) : (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed column order.
                  <td key={c}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shared entrance timing: marks grow once the chart scrolls into view. */
export const GROW = { duration: 0.7, ease: EASE_OUT } as const;

/** Arrow-key stepping shared by every chart that reads positions. */
export function stepIndex(
  key: string,
  current: number | null,
  count: number,
  wrap = false,
) {
  const forward = key === "ArrowRight" || key === "ArrowDown";
  const back = key === "ArrowLeft" || key === "ArrowUp";
  if (!forward && !back) return undefined;
  if (current === null) return forward ? 0 : count - 1;
  const next = current + (forward ? 1 : -1);
  if (wrap) return (next + count) % count;
  return Math.min(count - 1, Math.max(0, next));
}

// ---- inlined from components/motion/chart/cartesian.tsx ----
export interface CartesianChartProps {
  data: ChartDatum[];
  /** Key of the x value in each datum (dates, months…). */
  index: string;
  series: ChartSeries[];
  /** Plot height in px. Default 250. */
  height?: number;
  /** Default "natural" (smooth, never overshoots a point). */
  curve?: ChartCurve;
  /** Stack series on top of each other instead of overlapping them. */
  stacked?: boolean;
  /** Draw a dot on every point. */
  dots?: boolean;
  /** Print each point's value above it. Best for short series. */
  showValues?: boolean;
  /** Show the y axis labels. Default false: gridlines carry the scale. */
  yAxis?: boolean;
  /** Show the legend. Default: when there are two or more series. */
  legend?: boolean;
  indicator?: TooltipIndicator;
  /** Formats x labels and the tooltip title. */
  formatIndex?: (value: string) => string;
  formatValue?: (value: number) => string;
  formatAxis?: (value: number) => string;
  /** Names the chart for assistive tech and the table view. */
  title: string;
  className?: string;
}

const AXIS = 28; // x labels
const PAD_X = 12;
const PAD_TOP = 12;

/**
 * Shared engine for line and area charts: monotone, linear or stepped curves,
 * optional stacking and gradient fills; lines draw in left to right and areas
 * rise from the baseline when scrolled into view (replayed when the range changes), a hairline cursor that
 * snaps to the nearest x, and one tooltip listing every series there.
 */
export function CartesianChart({
  type,
  fill = "gradient",
  data,
  index,
  series,
  height = 250,
  curve = "natural",
  stacked = false,
  dots = false,
  showValues = false,
  yAxis = false,
  legend,
  indicator = "dot",
  formatIndex = (v) => v,
  formatValue = formatFull,
  formatAxis = formatCompact,
  title,
  className,
}: CartesianChartProps & {
  type: "line" | "area";
  fill?: "gradient" | "solid";
}) {
  const uid = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const [measureRef, width] = useChartWidth();
  const viewRef = useRef<HTMLDivElement>(null);
  const inView = useInView(viewRef, { once: true, amount: 0.3 });
  const [active, setActive] = useState<number | null>(null);
  const shown = reduce || inView;

  const value = (d: ChartDatum, key: string) => Number(d[key]) || 0;

  // Per-series [lower, upper] for every point; lower is 0 unless stacked.
  const bands = series.map((_, si) =>
    data.map((d) => {
      const lower = stacked
        ? series.slice(0, si).reduce((sum, s) => sum + value(d, s.key), 0)
        : 0;
      return [lower, lower + value(d, series[si].key)] as const;
    }),
  );
  const tops = bands.flatMap((b) => b.map(([, up]) => up));
  const ticks = niceTicks(Math.min(0, ...tops), Math.max(...tops, 0));
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];

  const left = yAxis ? gutterFor(ticks.map(formatAxis)) : PAD_X;
  const plotW = Math.max(0, width - left - PAD_X);
  const step = data.length > 1 ? plotW / (data.length - 1) : 0;
  const x = (i: number) => left + i * step;
  const y = (v: number) => PAD_TOP + (1 - (v - lo) / (hi - lo)) * (height - PAD_TOP);
  const stride = labelStride(data.length, plotW, 64);
  const last = data.length - 1;
  const showLegend = legend ?? series.length > 1;

  const linePts = (si: number) =>
    bands[si].map(([, up], i) => [x(i), y(up)] as [number, number]);
  const areaPath = (si: number) => {
    const top = curvePath(linePts(si), curve);
    const bottom = curvePath(
      bands[si].map(([low], i) => [x(i), y(low)] as [number, number]).reverse(),
      curve,
    ).replace(/^M/, "L");
    return `${top}${bottom}Z`;
  };

  // Replays the reveal when the visible range changes (e.g. 7d → 90d).
  const revealKey = `${data.length}-${String(data[0]?.[index] ?? "")}`;

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round((e.clientX - box.left - left) / (step || 1));
    setActive(Math.min(last, Math.max(0, i)));
  };

  const activeTop =
    active === null
      ? 0
      : Math.min(...series.map((_, si) => y(bands[si][active][1])));

  return (
    <div ref={viewRef} className={cn("w-full", className)}>
      <div ref={measureRef} className="relative w-full">
        {width > 0 && data.length > 0 && (
          // biome-ignore lint/a11y/useSemanticElements: a chart is not a form; group labels the plot
          <svg
            width={width}
            height={height + AXIS}
            role="group"
            aria-label={`${title}. Use arrow keys to read each point.`}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: focusable chart widget; arrow keys read values
            tabIndex={0}
            onKeyDown={(e) => {
              const next = stepIndex(e.key, active, data.length);
              if (next === undefined) return;
              e.preventDefault();
              setActive(next);
            }}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            className="block touch-pan-y overflow-visible rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <defs>
              {type === "area" &&
                series.map((s, si) => (
                  <linearGradient
                    key={s.key}
                    id={`${uid}-fill-${si}`}
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={seriesColor(s, si)}
                      stopOpacity={fill === "gradient" ? 0.6 : 0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor={seriesColor(s, si)}
                      stopOpacity={fill === "gradient" ? 0.05 : 0.4}
                    />
                  </linearGradient>
                ))}
            </defs>

            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={yAxis ? left : 0}
                  x2={width}
                  y1={y(t)}
                  y2={y(t)}
                  stroke="var(--border-strong)"
                  shapeRendering="crispEdges"
                />
                {yAxis && (
                  <text
                    x={left - 8}
                    y={y(t)}
                    dy="0.32em"
                    textAnchor="end"
                    className="fill-muted-foreground text-xs tabular-nums"
                  >
                    {formatAxis(t)}
                  </text>
                )}
              </g>
            ))}

            {data.map((d, i) =>
              // Every stride-th label plus the last, minus a strided one that
              // would crowd the last.
              i === last || (i % stride === 0 && (last - i) * step >= 64) ? (
                <text
                  // biome-ignore lint/suspicious/noArrayIndexKey: x positions keep their order.
                  key={i}
                  x={x(i)}
                  y={height + 20}
                  textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"}
                  className="fill-muted-foreground text-xs"
                >
                  {formatIndex(String(d[index]))}
                </text>
              ) : null,
            )}

            {active !== null && (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={PAD_TOP}
                y2={height}
                stroke="var(--muted-foreground)"
                strokeOpacity={0.4}
                shapeRendering="crispEdges"
              />
            )}

            {/* Remounted per range so the entrance replays when the data
                window changes (e.g. 7 days → 3 months). */}
            <g key={revealKey}>
              {type === "area" &&
                series.map((s, si) => (
                  <motion.path
                    key={s.key}
                    d={areaPath(si)}
                    fill={`url(#${uid}-fill-${si})`}
                    initial={reduce ? false : { opacity: 0, scaleY: 0.4 }}
                    animate={shown ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0.4 }}
                    transition={reduce ? { duration: 0 } : { ...GROW, duration: 0.9, delay: 0.15 }}
                    style={{ transformBox: "view-box", transformOrigin: `0px ${y(lo)}px` }}
                  />
                ))}
              {series.map((s, si) => (
                <motion.path
                  key={s.key}
                  d={curvePath(linePts(si), curve)}
                  fill="none"
                  stroke={seriesColor(s, si)}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: shown ? 1 : 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 1.1, ease: GROW.ease, delay: si * 0.08 }}
                />
              ))}
              {(dots || showValues) && (
                <motion.g
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: shown ? 1 : 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.3, delay: 0.9 }}
                >
                  {dots &&
                    series.map((s, si) =>
                      linePts(si).map(([cx, cy], i) => (
                        <circle
                          // biome-ignore lint/suspicious/noArrayIndexKey: points keep their order.
                          key={`${s.key}-${i}`}
                          cx={cx}
                          cy={cy}
                          r={3.5}
                          fill={seriesColor(s, si)}
                          stroke="var(--card)"
                          strokeWidth={2}
                        />
                      )),
                    )}
                  {showValues &&
                    series.map((s, si) =>
                      linePts(si).map(([cx, cy], i) => (
                        <text
                          // biome-ignore lint/suspicious/noArrayIndexKey: points keep their order.
                          key={`${s.key}-v${i}`}
                          x={cx}
                          y={cy - 12}
                          textAnchor="middle"
                          className="fill-foreground text-xs font-medium tabular-nums"
                        >
                          {formatValue(value(data[i], s.key))}
                        </text>
                      )),
                    )}
                </motion.g>
              )}
            </g>

            {active !== null &&
              series.map((s, si) => (
                <motion.circle
                  key={s.key}
                  initial={reduce ? false : { scale: 0.4 }}
                  animate={{ scale: 1, cx: x(active), cy: y(bands[si][active][1]) }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 520, damping: 40 }
                  }
                  r={5}
                  fill={seriesColor(s, si)}
                  stroke="var(--card)"
                  strokeWidth={2}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              ))}
          </svg>
        )}
        <ChartTooltip
          open={active !== null}
          x={active === null ? 0 : x(active)}
          y={activeTop}
          width={width}
          indicator={indicator}
          label={active === null ? "" : formatIndex(String(data[active][index]))}
          rows={
            active === null
              ? []
              : (() => {
                  const rows = series.map((s, si) => ({
                    label: s.label,
                    value: formatValue(value(data[active], s.key)),
                    color: seriesColor(s, si),
                  }));
                  // Stacked: read top-down, the way the bands sit.
                  return stacked ? rows.reverse() : rows;
                })()
          }
        />
      </div>
      {showLegend && (
        <ChartLegend
          items={series.map((s, si) => ({ label: s.label, color: seriesColor(s, si) }))}
        />
      )}
      <ChartTable
        caption={title}
        head={[index, ...series.map((s) => s.label)]}
        rows={data.map((d) => [
          formatIndex(String(d[index])),
          ...series.map((s) => formatValue(value(d, s.key))),
        ])}
      />
    </div>
  );
}

// karaui.kamisama-v0.my.id/components/motion/chart

export interface AreaChartProps extends CartesianChartProps {
  /** Gradient fades toward the baseline; solid keeps one translucent tone. */
  fill?: "gradient" | "solid";
}

/**
 * Volume over time: filled areas (overlapping or stacked) that rise from the
 * baseline as their lines draw in, on scroll and whenever the range changes,
 * with a snapping cursor and one tooltip for every series.
 */
export function AreaChart(props: AreaChartProps) {
  return <CartesianChart type="area" {...props} />;
}

export default AreaChart
