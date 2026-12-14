"use client"

import { cn } from "@/lib/utils"
import { AnimatePresence, MotionConfig, animate, motion, motionValue, useInView, useReducedMotion, useTransform, type MotionValue, type Transition, type Variants } from "motion/react"
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ComponentProps, type Dispatch, type ElementType, type PointerEvent, type ReactNode, type Ref, type RefObject, type SetStateAction } from "react"
import { createPortal } from "react-dom"

// ---- inlined from lib/hooks/use-hover-capable.ts ----
/**
 * Returns true only on devices that have a true hover (mouse / trackpad).
 * Touch devices fire phantom `:hover` on tap that sticks until tap-elsewhere
 * - gate hover-only effects (scale lifts, magnetic pulls) behind this.
 */
export function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return canHover;
}

// ---- inlined from lib/i18n.tsx ----
/**
 * A component's messages. Plain strings with `{name}` placeholders, so a
 * dictionary stays JSON-serializable and can be passed from a server layout.
 * There are no plural forms: write messages that read correctly for any count.
 */
export type Messages = Record<string, string>;

/** A language file: component namespace → any subset of that component's messages. */
export type LocaleMessages = Record<string, Partial<Messages>>;

type LocaleContextValue = {
  locale?: string;
  messages: LocaleMessages;
};

const NO_MESSAGES: LocaleMessages = {};

const LocaleContext = createContext<LocaleContextValue>({ messages: NO_MESSAGES });

/** Without a locale, digits stay plain so server and client render the same text. */
export function formatNumber(value: number, locale?: string) {
  return locale ? new Intl.NumberFormat(locale).format(value) : String(value);
}

export interface LocaleProviderProps {
  /** BCP 47 tag, e.g. `de`, `pt-BR`. Drives `Intl` number formatting. */
  locale: string;
  /**
   * Component namespace → translated strings. Missing keys fall back to English.
   * Pass a stable object (a module constant, imported JSON or a memoized value):
   * a new object each render gives every translated component a new `t`.
   */
  messages?: LocaleMessages;
  children: ReactNode;
}

export function LocaleProvider({ locale, messages = NO_MESSAGES, children }: LocaleProviderProps) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): { locale?: string } {
  return { locale: useContext(LocaleContext).locale };
}

/**
 * Resolves a component's strings: `labels` prop, then the provider's
 * messages for `namespace`, then the component's English `defaults`.
 * Numbers passed as values are formatted for the provider's locale.
 */
export function useMessages<T extends Messages>(
  namespace: string,
  defaults: T,
  labels?: Partial<T>,
) {
  const { locale, messages } = useContext(LocaleContext);
  const provided = messages[namespace];
  // Inline `labels={{ … }}` is a new object every render. Keying it by content
  // keeps `t` one identity until a label changes, so effects and memos that
  // depend on `t` don't re-run per render, and render-time reads never lag.
  const labelsKey = labels ? JSON.stringify(labels) : "";
  const stableLabels = useMemo(
    () => (labelsKey ? (JSON.parse(labelsKey) as Partial<T>) : undefined),
    [labelsKey],
  );

  return useCallback(
    (key: keyof T & string, values?: Record<string, string | number>) => {
      const template = stableLabels?.[key] ?? provided?.[key] ?? defaults[key];
      if (!values) return template;
      return template.replace(/\{(\w+)\}/g, (match, name: string) => {
        const value = values[name];
        if (value === undefined) return match;
        return typeof value === "number" ? formatNumber(value, locale) : value;
      });
    },
    [defaults, stableLabels, locale, provided],
  );
}

// ---- inlined from components/charts/xy/messages.ts ----
/**
 * Strings shared by LineChart, BarChart and Sparkline. English defaults;
 * override per instance through each chart's `labels`, or app-wide with
 * `LocaleProvider` under the `xyChart` namespace.
 */
export const xyChartMessages = {
  noData: "No data",
  /** Inline value for a missing sample in spoken text. */
  missing: "no data",
  dataCaption: "{label} data",
  category: "Category",
  total: "Total",
  series: "Series",
  seriesValue: "{name} {value}",
  totalValue: "Total {value}",
};

export type XYChartMessages = typeof xyChartMessages;

export type XYChartT = ReturnType<typeof useMessages<XYChartMessages>>;

// ---- inlined from components/charts/xy/model.ts ----
export interface XYSeries {
  /** Stable, unique identity. Keep it when updating values so marks morph in place. */
  id: string;
  /** Series name shown in the legend, tooltip and data table. */
  name: string;
  /** Any CSS color, including theme variables. */
  color: string;
  /** Values aligned with categories. Missing or non-finite values leave a gap. */
  values: readonly (number | null)[];
}

export type XYRow = Omit<XYSeries, "values"> & { values: (number | null)[] };

/** First of repeated series and category ids wins. Invalid values become gaps, never zeros. */
export function normalizeXY(
  series: readonly XYSeries[],
  categories: readonly string[],
  { nonnegative = false }: { nonnegative?: boolean } = {},
) {
  const columns: { id: string; source: number }[] = [];
  const seenColumns = new Set<string>();
  categories.forEach((id, source) => {
    if (seenColumns.has(id)) return;
    seenColumns.add(id);
    columns.push({ id, source });
  });
  const seenRows = new Set<string>();
  const rows: XYRow[] = [];
  for (const { values, ...row } of series) {
    if (seenRows.has(row.id)) continue;
    seenRows.add(row.id);
    rows.push({
      ...row,
      values: columns.map(({ source }) => {
        const value = values[source];
        return typeof value === "number" && Number.isFinite(value) && (!nonnegative || value >= 0)
          ? value
          : null;
      }),
    });
  }
  return { rows, categories: columns.map((column) => column.id) };
}

// ---- inlined from components/charts/xy/path.ts ----
export type XYCurve = "monotone" | "linear" | "step";
export type XYPathPoint = { x: number; y: number } | null;

const f = (value: number) => Math.round(value * 100) / 100;

/** Contiguous runs. A gap in the data is a gap in the line, never an interpolation. */
function runs(points: readonly XYPathPoint[]) {
  const out: { x: number; y: number }[][] = [];
  let run: { x: number; y: number }[] = [];
  for (const point of points) {
    if (point) run.push(point);
    else if (run.length) {
      out.push(run);
      run = [];
    }
  }
  if (run.length) out.push(run);
  return out;
}

// Monotone cubic interpolation (Fritsch–Carlson): smooth, but it never
// overshoots a local peak or dips below a local trough the data doesn't have.
function tangents(run: { x: number; y: number }[]) {
  const n = run.length;
  const t = new Array<number>(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const h0 = run[i].x - run[i - 1].x;
    const h1 = run[i + 1].x - run[i].x;
    const s0 = h0 ? (run[i].y - run[i - 1].y) / h0 : 0;
    const s1 = h1 ? (run[i + 1].y - run[i].y) / h1 : 0;
    const p = h0 + h1 ? (s0 * h1 + s1 * h0) / (h0 + h1) : 0;
    t[i] = (Math.sign(s0) + Math.sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p));
  }
  const end = (a: number, b: number, neighbour: number) => {
    const h = run[b].x - run[a].x;
    return h ? (3 * (run[b].y - run[a].y)) / h / 2 - neighbour / 2 : neighbour;
  };
  t[0] = end(0, 1, t[1]);
  t[n - 1] = end(n - 2, n - 1, t[n - 2]);
  return t;
}

function segment(run: { x: number; y: number }[], curve: XYCurve) {
  const [first, ...rest] = run;
  let d = `M${f(first.x)},${f(first.y)}`;
  // A lone sample draws as a dot with a round line cap.
  if (!rest.length) return `${d}h0`;
  if (curve === "linear" || run.length === 2) {
    for (const p of rest) d += `L${f(p.x)},${f(p.y)}`;
    return d;
  }
  if (curve === "step") {
    for (let i = 1; i < run.length; i++) {
      const mid = (run[i - 1].x + run[i].x) / 2;
      d += `H${f(mid)}V${f(run[i].y)}`;
    }
    return `${d}H${f(run[run.length - 1].x)}`;
  }
  const t = tangents(run);
  for (let i = 1; i < run.length; i++) {
    const a = run[i - 1];
    const b = run[i];
    const dx = (b.x - a.x) / 3;
    d += `C${f(a.x + dx)},${f(a.y + dx * t[i - 1])},${f(b.x - dx)},${f(b.y - dx * t[i])},${f(b.x)},${f(b.y)}`;
  }
  return d;
}

export function linePath(points: readonly XYPathPoint[], curve: XYCurve = "monotone") {
  return runs(points)
    .map((run) => segment(run, curve))
    .join("");
}

/** Close each run down to the baseline. Lone samples have no area to fill. */
export function areaPath(
  points: readonly XYPathPoint[],
  baseline: number,
  curve: XYCurve = "monotone",
) {
  return runs(points)
    .filter((run) => run.length > 1)
    .map(
      (run) =>
        `${segment(run, curve)}L${f(run[run.length - 1].x)},${f(baseline)}L${f(run[0].x)},${f(baseline)}Z`,
    )
    .join("");
}

// ---- inlined from components/charts/xy/scale.ts ----
export interface XYDomain {
  min: number;
  max: number;
  ticks: number[];
}

const tidy = (value: number) => Number(value.toPrecision(12));

function niceStep(raw: number) {
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  return (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * power;
}

/** Round a value range out to human tick steps (1, 2, 5 × 10ⁿ). */
export function niceDomain(
  values: readonly number[],
  { includeZero = false, count = 4, fixed }: {
    includeZero?: boolean;
    count?: number;
    fixed?: readonly [number, number];
  } = {},
): XYDomain {
  let min = fixed?.[0] ?? (values.length ? Math.min(...values) : 0);
  let max = fixed?.[1] ?? (values.length ? Math.max(...values) : 1);
  if (includeZero && !fixed) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  if (min === max) {
    if (min === 0) max = 1;
    else if (includeZero && min > 0) min = 0;
    else {
      const pad = Math.abs(min) * 0.1;
      min -= pad;
      max += pad;
    }
  }
  const step = niceStep((max - min) / count);
  const lo = fixed ? min : tidy(Math.floor(min / step) * step);
  const hi = fixed ? max : tidy(Math.ceil(max / step) * step);
  const ticks: number[] = [];
  for (let tick = Math.ceil(lo / step) * step; tick <= hi + step / 1e6; tick += step)
    ticks.push(tidy(tick));
  return { min: lo, max: hi, ticks };
}

/** Show every nth label so neighbours never overlap. */
export function labelStride(count: number, length: number, minGap = 64) {
  if (count <= 1 || length <= 0) return 1;
  return Math.max(1, Math.ceil((count * minGap) / length));
}

// ---- inlined from lib/hooks/use-controllable.ts ----
/**
 * A value that is controlled when `value` is defined and uncontrolled
 * otherwise. Returns the current value, a setter whose identity never changes,
 * and the raw internal setter for callers that resolve state during render.
 *
 * The setter calls `onChange` only when the value actually changes, so a
 * consumer is never told about a no-op.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) {
  const [internal, setInternal] = useState(defaultValue);
  const latest = useRef({ value, internal, onChange });
  useLayoutEffect(() => {
    latest.current = { value, internal, onChange };
  });
  const set = useCallback((next: T) => {
    const current = latest.current;
    if (current.value === undefined) setInternal(next);
    if ((current.value === undefined ? current.internal : current.value) !== next)
      current.onChange?.(next);
  }, []);
  return [value === undefined ? internal : value, set, setInternal] as const;
}

// ---- inlined from components/charts/xy/use-inspection.ts ----

/**
 * The inspected category is held by id and resolved during render, so a
 * category that leaves the data clears the cursor instead of landing on a
 * neighbour, and one that comes back cannot revive it.
 */
export function useInspection({
  ids,
  activeId,
  defaultActiveId = null,
  onActiveChange,
}: {
  ids: readonly string[];
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
}) {
  const [requested, setActive, setInternal] = useControllable(
    activeId,
    defaultActiveId,
    onActiveChange,
  );
  if (activeId === undefined && requested !== null && !ids.includes(requested)) setInternal(null);
  const activeIndex = requested === null ? -1 : ids.indexOf(requested);
  const [open, setOpen] = useState(false);
  // A finger on the plot: inspection marks follow it directly instead of gliding.
  const [touching, setTouching] = useState(false);
  const plotRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  return {
    activeId: activeIndex >= 0 ? requested : null,
    activeIndex,
    setActive,
    open,
    setOpen,
    touching,
    setTouching,
    plotRef,
    tooltipId,
  };
}

// ---- inlined from components/charts/line-chart/context.tsx ----
/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const lineChartMessages = {
  label: "Line chart",
  loading: "Loading data",
  loadingStatus: "Loading",
  inspect: "{label}: inspect values",
};

export type LineChartMessages = typeof lineChartMessages;

export interface LineChartProps extends Omit<ComponentProps<"section">, "children"> {
  /** Lines to draw, each with an id, name, color and values. */
  series: readonly XYSeries[];
  /** Unique x-axis labels in display order. Values align with them by index. */
  categories: readonly string[];
  /** `area` fills each line down to zero with a fading gradient. */
  variant?: "line" | "area";
  /** How points are joined. Default: "monotone" */
  curve?: XYCurve;
  /** Fixed value-axis bounds. Defaults to rounded bounds around the visible series. */
  domain?: readonly [number, number];
  /** Inspected category, by label. */
  activeId?: string | null;
  /** The initially inspected category when uncontrolled. */
  defaultActiveId?: string | null;
  /** Called with the category label, or `null`, when the inspected category changes. */
  onActiveChange?: (id: string | null) => void;
  /** Series ids hidden through the legend. */
  hiddenSeries?: readonly string[];
  /** Series ids hidden at first when uncontrolled. Default: [] */
  defaultHiddenSeries?: readonly string[];
  /** Called with the hidden series ids when the legend toggles a series. */
  onHiddenSeriesChange?: (ids: readonly string[]) => void;
  /** Formats values in the tooltip and inspector. Defaults to up to 2 decimals. */
  formatValue?: (value: number) => string;
  /** Axis tick labels. Defaults to compact notation (1.2K). */
  formatTick?: (value: number) => string;
  /** Accessible name for the chart. Default: "Line chart" */
  label?: string;
  /**
   * `loading` hides the lines behind a pulsing placeholder until your data
   * arrives; switching to `ready` hands off to the draw-in. Keep one chart
   * mounted across both states.
   */
  status?: "ready" | "loading";
  /** Shown over the placeholder while loading. An empty string hides it. */
  loadingLabel?: string;
  /** Override any built-in string, including the shared `xyChart` ones. */
  labels?: Partial<LineChartMessages & XYChartMessages>;
  children?: ReactNode;
}

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const NONE: readonly string[] = [];

export function useLineChartModel({
  series,
  categories,
  variant = "line",
  curve = "monotone",
  domain: fixedDomain,
  activeId,
  defaultActiveId,
  onActiveChange,
  hiddenSeries,
  defaultHiddenSeries = NONE,
  onHiddenSeriesChange,
  formatValue = (value) => number.format(value),
  formatTick = (value) => compact.format(value),
  label,
  status = "ready",
  loadingLabel,
  labels,
}: Omit<LineChartProps, "children">) {
  const t = useMessages<LineChartMessages>("lineChart", lineChartMessages, labels);
  const xy = useMessages<XYChartMessages>("xyChart", xyChartMessages, labels);
  // The plot area hosts the tooltip panel, and its measured size places it.
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const [geometry, setGeometry] = useState({ width: 0, height: 0 });
  const data = useMemo(() => normalizeXY(series, categories), [series, categories]);
  const [hidden, setHidden] = useControllable(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const visibleRows = data.rows.filter((row) => !hidden.includes(row.id));
  const [hovered, setHovered] = useState<string | null>(null);
  const highlight = visibleRows.some((row) => row.id === hovered) ? hovered : null;
  // Hiding a series rescales the axis to what is left, and every mark springs there.
  const domain = niceDomain(
    visibleRows.flatMap((row) => row.values.filter((value): value is number => value !== null)),
    { includeZero: variant === "area", fixed: fixedDomain },
  );
  const inspection = useInspection({
    ids: data.categories,
    activeId,
    defaultActiveId,
    onActiveChange,
  });
  return {
    ...data,
    ...inspection,
    visibleRows,
    hidden,
    toggle: (id: string) =>
      setHidden(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]),
    highlight,
    setHovered,
    domain,
    variant,
    curve,
    formatValue,
    formatTick,
    label: label ?? t("label"),
    status,
    loading: status === "loading",
    loadingLabel: loadingLabel ?? t("loading"),
    t,
    xy,
    overlay,
    setOverlay,
    geometry,
    setGeometry,
    reduce: useReducedMotion() ?? false,
    canHover: useHoverCapable(),
  };
}

export type LineChartModel = ReturnType<typeof useLineChartModel>;

export const LineChartContext = createContext<LineChartModel | null>(null);

export function useLineChart() {
  const context = useContext(LineChartContext);
  if (!context) throw new Error("Line chart parts must be rendered inside LineChart.");
  return context;
}

// ---- inlined from components/charts/xy/legend.tsx ----
export interface XYLegendProps {
  rows: readonly XYRow[];
  hidden: readonly string[];
  onToggle: (id: string) => void;
  onHover: (id: string | null) => void;
  canHover: boolean;
  label: string;
  className?: string;
}

/** Each entry is a toggle: pressed means the series is drawn. */
export function XYLegend({
  rows,
  hidden,
  onToggle,
  onHover,
  canHover,
  label,
  className,
}: XYLegendProps) {
  return (
    <ul
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-x-1 gap-y-1 text-xs", className)}
    >
      {rows.map((row) => {
        const shown = !hidden.includes(row.id);
        return (
          <li key={row.id}>
            <button
              type="button"
              aria-pressed={shown}
              onClick={() => onToggle(row.id)}
              onPointerEnter={() => {
                if (canHover && shown) onHover(row.id);
              }}
              onPointerLeave={() => onHover(null)}
              onFocus={() => {
                if (shown) onHover(row.id);
              }}
              onBlur={() => onHover(null)}
              className={cn(
                "flex min-h-9 items-center gap-2 rounded-md px-2 text-muted-foreground transition-[color,opacity] duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                !shown && "opacity-50",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-2.5 shrink-0 rounded-full border-2 transition-colors duration-150",
                )}
                style={{ borderColor: row.color, backgroundColor: shown ? row.color : "transparent" }}
              />
              <span className={cn(!shown && "line-through decoration-muted-foreground/60")}>
                {row.name}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ---- inlined from components/charts/line-chart/legend.tsx ----
export interface LineChartLegendProps {
  /** Classes merged onto the legend element. */
  className?: string;
}

/** Toggle a series to hide it; the axis rescales to what is left. */
export function LineChartLegend({ className }: LineChartLegendProps) {
  const { rows, hidden, toggle, setHovered, canHover, xy } = useLineChart();
  return (
    <XYLegend
      rows={rows}
      hidden={hidden}
      onToggle={toggle}
      onHover={setHovered}
      canHover={canHover}
      label={xy("series")}
      className={className}
    />
  );
}

// ---- inlined from lib/text-shimmer.ts ----
// The reduced-motion rule travels with the component. The site's globals.css calms CSS
// animation globally, but the registry bundles imports only, so an installed
// copy never receives that reset.
//
// `!important` because the sweep is an inline style, which outranks a plain rule
// in a media query. It selects a marker class carried by TEXT_SHIMMER_CLASS_NAME
// so it also reaches consumers that build their own span out of these exports.
export const TEXT_SHIMMER_KEYFRAMES =
  "@keyframes beui-text-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}" +
  "@media (prefers-reduced-motion: reduce){.beui-text-shimmer{animation:none !important}}";

export const TEXT_SHIMMER_CLASS_NAME =
  "beui-text-shimmer bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,var(--muted-foreground)_30%,var(--foreground)_50%,var(--muted-foreground)_70%)]";

/**
 * Only the moving highlight band, transparent elsewhere. Laid over text drawn
 * in pieces (a letter cascade), so one band sweeps the whole phrase instead
 * of every piece carrying, and flashing, its own gradient.
 */
export const TEXT_SHIMMER_HIGHLIGHT_CLASS_NAME =
  "beui-text-shimmer bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,transparent_30%,var(--foreground)_50%,transparent_70%)]";

export function textShimmerStyle(duration: number): CSSProperties {
  return {
    animation: `beui-text-shimmer ${duration}s linear infinite`,
  };
}

// ---- inlined from components/motion/text-shimmer.tsx ----
export interface TextShimmerProps {
  children: ReactNode;
  /** Element to render the text as. Default: "span" */
  as?: ElementType;
  /** Length of one shimmer sweep (s). Default: 2.5 */
  duration?: number;
  /** Classes merged onto the text element. */
  className?: string;
}

export function TextShimmer({ children, as: Comp = "span", duration = 2.5, className }: TextShimmerProps) {
  return (
    <>
      <style>
        {TEXT_SHIMMER_KEYFRAMES}
      </style>
      <Comp
        style={textShimmerStyle(duration)}
        className={cn(
          "inline-block",
          TEXT_SHIMMER_CLASS_NAME,
          className,
        )}
      >
        {children}
      </Comp>
    </>
  );
}

// ---- inlined from lib/ease.ts ----
// Shared motion tokens. Easing curves mirror the CSS custom properties in
// globals.css; springs are the canonical physics used across components.
// Strong custom variants - defaults like `ease-in`/`ease-out` feel weak.

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
/** Accelerating curve for things that fall (a dropped ball, a toppled block). Not for UI entrances. */
export const EASE_IN = [0.55, 0, 1, 0.45] as const;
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

/** Content swaps - label/icon slots trading places inside a control. */
export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;

/** Overlay panel entrances - modals and sheets summoned by pointer. */
export const SPRING_PANEL = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
} as const;

/** Shared-layout glides - pills, indicators and panels morphing between positions. */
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

/** Dragged handles and fills (sliders) - critically damped `useSpring` config,
 * so the value follows the pointer butterily and never rebounds off an end. */
export const SPRING_GLIDE = {
  stiffness: 700,
  damping: 50,
  mass: 0.5,
} as const;

/** Shared-surface morphs: a trigger growing into its panel and back on one
 * weighted spring, so opening and closing travel the same path. */
export const SPRING_MORPH = {
  type: "spring",
  duration: 0.5,
  bounce: 0.22,
} as const;

// ---- inlined from components/charts/xy/axis.tsx ----
const FADE = { duration: 0.16, ease: EASE_OUT } as const;
const EXIT = { opacity: 0, transition: { duration: 0.1, ease: EASE_OUT } } as const;

/**
 * Value gridlines keyed by tick value: a tick that survives a rescale glides to
 * its new position, new ticks fade in where they belong, old ones fade out.
 */
export function XYGridLines({
  ticks,
  position,
  axis,
  from,
  to,
  reduce,
}: {
  ticks: readonly number[];
  position: (value: number) => number;
  /** `y` draws horizontal lines at y positions; `x` vertical lines at x positions. */
  axis: "x" | "y";
  from: number;
  to: number;
  reduce: boolean;
}) {
  return (
    <AnimatePresence initial={false}>
      {ticks.map((tick) => {
        const at = { [axis]: position(tick) };
        return (
          <motion.line
            key={tick}
            {...(axis === "y" ? { x1: from, x2: to, y1: 0, y2: 0 } : { y1: from, y2: to, x1: 0, x2: 0 })}
            // Border tokens are tuned for card edges and vanish as thin rules on a plot.
            stroke="currentColor"
            strokeOpacity={tick === 0 ? 0.3 : 0.12}
            className="text-muted-foreground"
            initial={{ opacity: 0, ...at }}
            animate={{ opacity: 1, ...at }}
            exit={EXIT}
            transition={{ opacity: FADE, default: reduce ? { duration: 0 } : SPRING_LAYOUT }}
          />
        );
      })}
    </AnimatePresence>
  );
}

export function XYTickLabels({
  ticks,
  position,
  axis,
  format,
  reduce,
  offset,
}: {
  ticks: readonly number[];
  position: (value: number) => number;
  /** `y` stacks labels in a left gutter; `x` lines them up under the plot. */
  axis: "x" | "y";
  format: (value: number) => string;
  reduce: boolean;
  /** Gutter width for `y`, or the top edge of the label row for `x`, in px. */
  offset: number;
}) {
  return (
    <AnimatePresence initial={false}>
      {ticks.map((tick) => {
        const at = { [axis]: position(tick) };
        return (
          <motion.span
            key={tick}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 font-mono text-[11px] whitespace-nowrap text-muted-foreground tabular-nums"
            style={axis === "y" ? { width: offset - 8 } : { top: offset }}
            initial={{ opacity: 0, ...at }}
            animate={{ opacity: 1, ...at }}
            exit={EXIT}
            transition={{ opacity: FADE, default: reduce ? { duration: 0 } : SPRING_LAYOUT }}
          >
            <span
              className={
                axis === "y" ? "block -translate-y-1/2 text-right" : "block -translate-x-1/2"
              }
            >
              {format(tick)}
            </span>
          </motion.span>
        );
      })}
    </AnimatePresence>
  );
}

// ---- inlined from components/charts/xy/inspector.tsx ----
export interface XYInspectorProps {
  count: number;
  activeIndex: number;
  onActive: (index: number) => void;
  /** Accessible name of the slider. */
  label: string;
  valueText: (index: number) => string;
  /** `point` snaps to the nearest sample (lines); `band` to the slot under the pointer (bars). */
  mode: "point" | "band";
  /** `vertical` reads categories top to bottom, for horizontal bars. */
  orientation?: "horizontal" | "vertical";
  open: boolean;
  setOpen: (open: boolean) => void;
  tooltipId?: string;
  canHover: boolean;
  /** Reports a touch drag starting and ending, so marks can track the finger 1:1. */
  onTouchChange?: (touching: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * One invisible native range over the plot: a single tab stop for keyboard and
 * assistive technology, with pointer hit testing that matches the drawn marks.
 */
export function XYInspector({
  count,
  activeIndex,
  onActive,
  label,
  valueText,
  mode,
  orientation = "horizontal",
  open,
  setOpen,
  tooltipId,
  canHover,
  onTouchChange,
  className,
  style,
}: XYInspectorProps) {
  const pointerDriven = useRef(false);
  const focused = useRef(false);
  // Focus from a mouse click is incidental: it must not pin the tooltip open
  // once the pointer leaves. Focus from the keyboard (or keys pressed after a
  // click) is deliberate and keeps it open until blur or Escape.
  const mouseFocus = useRef(false);
  const last = useRef<number | null>(null);
  const index = activeIndex >= 0 ? activeIndex : count - 1;
  const vertical = orientation === "vertical";
  const inspectPointer = (event: PointerEvent<HTMLInputElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const length = vertical ? bounds.height : bounds.width;
    if (!length || !count) return;
    const offset = vertical ? event.clientY - bounds.top : event.clientX - bounds.left;
    const fraction = Math.min(1, Math.max(0, offset / length));
    const next =
      mode === "point"
        ? Math.round(fraction * (count - 1))
        : Math.min(count - 1, Math.floor(fraction * count));
    onActive(next);
    if (last.current !== next) setOpen(true);
    last.current = next;
  };
  const step = (next: number) => {
    onActive(Math.min(count - 1, Math.max(0, next)));
    setOpen(true);
  };
  if (!count) return null;
  return (
    <input
      type="range"
      aria-label={label}
      aria-orientation={orientation}
      min={0}
      max={count - 1}
      step={1}
      value={index}
      aria-valuetext={valueText(index)}
      aria-describedby={open && activeIndex >= 0 ? tooltipId : undefined}
      className={cn("absolute m-0 cursor-crosshair touch-pan-y opacity-0", className)}
      style={style}
      onFocus={() => {
        focused.current = true;
        if (!pointerDriven.current) step(index);
      }}
      onBlur={() => {
        focused.current = false;
        mouseFocus.current = false;
        pointerDriven.current = false;
        setOpen(false);
      }}
      onPointerEnter={(event) => {
        if (canHover && event.pointerType !== "touch") inspectPointer(event);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === "touch" ? event.buttons === 1 : canHover || event.buttons === 1)
          inspectPointer(event);
      }}
      onPointerLeave={(event) => {
        last.current = null;
        // Touch fires a leave after every tap; tap-to-inspect stays open.
        const mouse = event.pointerType !== "touch" && mouseFocus.current;
        if (!focused.current || pointerDriven.current || mouse) setOpen(false);
      }}
      onPointerDown={(event) => {
        pointerDriven.current = true;
        if (event.pointerType === "touch") onTouchChange?.(true);
        else mouseFocus.current = true;
        last.current = null;
        inspectPointer(event);
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch") onTouchChange?.(false);
      }}
      onPointerCancel={(event) => {
        pointerDriven.current = false;
        if (event.pointerType === "touch") onTouchChange?.(false);
        setOpen(false);
      }}
      onClick={() => {
        // Native range changes finish before click. Release the pointer guard
        // so later assistive-technology changes are accepted.
        pointerDriven.current = false;
      }}
      onKeyDown={(event) => {
        pointerDriven.current = false;
        mouseFocus.current = false;
        if (event.key === "Escape") setOpen(false);
        else if (vertical && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
          // Categories read top to bottom, so Down moves down the list.
          event.preventDefault();
          step(index + (event.key === "ArrowDown" ? 1 : -1));
        } else if (
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(
            event.key,
          )
        )
          setOpen(true);
      }}
      onChange={(event) => {
        // Native thumb travel differs from the drawn marks. Pointer hit testing
        // owns pointer gestures; the range owns keyboard and AT input.
        if (pointerDriven.current) return;
        step(Number(event.target.value));
      }}
    />
  );
}

// ---- inlined from components/charts/xy/use-points.ts ----
export type XYAnimatedPoint = { x: MotionValue<number>; y: MotionValue<number> };
export type XYPointTarget = { key: string; x: number; y: number };

/**
 * One spring per coordinate, keyed by identity. Paths, dots and fills read the
 * same values, so a data change morphs every mark together. A resize jumps:
 * the data didn't change, so nothing should appear to move.
 */
export function useAnimatedPoints(targets: XYPointTarget[], reduce: boolean, width: number) {
  const shape = targets.map((target) => target.key).join("\n");
  const create = (previous?: Map<string, XYAnimatedPoint>) =>
    new Map(
      targets.map((target) => [
        target.key,
        previous?.get(target.key) ?? { x: motionValue(target.x), y: motionValue(target.y) },
      ]),
    );
  const [stored, setStored] = useState(() => ({ shape, points: create() }));
  let points = stored.points;
  if (stored.shape !== shape) {
    points = create(stored.points);
    setStored({ shape, points });
  }
  const lastWidth = useRef(width);
  // Hover and focus renders produce the same snapshot, so they never restart a spring.
  const snapshot = JSON.stringify(targets);
  useLayoutEffect(() => {
    const resized = lastWidth.current !== width;
    lastWidth.current = width;
    const next: XYPointTarget[] = JSON.parse(snapshot);
    const controls: ReturnType<typeof animate>[] = [];
    for (const target of next) {
      const point = points.get(target.key);
      if (!point) continue;
      for (const axis of ["x", "y"] as const) {
        if (reduce || resized) point[axis].jump(target[axis]);
        else controls.push(animate(point[axis], target[axis], SPRING_LAYOUT));
      }
    }
    return () => {
      for (const control of controls) control.stop();
    };
  }, [snapshot, reduce, points, width]);
  return points;
}

// ---- inlined from components/charts/xy/use-width.ts ----
export type ElementSize = { width: number; height: number };

/**
 * Keeps `setSize` at `ref`'s rendered size. Zero sizes (a hidden plot) are
 * skipped, and an unchanged size keeps the previous object, so nothing
 * re-renders for a resize that changed nothing.
 */
export function useElementSize(
  ref: RefObject<HTMLElement | null>,
  setSize: Dispatch<SetStateAction<ElementSize>>,
) {
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const { width, height } = node.getBoundingClientRect();
      if (width > 0 && height > 0)
        setSize((size) =>
          size.width === width && size.height === height ? size : { width, height },
        );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, setSize]);
}

/** Pixel geometry keeps dots round and strokes even; nothing renders before the first measure. */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => setWidth(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

// ---- inlined from components/charts/line-chart/plot.tsx ----
/* Lines draw in left to right through a clip the first time the chart scrolls
 * into view, and fade out at both ends of the plot. Every sample is a pair of
 * springs keyed by series and category, so new data, a hidden series or a
 * rescaled axis morph the lines, fills and dots together; a resize snaps.
 *
 * Inspecting glides a crosshair that fades toward its ends, haloed dots, and a
 * pill on the category axis that rolls to the new label while the labels it
 * would cover step aside. Everything right of the crosshair recedes, so the
 * line reads "up to here".
 *
 * While loading, a placeholder line breathes under a travelling highlight.
 * When data arrives it fades away and the real lines draw in.
 *
 * Reduced motion: no draw-in, springs, roll or travelling highlight; values
 * update in place and the placeholder only pulses its opacity. */

/** Left gutter for value labels, in px. */
const AXIS = 44;
const PAD = { top: 12, right: 16, bottom: 8 } as const;
const BASELINE = "baseline";
/** Category labels closer than this to the inspected one hide behind its pill, in px. */
const PILL_CLEAR = 40;
/** How much the line right of the crosshair recedes (mask darkness, 0 to 1). */
const RECEDE = 0.6;
const PLACEHOLDER_SAMPLES = 16;
const pointKey = (series: string, category: string) => JSON.stringify([series, category]);

export interface LineChartPlotProps {
  /** Plot height in px, excluding the category labels. */
  height?: number;
  /** Stroke width of each line, in px. */
  strokeWidth?: number;
  /** Draw horizontal grid lines at the value ticks. Default: true */
  showGrid?: boolean;
  /** Fade lines and fills out toward the left and right edges of the plot. */
  fadeEdges?: boolean;
  /** Classes merged onto the root element. */
  className?: string;
}

export function LineChartPlot({
  height = 288,
  strokeWidth = 2,
  showGrid = true,
  fadeEdges = true,
  className,
}: LineChartPlotProps) {
  const {
    rows,
    categories,
    visibleRows,
    hidden,
    highlight,
    domain,
    variant,
    curve,
    formatValue,
    formatTick,
    label,
    loading,
    loadingLabel,
    activeIndex,
    setActive,
    open,
    setOpen,
    touching,
    setTouching,
    setOverlay,
    setGeometry,
    tooltipId,
    reduce,
    canHover,
    t,
    xy,
  } = useLineChart();
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const id = useId();
  const ids = {
    clip: `${id}-clip`,
    mask: `${id}-mask`,
    edges: `${id}-edges`,
    crosshair: `${id}-crosshair`,
    pulse: `${id}-pulse`,
    band: `${id}-band`,
  };
  const n = categories.length;
  const plotWidth = Math.max(0, width - AXIS - PAD.right);
  const innerHeight = height - PAD.top - PAD.bottom;
  const x = (i: number) => AXIS + (n === 1 ? plotWidth / 2 : (i / (n - 1)) * plotWidth);
  const y = (value: number) =>
    PAD.top + ((domain.max - value) / (domain.max - domain.min || 1)) * innerHeight;
  const baseline = y(Math.min(domain.max, Math.max(domain.min, 0)));

  useLayoutEffect(() => {
    setGeometry((previous) =>
      previous.width === plotWidth && previous.height === innerHeight
        ? previous
        : { width: plotWidth, height: innerHeight },
    );
  }, [plotWidth, innerHeight, setGeometry]);

  const targets: XYPointTarget[] = [];
  if (width > 0) {
    targets.push({ key: BASELINE, x: 0, y: baseline });
    for (const row of rows)
      row.values.forEach((value, i) => {
        if (value !== null)
          targets.push({ key: pointKey(row.id, categories[i]), x: x(i), y: y(value) });
      });
  }
  const points = useAnimatedPoints(targets, reduce, width);

  const active = activeIndex >= 0 && !loading ? activeIndex : null;
  const inspecting = open && active !== null;
  // Roll the pill's label up when moving right and down when moving left.
  const [lastActive, setLastActive] = useState(active);
  const [direction, setDirection] = useState(1);
  if (active !== lastActive) {
    if (active !== null && lastActive !== null) setDirection(active < lastActive ? -1 : 1);
    setLastActive(active);
  }

  if ((!n || !rows.length) && !loading)
    // Same wrapper shape as the plot below, so the measured node survives
    // until data arrives; the width and in-view hooks attach only once.
    return (
      <div className={cn("min-w-0 select-none", className)}>
        <div ref={ref} className="relative w-full" style={{ height }}>
          <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {xy("noData")}
          </p>
        </div>
      </div>
    );

  const activeValues =
    active === null
      ? []
      : visibleRows.flatMap((row) => {
          const value = row.values[active];
          return value === null ? [] : [{ row, value }];
        });
  const stride = labelStride(n, plotWidth, 64);
  const baselinePoint = points.get(BASELINE);
  // Inspection marks glide between samples for a mouse or keys, but under a
  // finger any glide reads as lag, so they track the touch directly.
  const spring: Transition = reduce || touching ? { duration: 0 } : SPRING_LAYOUT;
  const revealed = (inView || reduce) && !loading;
  const fade = plotWidth > 0 ? Math.min(32, plotWidth * 0.08) / plotWidth : 0;
  const crossX = active === null ? AXIS : x(active);

  return (
    <div className={cn("min-w-0 select-none", className)}>
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 ? (
          <>
            <svg
              aria-hidden="true"
              width={width}
              height={height}
              className="absolute inset-0 overflow-visible"
            >
              <defs>
                <clipPath id={ids.clip}>
                  <motion.rect
                    x={0}
                    y={-16}
                    width={width}
                    height={height + 32}
                    style={{ originX: 0 }}
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: revealed || reduce ? 1 : 0 }}
                    // Wait for the placeholder to leave before drawing in, and
                    // collapse only after the lines have faded on the way back.
                    transition={
                      revealed
                        ? { duration: 0.7, ease: EASE_OUT, delay: 0.12 }
                        : { duration: 0, delay: 0.16 }
                    }
                  />
                </clipPath>
                <linearGradient
                  id={ids.edges}
                  gradientUnits="userSpaceOnUse"
                  x1={AXIS}
                  x2={AXIS + plotWidth}
                  y1={0}
                  y2={0}
                >
                  <stop offset={0} stopColor="white" stopOpacity={fadeEdges ? 0 : 1} />
                  <stop offset={fade} stopColor="white" />
                  <stop offset={1 - fade} stopColor="white" />
                  <stop offset={1} stopColor="white" stopOpacity={fadeEdges ? 0 : 1} />
                </linearGradient>
                <mask
                  id={ids.mask}
                  maskUnits="userSpaceOnUse"
                  x={0}
                  y={-16}
                  width={width}
                  height={height + 32}
                >
                  <rect x={0} y={-16} width={width} height={height + 32} fill={`url(#${ids.edges})`} />
                  <motion.rect
                    x={0}
                    y={-16}
                    width={width}
                    height={height + 32}
                    fill="black"
                    initial={{ x: crossX, opacity: 0 }}
                    animate={{ x: crossX, opacity: inspecting ? RECEDE : 0 }}
                    transition={{ x: spring, opacity: { duration: 0.18, ease: EASE_OUT } }}
                  />
                </mask>
                <linearGradient
                  id={ids.crosshair}
                  gradientUnits="userSpaceOnUse"
                  x1={0}
                  x2={0}
                  y1={PAD.top}
                  y2={height - PAD.bottom}
                >
                  <stop offset={0} stopColor="var(--foreground)" stopOpacity={0} />
                  <stop offset={0.25} stopColor="var(--foreground)" stopOpacity={0.35} />
                  <stop offset={0.75} stopColor="var(--foreground)" stopOpacity={0.35} />
                  <stop offset={1} stopColor="var(--foreground)" stopOpacity={0} />
                </linearGradient>
              </defs>
              {showGrid ? (
                <XYGridLines
                  ticks={domain.ticks}
                  position={y}
                  axis="y"
                  from={AXIS}
                  to={AXIS + plotWidth}
                  reduce={reduce}
                />
              ) : null}
              {baselinePoint ? (
                <g mask={`url(#${ids.mask})`}>
                  <motion.g
                    clipPath={`url(#${ids.clip})`}
                    initial={false}
                    animate={{ opacity: loading ? 0 : 1 }}
                    transition={{ duration: 0.15, ease: EASE_OUT }}
                  >
                    {rows.map((row) => (
                      <Series
                        key={row.id}
                        row={row}
                        points={row.values.map((value, i) =>
                          value === null
                            ? null
                            : (points.get(pointKey(row.id, categories[i])) ?? null),
                        )}
                        baseline={baselinePoint.y}
                        curve={curve}
                        area={variant === "area"}
                        // Overlapping fills compound; keep several series from muddying into one slab.
                        fillOpacity={rows.length > 1 ? 0.14 : 0.28}
                        strokeWidth={strokeWidth}
                        hidden={hidden.includes(row.id)}
                        dimmed={highlight !== null && highlight !== row.id}
                      />
                    ))}
                  </motion.g>
                </g>
              ) : null}
              <AnimatePresence>
                {loading ? (
                  <Placeholder
                    key="placeholder"
                    ids={ids}
                    left={AXIS}
                    width={plotWidth}
                    top={PAD.top}
                    height={innerHeight}
                    strokeWidth={strokeWidth}
                    reduce={reduce}
                  />
                ) : null}
              </AnimatePresence>
              {inspecting && active !== null ? (
                <>
                  <motion.line
                    y1={PAD.top}
                    y2={height - PAD.bottom}
                    x1={0}
                    x2={0}
                    stroke={`url(#${ids.crosshair})`}
                    initial={{ x: x(active), opacity: 0 }}
                    animate={{ x: x(active), opacity: 1 }}
                    transition={{ x: spring, opacity: { duration: 0.12 } }}
                  />
                  {activeValues.map(({ row, value }) => (
                    <motion.g
                      key={row.id}
                      initial={{ x: x(active), y: y(value), opacity: 0, scale: 0.5 }}
                      animate={{ x: x(active), y: y(value), opacity: 1, scale: 1 }}
                      transition={{ default: spring, opacity: { duration: 0.12 } }}
                    >
                      <circle r={10} fill={row.color} opacity={0.18} />
                      <circle r={4} fill={row.color} stroke="var(--background)" strokeWidth={2} />
                    </motion.g>
                  ))}
                </>
              ) : null}
            </svg>
            <motion.div
              className="pointer-events-none absolute inset-0"
              initial={false}
              animate={{ opacity: loading ? 0 : 1 }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              <XYTickLabels
                ticks={domain.ticks}
                position={y}
                axis="y"
                format={formatTick}
                reduce={reduce}
                offset={AXIS}
              />
            </motion.div>
          </>
        ) : null}
        <AnimatePresence>
          {loading ? (
            <motion.output
              key="loading"
              className="pointer-events-none absolute flex items-center justify-center text-xs text-muted-foreground"
              style={{ left: AXIS, right: PAD.right, top: PAD.top, bottom: PAD.bottom }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                y: reduce ? 0 : 8,
                transition: { duration: 0.18, ease: EASE_OUT },
              }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              {loadingLabel ? (
                <TextShimmer>{loadingLabel}</TextShimmer>
              ) : (
                <span className="sr-only">{t("loadingStatus")}</span>
              )}
            </motion.output>
          ) : null}
        </AnimatePresence>
        <div
          ref={setOverlay}
          className="absolute rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring"
          style={{ left: AXIS, right: PAD.right, top: PAD.top, bottom: PAD.bottom }}
        >
          {loading ? null : (
            <XYInspector
              count={n}
              activeIndex={activeIndex}
              onActive={(i) => setActive(categories[i])}
              label={t("inspect", { label })}
              valueText={(i) =>
                [
                  categories[i],
                  ...visibleRows.map((row) => {
                    const value = row.values[i];
                    return xy("seriesValue", {
                      name: row.name,
                      value: value === null ? xy("missing") : formatValue(value),
                    });
                  }),
                ].join(". ")
              }
              mode="point"
              open={open}
              setOpen={setOpen}
              onTouchChange={setTouching}
              tooltipId={tooltipId}
              canHover={canHover}
              className="inset-0 size-full"
            />
          )}
        </div>
      </div>
      <motion.div
        aria-hidden="true"
        className="relative mt-2 h-5"
        initial={false}
        animate={{ opacity: loading ? 0 : 1 }}
        transition={{ duration: 0.15, ease: EASE_OUT }}
      >
        {width > 0
          ? categories.map((category, i) =>
              (n - 1 - i) % stride === 0 ? (
                <span
                  key={category}
                  className="absolute top-0.5 -translate-x-1/2 text-[11px] whitespace-nowrap text-muted-foreground transition-opacity duration-150"
                  style={{
                    left: x(i),
                    opacity: inspecting && Math.abs(x(i) - crossX) < PILL_CLEAR ? 0 : 1,
                  }}
                >
                  {category}
                </span>
              ) : null,
            )
          : null}
        <AnimatePresence>
          {inspecting && active !== null ? (
            <motion.div
              key="pill"
              className="pointer-events-none absolute top-0 left-0"
              initial={{ x: x(active), opacity: 0 }}
              animate={{ x: x(active), opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1, ease: EASE_OUT } }}
              transition={{ x: spring, opacity: { duration: 0.12 } }}
            >
              <span className="block -translate-x-1/2 overflow-hidden rounded-full bg-primary px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-primary-foreground">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={categories[active]}
                    className="block"
                    initial={{ y: reduce ? 0 : direction * 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: reduce ? 0 : direction * -10, opacity: 0 }}
                    transition={reduce ? { duration: 0.12 } : SPRING_SWAP}
                  >
                    {categories[active]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function Placeholder({
  ids,
  left,
  width,
  top,
  height,
  strokeWidth,
  reduce,
}: {
  ids: { pulse: string; band: string; mask: string };
  left: number;
  width: number;
  top: number;
  height: number;
  strokeWidth: number;
  reduce: boolean;
}) {
  // A calm, slightly rising wave: reads as "a line goes here", not as data.
  const d = linePath(
    Array.from({ length: PLACEHOLDER_SAMPLES }, (_, i) => {
      const t = i / (PLACEHOLDER_SAMPLES - 1);
      return {
        x: left + t * width,
        y: top + height * (0.62 - t * 0.18 + Math.sin(t * Math.PI * 3) * 0.07),
      };
    }),
    "monotone",
  );
  const band = Math.max(80, width * 0.28);
  return (
    <motion.g
      className="text-muted-foreground"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_OUT } }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <defs>
        <linearGradient id={ids.band} x1="0" x2="1" y1="0" y2="0">
          <stop offset={0} stopColor="white" stopOpacity={0} />
          <stop offset={0.5} stopColor="white" />
          <stop offset={1} stopColor="white" stopOpacity={0} />
        </linearGradient>
        <mask id={ids.pulse} maskUnits="userSpaceOnUse" x={left - band} y={0} width={width + band * 2} height={top * 2 + height}>
          <motion.rect
            x={0}
            y={0}
            width={band}
            height={top * 2 + height}
            fill={`url(#${ids.band})`}
            initial={{ x: left - band }}
            animate={{ x: left + width }}
            transition={{ duration: 1.6, ease: EASE_IN_OUT, repeat: Infinity, repeatDelay: 0.35 }}
          />
        </mask>
      </defs>
      {/* Shares the plot's edge fade, so the handoff to real lines keeps its silhouette. */}
      <g mask={`url(#${ids.mask})`}>
        <motion.path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ strokeOpacity: 0.22 }}
          animate={reduce ? { strokeOpacity: [0.22, 0.45, 0.22] } : { strokeOpacity: 0.22 }}
          transition={reduce ? { duration: 1.8, ease: EASE_IN_OUT, repeat: Infinity } : undefined}
        />
        {reduce ? null : (
          <path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.75}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            mask={`url(#${ids.pulse})`}
          />
        )}
      </g>
    </motion.g>
  );
}

function Series({
  row,
  points,
  baseline,
  curve,
  area,
  fillOpacity,
  strokeWidth,
  hidden,
  dimmed,
}: {
  row: XYRow;
  points: (XYAnimatedPoint | null)[];
  baseline: MotionValue<number>;
  curve: XYCurve;
  area: boolean;
  fillOpacity: number;
  strokeWidth: number;
  hidden: boolean;
  dimmed: boolean;
}) {
  const gradientId = useId();
  const values = [baseline, ...points.flatMap((point) => (point ? [point.x, point.y] : []))];
  const read = (coordinates: number[]) => {
    let cursor = 1;
    return points.map((point) =>
      point ? { x: coordinates[cursor++], y: coordinates[cursor++] } : null,
    );
  };
  // SVG geometry has to reshape with the data; no transform of the whole path can express it.
  const line = useTransform(values, (coordinates: number[]) => linePath(read(coordinates), curve));
  const fill = useTransform(values, (coordinates: number[]) =>
    areaPath(read(coordinates), coordinates[0], curve),
  );
  return (
    <motion.g
      initial={false}
      animate={{ opacity: hidden ? 0 : dimmed ? 0.2 : 1 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
    >
      {area ? (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={row.color} stopOpacity={fillOpacity} />
              <stop offset="100%" stopColor={row.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <motion.path d={fill} fill={`url(#${gradientId})`} />
        </>
      ) : null}
      <motion.path
        d={line}
        fill="none"
        stroke={row.color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.g>
  );
}

// ---- inlined from components/motion/tooltip-surface.tsx ----
const ENTER = { duration: 0.18, ease: EASE_OUT };
const EXITTooltipSurface = { duration: 0.12, ease: EASE_OUT };
const INSTANT = { duration: 0 };

/**
 * `custom` is the `instant` flag. An exiting surface reads it from its
 * `AnimatePresence`, so a tooltip replaced by a neighbour vanishes at once
 * even though it has already left the React tree.
 */
const variants = (reduce: boolean): Variants => ({
  closed: (instant = false) => ({
    opacity: 0,
    scale: reduce ? 1 : 0.97,
    transition: instant ? INSTANT : EXITTooltipSurface,
  }),
  open: (instant = false) => ({
    opacity: 1,
    scale: 1,
    transition: instant ? INSTANT : ENTER,
  }),
});

/** Presentation only: the unanimated parent owns measurement and positioning. */
export function TooltipSurface({
  children,
  className,
  ref,
  ready = true,
  instant = false,
  style,
  ...props
}: Omit<ComponentProps<typeof motion.span>, "children"> & {
  children?: ReactNode;
  /** Start the entrance only after the positioning layer has been measured. */
  ready?: boolean;
  /**
   * Appear and disappear without animating: a label opened from the keyboard,
   * or one of a row of tooltips the pointer is moving along.
   */
  instant?: boolean;
  ref?: Ref<HTMLSpanElement>;
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.span
      ref={ref}
      role="tooltip"
      custom={instant}
      variants={variants(reduce)}
      initial="closed"
      animate={ready ? "open" : "closed"}
      exit="closed"
      style={{ transformOrigin: "var(--tooltip-origin, center)", ...style }}
      className={cn(
        "block whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground shadow-[0_8px_24px_-8px_rgb(0_0_0/0.16)]",
        className,
      )}
      {...props}
    >
      {children}
    </motion.span>
  );
}

// ---- inlined from components/motion/number-ticker.tsx ----
export interface NumberTickerProps {
  /** Number to show. Digits roll to it when it changes. */
  value: number;
  /** Digits to pad to (left). */
  pad?: number;
  /**
   * Fraction digits to keep. The value is rounded to this many places before
   * `format` runs (default 0, whole numbers).
   */
  decimals?: number;
  /** Per-digit roll duration in seconds. */
  duration?: number;
  /** Stagger between digits. */
  stagger?: number;
  /** Render only after the element enters the viewport. */
  startOnView?: boolean;
  /** Static text before the number, such as "$". */
  prefix?: string;
  /** Static text after the number, such as "%". */
  suffix?: string;
  /** Add a small blur during digit rolls. */
  blur?: boolean;
  /** Classes merged onto the root element. */
  className?: string;
  /** Classes merged onto each rolling digit. */
  digitClassName?: string;
  /**
   * Insert locale group separators. `true` uses the `LocaleProvider` locale
   * (or the runtime default without one); a BCP 47 tag such as `"de-DE"` pins it.
   */
  locale?: boolean | string;
  /** Custom formatter. Client-only - server components must use `locale` instead. */
  format?: (value: number) => string;
}

const DIGIT_HEIGHT_EM = 1.1;
const DIGITS = Array.from({ length: 10 }, (_, n) => n);

export function NumberTicker({
  value,
  pad,
  decimals = 0,
  duration = 0.9,
  stagger = 0.04,
  startOnView = true,
  prefix,
  suffix,
  blur = false,
  className,
  digitClassName,
  locale,
  format,
}: NumberTickerProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.6 });
  const [armed, setArmed] = useState(!startOnView);
  const { locale: contextLocale } = useLocale();

  useEffect(() => {
    if (startOnView && inView) setArmed(true);
  }, [startOnView, inView]);

  const text = useMemo(() => {
    const places = Math.max(0, Math.floor(decimals));
    const factor = 10 ** places;
    const rounded = Math.round(value * factor) / factor;
    const formatted = format
      ? format(rounded)
      : locale
        ? rounded.toLocaleString(typeof locale === "string" ? locale : contextLocale, {
            minimumFractionDigits: places,
            maximumFractionDigits: places,
          })
        : rounded.toFixed(places);
    return pad ? formatted.padStart(pad, "0") : formatted;
  }, [value, pad, decimals, format, locale, contextLocale]);
  const glyphs = useMemo(() => {
    const chars = text.split("");
    // Key by place value (position from the right): a changing digit keeps its
    // identity and rolls to the new value instead of remounting and replaying
    // from 0. Growing numbers add glyphs on the left without re-keying the
    // ones, tens, hundreds already on screen.
    return chars.map((char, i) => ({ char, id: `g-${chars.length - 1 - i}` }));
  }, [text]);
  const readableText = `${prefix ?? ""}${text}${suffix ?? ""}`;

  // Stagger is an entrance flourish. Once the reveal has played, value
  // changes roll every digit immediately - a per-digit delay on live updates
  // reads as lag.
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (!armed || entered) return;
    const total = (duration + glyphs.length * stagger) * 1000;
    const t = window.setTimeout(() => setEntered(true), total);
    return () => window.clearTimeout(t);
  }, [armed, entered, duration, stagger, glyphs.length]);

  return (
    <span
      ref={containerRef}
      className={cn("inline-flex items-baseline tabular-nums", className)}
    >
      <span className="sr-only">{readableText}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {prefix ? <span>{prefix}</span> : null}
        {glyphs.map(({ char, id }, i) => {
          const isDigit = /\d/.test(char);
          if (!isDigit) {
            return (
              <span key={id} className="inline-block">
                {char}
              </span>
            );
          }
          const digit = Number(char);
          return (
            <Digit
              key={id}
              digit={armed ? digit : 0}
              delay={entered ? 0 : i * stagger}
              duration={duration}
              blur={blur}
              className={digitClassName}
            />
          );
        })}
        {suffix ? <span>{suffix}</span> : null}
      </span>
    </span>
  );
}

function Digit({
  digit,
  delay,
  duration,
  blur,
  className,
}: {
  digit: number;
  delay: number;
  duration: number;
  blur: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const columnRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduce || !blur || !columnRef.current || !Number.isFinite(digit)) {
      return;
    }

    const node = columnRef.current;
    const controls = animate(
      node,
      { filter: ["blur(10px)", "blur(0px)"] },
      {
        duration: Math.min(duration * 0.75, 0.32),
        delay,
        ease: EASE_OUT,
      },
    );

    return () => {
      controls.stop();
      node.style.filter = "blur(0px)";
    };
  }, [blur, delay, digit, duration, reduce]);

  return (
    // The invisible in-flow digit gives the slot a real text baseline so it
    // lines up with surrounding text; clip-path clips the rolling column
    // without moving that baseline the way overflow: hidden would.
    <span
      className={cn(
        "relative inline-block text-center [clip-path:inset(0)]",
        className,
      )}
      style={{
        height: `${DIGIT_HEIGHT_EM}em`,
        lineHeight: `${DIGIT_HEIGHT_EM}em`,
        width: "1ch",
      }}
    >
      <span className="invisible">{digit}</span>
      <motion.span
        ref={columnRef}
        initial={{ y: 0 }}
        animate={{ y: `-${digit * DIGIT_HEIGHT_EM}em` }}
        transition={
          reduce
            ? { duration: 0 }
            : { duration, delay, ease: EASE_OUT }
        }
        className="absolute inset-x-0 top-0 flex flex-col items-center will-change-[transform,filter]"
      >
        {DIGITS.map((n) => (
          <span
            key={n}
            className="flex h-[1.1em] items-center justify-center leading-none"
          >
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

// ---- inlined from components/charts/xy/tooltip-content.tsx ----
export interface XYTooltipRow {
  id: string;
  name: string;
  color: string;
  value: number | null;
}

function Value({ value, format }: { value: number; format: (value: number) => string }) {
  return (
    // Keep the short digit tween when composed inside spring-based Tabs.
    <MotionConfig transition={{ type: "tween" }}>
      <NumberTicker
        value={value}
        // Keep the consumer's exact formatting, including fractions and units.
        format={() => format(value)}
        startOnView={false}
        duration={0.2}
        stagger={0}
        className="whitespace-pre"
      />
    </MotionConfig>
  );
}

export function XYTooltipContent({
  title,
  rows,
  formatValue,
  total,
  compact = false,
  t,
  className,
}: {
  title: string;
  rows: readonly XYTooltipRow[];
  formatValue: (value: number) => string;
  total?: number | null;
  /** Size to the content instead of a fixed panel width, for pointer-following readouts. */
  compact?: boolean;
  t: XYChartT;
  className?: string;
}) {
  return (
    <span className={cn("block max-w-full min-w-0", compact ? "min-w-36" : "w-56", className)}>
      <span className={cn("block text-xs font-medium", compact ? "mb-1.5" : "mb-2")}>{title}</span>
      <span className={cn("grid", compact ? "gap-1" : "gap-1.5")}>
        {rows.map((row) => (
          <span key={row.id} className="flex items-center gap-2 text-[11px]">
            <span
              aria-hidden="true"
              className="h-2.5 w-1 shrink-0 rounded-full"
              style={{ backgroundColor: row.color }}
            />
            <span className="min-w-0 flex-1 truncate pr-3 text-muted-foreground">{row.name}</span>
            <span className="shrink-0 font-mono tabular-nums">
              {row.value === null ? t("noData") : <Value value={row.value} format={formatValue} />}
            </span>
          </span>
        ))}
        {total !== undefined && total !== null ? (
          <span className="mt-0.5 flex items-center gap-2 border-t border-border pt-1.5 text-[11px]">
            <span className="flex-1 text-muted-foreground">{t("total")}</span>
            <span className="font-mono font-medium tabular-nums">
              <Value value={total} format={formatValue} />
            </span>
          </span>
        ) : null}
      </span>
    </span>
  );
}

// ---- inlined from components/charts/line-chart/tooltip.tsx ----
export interface LineChartTooltipData {
  category: string;
  index: number;
  rows: XYTooltipRow[];
}

export interface LineChartTooltipProps {
  children?: ReactNode | ((data: LineChartTooltipData) => ReactNode);
  /** Classes merged onto the tooltip panel. */
  className?: string;
  /**
   * `auto` sits right of the point, flips left near the right edge, and on
   * plots too narrow for either moves above or below the point instead.
   */
  side?: "auto" | "left" | "right";
}

const GAP = 16;
/** The panel may extend this far into the axis gutters beside the plot, in px. */
const BLEED = { left: 40, right: 12 } as const;
// Softer than the crosshair's layout spring on purpose: the panel trails a
// beat behind the point it describes instead of moving rigidly with it.
const FOLLOW = { type: "spring", stiffness: 260, damping: 28, mass: 0.7 } as const;

/**
 * A panel inside the plot that springs after the inspected point, beside its
 * highest visible value, so it never covers the dots it describes.
 */
export function LineChartTooltip({ children, className, side = "auto" }: LineChartTooltipProps) {
  const {
    categories,
    visibleRows,
    domain,
    activeIndex,
    open,
    loading,
    overlay,
    geometry,
    tooltipId,
    formatValue,
    reduce,
    touching,
    xy,
  } = useLineChart();
  const panelRef = useRef<HTMLDivElement>(null);
  // Kept between openings: the panel's size barely changes from one point to the next.
  const [size, setSize] = useState({ width: 224, height: 96 });
  const category = loading ? undefined : categories[activeIndex];
  const visible = open && category !== undefined;
  useLayoutEffect(() => {
    const node = panelRef.current;
    if (!visible || !node) return;
    const update = () =>
      setSize((previous) =>
        previous.width === node.offsetWidth && previous.height === node.offsetHeight
          ? previous
          : { width: node.offsetWidth, height: node.offsetHeight },
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);
  if (!overlay) return null;

  const rows: XYTooltipRow[] = visibleRows.map((row) => ({
    id: row.id,
    name: row.name,
    color: row.color,
    value: row.values[activeIndex] ?? null,
  }));
  const values = rows.flatMap((row) => (row.value === null ? [] : [row.value]));
  const top = values.length ? Math.max(...values) : domain.max;
  const n = categories.length;
  const { width: W, height: H } = geometry;
  const px = (n === 1 ? 0.5 : Math.max(activeIndex, 0) / (n - 1)) * W;
  const py = ((domain.max - top) / (domain.max - domain.min || 1)) * H;
  const minX = -BLEED.left;
  const maxX = W + BLEED.right;
  const fitsRight = px + GAP + size.width <= maxX;
  const fitsLeft = px - GAP - size.width >= minX;
  const placement =
    side === "right" || (side === "auto" && fitsRight)
      ? "right"
      : side === "left" || (side === "auto" && fitsLeft)
        ? "left"
        : py - GAP - size.height >= 0
          ? "above"
          : "below";
  const clampX = (value: number) => Math.min(Math.max(value, minX), maxX - size.width);
  const clampY = (value: number) => Math.min(Math.max(value, -8), Math.max(-8, H + 8 - size.height));
  const position =
    placement === "right"
      ? { x: px + GAP, y: clampY(py - size.height / 2) }
      : placement === "left"
        ? { x: px - GAP - size.width, y: clampY(py - size.height / 2) }
        : {
            x: clampX(px - size.width / 2),
            y: placement === "above" ? py - GAP - size.height : py + GAP,
          };
  const origin = {
    right: "left center",
    left: "right center",
    above: "bottom center",
    below: "top center",
  }[placement];

  return createPortal(
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="tooltip"
          ref={panelRef}
          className="pointer-events-none absolute top-0 left-0 z-10 w-max"
          initial={position}
          animate={position}
          // The trailing follow suits a mouse; under a finger it reads as lag.
          transition={reduce || touching ? { duration: 0 } : FOLLOW}
        >
          <TooltipSurface
            id={tooltipId}
            style={{ "--tooltip-origin": origin } as CSSProperties}
            className={cn("max-w-[min(20rem,calc(100vw-2rem))] py-2", className)}
          >
            {typeof children === "function"
              ? children({ category, index: activeIndex, rows })
              : (children ?? (
                  <XYTooltipContent title={category} rows={rows} formatValue={formatValue} t={xy} />
                ))}
          </TooltipSurface>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    overlay,
  );
}

// ---- inlined from components/charts/xy/data-table.tsx ----
/** Every value stays readable by screen readers without a tab stop per mark. */
export function XYDataTable({
  label,
  rows,
  categories,
  formatValue,
  t,
}: {
  label: string;
  rows: readonly XYRow[];
  categories: readonly string[];
  formatValue: (value: number) => string;
  t: XYChartT;
}) {
  return (
    <div className="sr-only">
      <table>
        <caption>{t("dataCaption", { label })}</caption>
        <thead>
          <tr>
            <th scope="col">{t("category")}</th>
            {rows.map((row) => (
              <th key={row.id} scope="col">
                {row.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((category, i) => (
            <tr key={category}>
              <th scope="row">{category}</th>
              {rows.map((row) => {
                const value = row.values[i];
                return <td key={row.id}>{value === null ? t("noData") : formatValue(value)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Compose Plot, Tooltip and Legend, or omit children for the complete chart. */
export function LineChart({
  series,
  categories,
  variant,
  curve,
  domain,
  activeId,
  defaultActiveId,
  onActiveChange,
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
  formatValue,
  formatTick,
  label,
  status,
  loadingLabel,
  labels,
  children,
  className,
  ...props
}: LineChartProps) {
  const model = useLineChartModel({
    series,
    categories,
    variant,
    curve,
    domain,
    activeId,
    defaultActiveId,
    onActiveChange,
    hiddenSeries,
    defaultHiddenSeries,
    onHiddenSeriesChange,
    formatValue,
    formatTick,
    label,
    status,
    loadingLabel,
    labels,
  });
  return (
    <LineChartContext.Provider value={model}>
      <section
        aria-label={model.label}
        aria-busy={model.loading || undefined}
        {...props}
        data-slot="line-chart"
        className={cn("w-full min-w-0 space-y-3", className)}
      >
        {children === undefined ? (
          <>
            <LineChartPlot />
            <LineChartTooltip />
            {model.rows.length > 1 ? <LineChartLegend /> : null}
          </>
        ) : (
          children
        )}
        {/* Placeholder or stale values are not data yet. */}
        {model.loading ? null : (
          <XYDataTable
            label={model.label}
            rows={model.rows}
            categories={model.categories}
            formatValue={model.formatValue}
            t={model.xy}
          />
        )}
      </section>
    </LineChartContext.Provider>
  );
}

export default LineChart
