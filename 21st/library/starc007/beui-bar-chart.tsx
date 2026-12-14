"use client"

import { cn } from "@/lib/utils"
import { AnimatePresence, MotionConfig, animate, motion, useInView, useIsPresent, useReducedMotion, type Transition, type Variants } from "motion/react"
import { cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ComponentProps, type Dispatch, type PointerEvent, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode, type Ref, type RefObject, type SetStateAction } from "react"
import { createPortal } from "react-dom"
import { arrow as arrowMiddleware, autoUpdate, computePosition, flip, hide, offset, shift, type Placement, type VirtualElement } from "@floating-ui/dom"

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

// ---- inlined from components/charts/bar-chart/context.tsx ----
/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const barChartMessages = {
  label: "Bar chart",
  inspect: "{label}: inspect categories",
};

export type BarChartMessages = typeof barChartMessages;

export interface BarChartProps extends Omit<ComponentProps<"section">, "children"> {
  /** Nonnegative values aligned with categories. Missing or negative values leave a gap. */
  series: readonly XYSeries[];
  /** Unique category labels in display order. */
  categories: readonly string[];
  /** Place series bars side by side or stack them per category. Default: "grouped" */
  layout?: "grouped" | "stacked";
  /** Draw bars upward from the bottom or rightward from the left. Default: "vertical" */
  orientation?: "vertical" | "horizontal";
  /** Order categories by their visible total. Bars glide to their new place when it changes. */
  sort?: "none" | "ascending" | "descending";
  /** Fixed top of the value axis. Defaults to a rounded value above the tallest bar. */
  max?: number;
  /** Inspected category, by label. */
  activeId?: string | null;
  /** The initially inspected category label when uncontrolled. Default: null */
  defaultActiveId?: string | null;
  /** Called with the category label, or null, when the inspected category changes. */
  onActiveChange?: (id: string | null) => void;
  /** Series ids hidden through the legend. */
  hiddenSeries?: readonly string[];
  /** Series ids hidden at first when uncontrolled. Default: [] */
  defaultHiddenSeries?: readonly string[];
  /** Called with the hidden series ids when a legend entry is toggled. */
  onHiddenSeriesChange?: (ids: readonly string[]) => void;
  /** Formats values in the tooltip and data table. Default: up to 2 decimals. */
  formatValue?: (value: number) => string;
  /** Axis tick labels. Defaults to compact notation (1.2K). */
  formatTick?: (value: number) => string;
  /** Accessible name for the chart. Default: "Bar chart" */
  label?: string;
  /** Override any built-in string, including the shared `xyChart` ones. */
  labels?: Partial<BarChartMessages & XYChartMessages>;
  children?: ReactNode;
}

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const NONE: readonly string[] = [];

export function useBarChartModel({
  series,
  categories,
  layout = "grouped",
  orientation = "vertical",
  sort = "none",
  max,
  activeId,
  defaultActiveId,
  onActiveChange,
  hiddenSeries,
  defaultHiddenSeries = NONE,
  onHiddenSeriesChange,
  formatValue = (value) => number.format(value),
  formatTick = (value) => compact.format(value),
  label,
  labels,
}: Omit<BarChartProps, "children">) {
  const t = useMessages<BarChartMessages>("barChart", barChartMessages, labels);
  const xy = useMessages<XYChartMessages>("xyChart", xyChartMessages, labels);
  const data = useMemo(() => normalizeXY(series, categories, { nonnegative: true }), [series, categories]);
  const [hidden, setHidden] = useControllable(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const visibleRows = data.rows.filter((row) => !hidden.includes(row.id));
  const [hovered, setHovered] = useState<string | null>(null);
  const highlight = visibleRows.some((row) => row.id === hovered) ? hovered : null;
  const totals = data.categories.map((_, i) =>
    visibleRows.reduce((sum, row) => sum + (row.values[i] ?? 0), 0),
  );
  // Visual order. Ties keep their given order so equal bars never swap places.
  const order = data.categories.map((_, i) => i);
  if (sort !== "none")
    order.sort((a, b) => (sort === "ascending" ? totals[a] - totals[b] : totals[b] - totals[a]) || a - b);
  const domain = niceDomain(
    layout === "stacked"
      ? totals
      : visibleRows.flatMap((row) => row.values.filter((value): value is number => value !== null)),
    { includeZero: true, fixed: max !== undefined && max > 0 ? [0, max] : undefined },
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
    totals,
    order,
    hidden,
    toggle: (id: string) =>
      setHidden(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]),
    highlight,
    setHovered,
    domain,
    layout,
    orientation,
    formatValue,
    formatTick,
    label: label ?? t("label"),
    t,
    xy,
    reduce: useReducedMotion() ?? false,
    canHover: useHoverCapable(),
  };
}

export type BarChartModel = ReturnType<typeof useBarChartModel>;

export const BarChartContext = createContext<BarChartModel | null>(null);

export function useBarChart() {
  const context = useContext(BarChartContext);
  if (!context) throw new Error("Bar chart parts must be rendered inside BarChart.");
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

// ---- inlined from components/charts/bar-chart/legend.tsx ----
export interface BarChartLegendProps {
  /** Classes merged onto the legend element. */
  className?: string;
}

/** Toggle a series to hide it; its bars collapse and the axis rescales. */
export function BarChartLegend({ className }: BarChartLegendProps) {
  const { rows, hidden, toggle, setHovered, canHover, xy } = useBarChart();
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

// ---- inlined from components/charts/bar-chart/plot.tsx ----
/* Bars grow out of the baseline with a short stagger the first time the chart
 * scrolls into view. Each bar is a unit rect placed with translate and scale,
 * plus a rounded cap that only translates, so value changes animate
 * transforms alone and the corners never stretch. Categories glide to a new
 * rank when sorting reorders them; a hidden series collapses into the
 * baseline while the axis rescales. Reduced motion: no growth, glide or
 * stagger, values update in place. */

/** Gutter for value labels (vertical bars), in px. */
const VALUE_AXIS = 44;
const PAD = { top: 12, right: 12, bottom: 0 } as const;
/** Fraction of each category slot the bars occupy. */
const FILL = 0.7;
const GAP = 3;
const MAX_BAR = 32;
const MAX_STACK = 56;
const RADIUS = 4;
// Collapsing to an exact zero scale can leave a hairline in some browsers.
const NONEPlot = 0.0001;

export interface BarChartPlotProps {
  /** Plot height in px. Horizontal charts default to 36px per category. */
  height?: number;
  /** Width of the category label gutter for horizontal bars, in px. */
  labelWidth?: number;
  /** Draws grid lines at the value axis ticks. Default: true */
  showGrid?: boolean;
  /** Classes merged onto the root element. */
  className?: string;
}

export function BarChartPlot({
  height: heightProp,
  labelWidth = 96,
  showGrid = true,
  className,
}: BarChartPlotProps) {
  const {
    rows,
    categories,
    visibleRows,
    hidden,
    highlight,
    order,
    totals,
    domain,
    layout,
    orientation,
    formatValue,
    formatTick,
    label,
    activeIndex,
    setActive,
    open,
    setOpen,
    touching,
    setTouching,
    plotRef,
    tooltipId,
    reduce,
    canHover,
    t,
    xy,
  } = useBarChart();
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    if (!inView) return;
    const timer = setTimeout(() => setIntro(false), 900);
    return () => clearTimeout(timer);
  }, [inView]);
  const clipId = useId();
  const n = categories.length;
  const vertical = orientation === "vertical";
  const height = heightProp ?? (vertical ? 288 : Math.max(160, n * 36));

  if (!n || !rows.length)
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

  // Band axis runs along categories; value axis along magnitudes.
  const bandStart = vertical ? VALUE_AXIS : 0;
  const bandLength = vertical ? Math.max(0, width - VALUE_AXIS - PAD.right) : height;
  const valueStart = vertical ? height - PAD.bottom : labelWidth;
  const valueLength = vertical
    ? height - PAD.top - PAD.bottom
    : Math.max(0, width - labelWidth - PAD.right * 2);
  const slot = bandLength / n;
  const scale = (value: number) => (value / (domain.max || 1)) * valueLength;
  /** Value to px along the value axis, for gridlines and tick labels. */
  const valueAt = (value: number) => (vertical ? valueStart - scale(value) : valueStart + scale(value));

  const k = Math.max(1, visibleRows.length);
  const grouped = layout === "grouped";
  const thickness = grouped
    ? Math.max(1, Math.min(MAX_BAR, (slot * FILL - (k - 1) * GAP) / k))
    : Math.max(1, Math.min(MAX_STACK, slot * FILL));
  const groupThickness = grouped ? k * thickness + (k - 1) * GAP : thickness;
  const radius = Math.min(RADIUS, thickness / 2);
  const revealed = inView || reduce;
  const spring: Transition = reduce ? { duration: 0 } : SPRING_LAYOUT;
  const activeRank = activeIndex >= 0 ? order.indexOf(activeIndex) : -1;
  const stride = labelStride(n, bandLength, vertical ? 56 : 18);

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
                <clipPath id={clipId}>
                  {/* Caps of short bars would poke through the baseline. */}
                  {vertical ? (
                    <rect x={0} y={-16} width={width} height={valueStart + 16} />
                  ) : (
                    <rect x={valueStart} y={0} width={width} height={height} />
                  )}
                </clipPath>
              </defs>
              {showGrid ? (
                <XYGridLines
                  ticks={domain.ticks}
                  position={valueAt}
                  axis={vertical ? "y" : "x"}
                  from={vertical ? bandStart : 0}
                  to={vertical ? bandStart + bandLength : height}
                  reduce={reduce}
                />
              ) : null}
              {/* A soft band behind the inspected category, the full depth of
                  the plot, gliding between slots. Bars stay at full strength. */}
              <motion.rect
                x={0}
                y={0}
                width={vertical ? slot : valueLength + PAD.right}
                height={vertical ? valueLength : slot}
                rx={4}
                fill="currentColor"
                className="text-foreground"
                initial={false}
                animate={{
                  x: vertical ? bandStart + Math.max(activeRank, 0) * slot : valueStart,
                  y: vertical ? PAD.top : Math.max(activeRank, 0) * slot,
                  opacity: open && activeRank >= 0 ? 0.05 : 0,
                }}
                // The band tracks a finger directly; any glide under touch reads as lag.
                transition={{
                  default: touching ? { duration: 0 } : spring,
                  opacity: { duration: 0.1, ease: EASE_OUT },
                }}
              />
              <g clipPath={`url(#${clipId})`}>
                {order.map((categoryIndex, rank) => {
                  const category = categories[categoryIndex];
                  const delay = intro && !reduce ? Math.min(rank * 0.035, 0.4) : 0;
                  const position = bandStart + rank * slot;
                  let stack = 0;
                  let visibleSlot = 0;
                  const topRow = [...visibleRows].reverse().find((row) => (row.values[categoryIndex] ?? 0) > 0);
                  return (
                    <motion.g
                      key={category}
                      initial={false}
                      animate={{ [vertical ? "x" : "y"]: position }}
                      transition={spring}
                    >
                      {rows.map((row) => {
                        const isHidden = hidden.includes(row.id);
                        const value = isHidden ? 0 : (row.values[categoryIndex] ?? 0);
                        const length = revealed ? scale(value) : 0;
                        const start = grouped || !revealed ? 0 : scale(stack);
                        const offset =
                          (slot - groupThickness) / 2 +
                          (grouped
                            ? (isHidden ? (k - 1) / 2 : visibleSlot) * (thickness + GAP)
                            : 0);
                        if (!isHidden) {
                          stack += value;
                          visibleSlot++;
                        }
                        const capped = grouped || row.id === topRow?.id;
                        const inset = capped ? radius : 0;
                        const bodyLength = Math.max(NONEPlot, length - inset);
                        const end = start + length;
                        const transition: Transition = {
                          default: { ...spring, delay },
                          opacity: { duration: 0.15, ease: EASE_OUT },
                        };
                        const shown = value > 0 && !isHidden;
                        const opacity = highlight !== null && highlight !== row.id ? 0.25 : 1;
                        return (
                          <g key={row.id} fill={row.color}>
                            <motion.rect
                              x={0}
                              y={0}
                              width={vertical ? thickness : 1}
                              height={vertical ? 1 : thickness}
                              style={{ originX: 0, originY: 0 }}
                              initial={false}
                              animate={
                                vertical
                                  ? {
                                      x: offset,
                                      y: valueStart - end + inset,
                                      scaleY: bodyLength,
                                      opacity: shown ? opacity : 0,
                                    }
                                  : {
                                      y: offset,
                                      x: valueStart + start,
                                      scaleX: bodyLength,
                                      opacity: shown ? opacity : 0,
                                    }
                              }
                              transition={transition}
                            />
                            {capped ? (
                              <motion.rect
                                x={0}
                                y={0}
                                width={vertical ? thickness : radius * 2}
                                height={vertical ? radius * 2 : thickness}
                                rx={radius}
                                initial={false}
                                animate={
                                  vertical
                                    ? { x: offset, y: valueStart - end, opacity: shown ? opacity : 0 }
                                    : {
                                        y: offset,
                                        x: valueStart + end - radius * 2,
                                        opacity: shown ? opacity : 0,
                                      }
                                }
                                transition={transition}
                              />
                            ) : null}
                          </g>
                        );
                      })}
                    </motion.g>
                  );
                })}
              </g>
            </svg>
            {vertical ? (
              <XYTickLabels
                ticks={domain.ticks}
                position={valueAt}
                axis="y"
                format={formatTick}
                reduce={reduce}
                offset={VALUE_AXIS}
              />
            ) : (
              order.map((categoryIndex, rank) => (
                <motion.span
                  key={categories[categoryIndex]}
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-0 left-0 truncate pr-3 text-right text-xs text-muted-foreground",
                    rank % stride !== 0 && "invisible",
                  )}
                  style={{ width: labelWidth, lineHeight: `${slot}px` }}
                  initial={false}
                  animate={{ y: rank * slot }}
                  transition={spring}
                >
                  {categories[categoryIndex]}
                </motion.span>
              ))
            )}
          </>
        ) : null}
        <div
          ref={plotRef}
          className="absolute rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring"
          style={
            vertical
              ? { left: bandStart, width: bandLength, top: PAD.top, bottom: PAD.bottom }
              : { left: valueStart, width: valueLength, top: 0, height: bandLength }
          }
        >
          <XYInspector
            count={n}
            activeIndex={activeRank}
            onActive={(rank) => setActive(categories[order[rank]])}
            label={t("inspect", { label })}
            valueText={(rank) => {
              const i = order[rank];
              return [
                categories[i],
                ...visibleRows.map((row) => {
                  const value = row.values[i];
                  return xy("seriesValue", {
                    name: row.name,
                    value: value === null ? xy("missing") : formatValue(value),
                  });
                }),
                ...(layout === "stacked" && visibleRows.length > 1
                  ? [xy("totalValue", { value: formatValue(totals[i]) })]
                  : []),
              ].join(". ");
            }}
            mode="band"
            orientation={vertical ? "horizontal" : "vertical"}
            open={open}
            setOpen={setOpen}
            onTouchChange={setTouching}
            tooltipId={tooltipId}
            canHover={canHover}
            className="inset-0 size-full"
          />
        </div>
      </div>
      <div aria-hidden="true" className="relative mt-2 h-4">
        {width > 0
          ? vertical
            ? order.map((categoryIndex, rank) => (
                <motion.span
                  key={categories[categoryIndex]}
                  className={cn(
                    "absolute top-0 left-0 truncate px-0.5 text-center text-[11px] text-muted-foreground",
                    rank % stride !== 0 && "invisible",
                  )}
                  // Shown labels borrow the slots of the hidden ones around them.
                  style={{ width: slot * stride }}
                  initial={false}
                  animate={{ x: bandStart + (rank + 0.5) * slot - (slot * stride) / 2 }}
                  transition={spring}
                >
                  {categories[categoryIndex]}
                </motion.span>
              ))
            : (
              <XYTickLabels
                ticks={domain.ticks}
                position={valueAt}
                axis="x"
                format={formatTick}
                reduce={reduce}
                offset={0}
              />
            )
          : null}
      </div>
    </div>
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

// ---- inlined from lib/layers.ts ----
/**
 * Every open overlay on the page, innermost last: focus traps, modal scopes
 * and dismissable menus all register here. Overlays have no shared z-order to
 * consult, and a menu inside a drawer portals out of it, so this stack is how
 * they agree on who answers Escape and where focus may go.
 */

export interface Layer {
  /** Whether `target` belongs to this layer for outside presses and focus. */
  contains: (target: Node) => boolean;
  /** True for focus traps and modal scopes, which pull stray focus back. */
  traps?: boolean;
  /** False for a layer that ignores Escape, so the key reaches the one below. */
  escape?: boolean;
}

const stack: Layer[] = [];
// The innermost layer when each Escape began, read before any handler runs,
// so a layer that closes itself mid-event can't hand the key to the one below.
const escapeOwners = new WeakMap<Event, Layer | undefined>();
let listening = false;

function innermostEscapeLayer() {
  for (let index = stack.length - 1; index >= 0; index--) {
    if (stack[index].escape !== false) return stack[index];
  }
  return undefined;
}

function recordEscapeOwner(event: KeyboardEvent) {
  if (event.key === "Escape") escapeOwners.set(event, innermostEscapeLayer());
}

/** Registers an open layer. Call the returned function when it closes. */
export function openLayer(layer: Layer) {
  if (!listening) {
    document.addEventListener("keydown", recordEscapeOwner, true);
    listening = true;
  }
  stack.push(layer);
  return () => {
    const index = stack.indexOf(layer);
    if (index !== -1) stack.splice(index, 1);
  };
}

/** Whether this Escape is `layer`'s to answer: it was innermost when the key went down. */
export function ownsEscape(layer: Layer, event: KeyboardEvent) {
  if (event.defaultPrevented) return false;
  const owner = escapeOwners.has(event)
    ? escapeOwners.get(event)
    : innermostEscapeLayer();
  return owner === layer;
}

/** Whether `target` sits in a layer opened on top of `layer`. */
export function inLayerAbove(layer: Layer, target: Node) {
  const index = stack.indexOf(layer);
  return stack.slice(index + 1).some((above) => above.contains(target));
}

/** Whether a focus trap is open on top of `layer`; stray focus is that one's to pull back. */
export function trapAbove(layer: Layer) {
  const index = stack.indexOf(layer);
  return stack.slice(index + 1).some((above) => above.traps);
}

/**
 * Whether `target` belongs to any open layer other than `layer`. Pass
 * `traps: false` to count only dismissable overlays, not the traps under them.
 */
export function inOtherLayer(layer: Layer, target: Node, { traps = true } = {}) {
  return stack.some(
    (other) => other !== layer && (traps || !other.traps) && other.contains(target),
  );
}

// ---- inlined from lib/hooks/use-dismiss.ts ----
/**
 * What the dismissing gesture does to the control it landed on.
 *
 * `"pass-through"` is the platform norm (native popover light-dismiss): the
 * tap closes the overlay *and* activates whatever was under it. Use
 * `"consume"` where the open overlay sits over or beside controls that would
 * be costly to trigger by accident - the dismissal then swallows the
 * activation too, so the gesture only closes.
 */
export type DismissBehavior = "pass-through" | "consume";

/** What closed the overlay: Escape, a pointerdown outside it, or focus leaving it. */
export type DismissReason = "escape" | "pointer" | "focus";

export interface DismissOptions {
  /** Default `"pass-through"`. */
  behavior?: DismissBehavior;
  /** Dismiss on Escape as well. Default true. */
  escape?: boolean;
  /** Dismiss when focus moves outside, as a combobox does on Tab. Default false. */
  focusOutside?: boolean;
  /**
   * Dismiss on a pointerdown outside. Default true. Turn it off for an overlay
   * whose own backdrop handles presses and only needs Escape and layering.
   */
  outsidePress?: boolean;
  /** Return true for an outside target that should *not* dismiss. */
  ignore?: (target: Element) => boolean;
  /**
   * Element other overlays treat as part of this layer for outside presses
   * and focus traps. When set, the layer uses this element alone.
   * Default: the elements matched by `ref` and `ignore`.
   */
  layerRef?: RefObject<HTMLElement | SVGElement | null>;
}

// preventDefault on pointerdown does not suppress the click that follows, so
// consuming a gesture means swallowing that click itself. The swallower
// deliberately outlives the effect that installed it - the dismissal it
// belongs to has already unmounted or re-rendered by the time the click lands.
// It releases on that click, or on the next gesture if the pointer is dragged
// away and no click ever arrives, so it can never eat a later one. A keydown
// releases it too: a gesture that ends with neither a click nor a cancel would
// otherwise leave it armed, and the click Enter synthesizes on some focused
// control is not the one this dismissal was owed.
function consumeActivation(source: Event) {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    release();
  };
  const restart = (event: Event) => {
    if (event !== source) release();
  };
  const release = () => {
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerdown", restart, true);
    window.removeEventListener("pointercancel", restart, true);
    window.removeEventListener("keydown", release, true);
  };
  window.addEventListener("click", swallow, true);
  window.addEventListener("pointerdown", restart, true);
  window.addEventListener("pointercancel", restart, true);
  window.addEventListener("keydown", release, true);
}

/**
 * Close an open overlay on Escape or a pointerdown outside `ref`. Pass `null`
 * for `ref` when what counts as inside isn't one element, and say so with
 * `ignore` instead.
 *
 * The pointerdown listener is capture-phase: a bubble-phase one is blinded by
 * any handler in between that stops propagation, and an overlay cannot know
 * what it is layered over.
 *
 * Each open dismissal is a layer in `lib/layers.ts`, so only the innermost
 * open overlay answers Escape (a menu inside a drawer closes, the drawer
 * stays), and a drawer's focus trap leaves focus in a menu it portaled out.
 * Pass `layerRef` when other overlays should recognize a different boundary.
 * The hook still uses `ref` and `ignore` for its own dismissal checks.
 */
export function useDismiss(
  open: boolean,
  onDismiss: (reason: DismissReason) => void,
  ref: RefObject<HTMLElement | SVGElement | null> | null,
  {
    behavior = "pass-through",
    escape: dismissOnEscape = true,
    focusOutside = false,
    outsidePress = true,
    ignore,
    layerRef,
  }: DismissOptions = {},
) {
  // Read through refs, so a callback rebuilt each render neither re-binds the
  // listeners nor moves this layer to the top of the stack.
  const dismissRef = useRef(onDismiss);
  const ignoreRef = useRef(ignore);
  useLayoutEffect(() => {
    dismissRef.current = onDismiss;
    ignoreRef.current = ignore;
  });

  useEffect(() => {
    if (!open) return;
    const inside = (target: Node) =>
      Boolean(ref?.current?.contains(target)) ||
      (target instanceof Element && Boolean(ignoreRef.current?.(target)));
    const layer: Layer = {
      contains: layerRef
        ? (target) => Boolean(layerRef.current?.contains(target))
        : inside,
      escape: dismissOnEscape,
    };
    const closeLayer = openLayer(layer);
    const onKey = (event: KeyboardEvent) => {
      if (!dismissOnEscape || event.key !== "Escape" || !ownsEscape(layer, event)) return;
      event.preventDefault();
      dismissRef.current("escape");
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || inside(target)) return;
      // A press in an overlay opened on top of this one (a tooltip or menu
      // portaled to the body) belongs to that overlay, not outside this one.
      if (inLayerAbove(layer, target)) return;
      // Outside this overlay, but inside another open one: the gesture is
      // that overlay's to answer, and swallowing its click from behind would
      // cost the user the control they actually aimed at.
      if (behavior === "consume" && !inOtherLayer(layer, target, { traps: false })) {
        consumeActivation(event);
      }
      dismissRef.current("pointer");
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Node && !inside(target)) dismissRef.current("focus");
    };
    window.addEventListener("keydown", onKey);
    if (outsidePress) window.addEventListener("pointerdown", onPointer, true);
    if (focusOutside) window.addEventListener("focusin", onFocus);
    return () => {
      closeLayer();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("focusin", onFocus);
    };
  }, [open, ref, behavior, dismissOnEscape, focusOutside, outsidePress, layerRef]);
}

// ---- inlined from lib/touch.ts ----
// Shared touch primitives. iOS and iPadOS run their own gestures on top of the
// page - the long-press selection callout and the selection it drags in with
// it - and they win: once the platform claims a touch it cancels ours
// mid-gesture, so a press-and-hold or a drag simply dies. Surfaces that own
// their gesture have to opt out.
//
// What the two classes below cover, precisely:
// - `-webkit-touch-callout: none` stops iOS's long-press callout. WebKit-only:
//   it is not a property other engines have, so it is inert everywhere else.
// - `user-select: none` stops the long-press selection on every engine,
//   Android included, and stops a drag from painting a selection under the
//   cursor. It is inherited, so it reaches every descendant - which is why the
//   two classes differ only in whether they apply it unconditionally.
// What neither covers:
// - Chrome for Android's long-press menu on a link or an image. No CSS
//   suppresses it; a gesture surface that wraps one needs its own
//   `onContextMenu` with `preventDefault()`.
// - The native drag of an `<img>` or `<a>` descendant. `-webkit-user-drag` is
//   not inherited and plain divs and buttons are not drag sources, so setting
//   it on the surface does nothing - the child itself needs `draggable={false}`.

/**
 * Classes for a surface that *is* the control: a thumb, a drum, a stage, a
 * handle, a hold button. Selection is suppressed on every input, because a
 * drag that highlights the control's own label is wrong on a mouse too.
 * Compose with `touch-none` when the surface also owns the scroll axis - leave
 * it off when the page must still scroll from there.
 */
export const TOUCH_GESTURE_CLASS = "select-none [-webkit-touch-callout:none]";

/**
 * The same opt-out for a gesture surface that wraps content the consumer owns:
 * a scroller, a context-menu trigger, a sheet header, a list row. Selection is
 * suppressed only where the platform runs its own press gestures - a coarse
 * pointer - so a mouse user can still select and copy that content. If the
 * gesture itself would paint a selection under the cursor, add `select-none`
 * for the duration of the gesture rather than reaching for
 * `TOUCH_GESTURE_CLASS`.
 *
 * `pointer: coarse` describes the *primary* pointer and nothing else, so a
 * hybrid machine reads it wrong in both directions: a tablet with a mouse
 * plugged in keeps touch as primary and loses mouse selection, and a laptop
 * with a touchscreen keeps the mouse as primary and leaves selection live
 * under a finger. No media query can answer per interaction - the query is
 * about the device, and the question is about the gesture in progress. The
 * default stays here because it is right on the machines that are one thing or
 * the other, and losing a selection is a nuisance; where the miss costs a
 * *gesture* instead, the surface pairs it with `holdSelection` on the press.
 */
export const TOUCH_GESTURE_CONTENT_CLASS =
  "[-webkit-touch-callout:none] pointer-coarse:select-none";

/**
 * Suppress selection on `element` for as long as a gesture is running on it,
 * whatever the primary pointer of the machine happens to be. Returns the
 * release. Inline, so it wins over the class above and is gone again the
 * moment the gesture ends.
 *
 * For the press gestures a native selection would otherwise steal - a
 * long-press that opens a menu. Elsewhere prefer the classes: a surface that
 * takes selection away for the whole session is a surface whose text nobody
 * can copy.
 */
export function holdSelection(element: HTMLElement) {
  element.style.setProperty("user-select", "none");
  element.style.setProperty("-webkit-user-select", "none");
  return () => {
    element.style.removeProperty("user-select");
    element.style.removeProperty("-webkit-user-select");
  };
}

/**
 * Pointer capture, best effort. WebKit throws `NotFoundError` when the pointer
 * is already gone by the time the handler runs - routine on iOS, where the
 * system can claim the touch first - and an uncaught throw takes the rest of
 * the handler, the gesture included, down with it. Touch pointers carry
 * implicit capture anyway, so losing it is never fatal.
 */
export function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Pointer is no longer active - implicit capture still applies on touch.
  }
}

/** Release a capture taken with `capturePointer`, ignoring a stale pointer. */
export function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Capture was already dropped by the browser.
  }
}

/**
 * Whether this event came from a pointer that is *hovering*: not a touch, and
 * not currently pressed. Which input the user is holding right now is not
 * something a device capability can answer - a touchscreen laptop hovers and
 * taps, and iPadOS reports a fine hovering pointer for a finger - so both
 * paths stay live and each handler branches on the event it was given.
 *
 * A pen resting on the glass is making contact, not hovering: `buttons` is the
 * tell, and it sends a pen tap down the same route a finger takes.
 *
 * This answers what an *enter* asks. A leave is the other half of a pair and
 * has to be read against the enter that started it - `useHoverGesture` in
 * `lib/hooks/use-hover-gesture` does that, and hover surfaces should use it
 * rather than asking this question twice.
 */
export const isHoveringPointer = (event: {
  pointerType: string;
  buttons: number;
}) => event.pointerType !== "touch" && event.buttons === 0;

// ---- inlined from lib/hooks/use-hover-gesture.ts ----
interface BoundaryEvent {
  pointerId: number;
  pointerType: string;
  buttons: number;
}

export interface HoverGesture {
  /** True when this enter starts a hover: the pointer arrived resting, not pressing. */
  enter: (event: BoundaryEvent) => boolean;
  /** True when this leave ends a hover that entered as one. */
  leave: (event: BoundaryEvent) => boolean;
}

/**
 * Pairs a surface's enter with its leave, per pointer.
 *
 * `isHoveringPointer` answers the question the *enter* asks - is this pointer
 * resting on the surface or pressing it - and both boundary cases go wrong if
 * the leave is asked the same question again:
 *
 * - A pen with no hover never rests. It arrives in contact, taps, and the spec
 *   then requires its boundary events after `pointerup`, so the leave carries
 *   `buttons: 0` and reads as a mouse gliding off. Hover teardown then undid
 *   the tap - the panel the pen had just opened closed under it.
 * - A mouse pressed on the surface and dragged off leaves with `buttons: 1`.
 *   Skipping teardown there strands the surface open: the release happens
 *   outside, and no second leave ever comes.
 *
 * So the state a hover holds is released by the pointer that took it, whatever
 * the buttons say at the boundary, and a pointer that arrived in contact never
 * took it in the first place. Contact is the exception tracked here, not
 * hover: a leave from a pointer this surface never saw enter - mounted under
 * the cursor, say - still counts, since the alternative is state with no way
 * out.
 */
export function useHoverGesture(): HoverGesture {
  const contact = useRef(new Set<number>());

  return useMemo(
    () => ({
      enter: (event) => {
        if (isHoveringPointer(event)) {
          contact.current.delete(event.pointerId);
          return true;
        }
        contact.current.add(event.pointerId);
        return false;
      },
      leave: (event) => {
        const arrivedInContact = contact.current.delete(event.pointerId);
        return !arrivedInContact && event.pointerType !== "touch";
      },
    }),
    [],
  );
}

// ---- inlined from lib/hooks/use-tap-gesture.ts ----
/** What a pointerdown recorded, read back by the click that ends its gesture. */
export interface TapRecord<S> {
  /** Which input started the gesture. */
  pointerType: string;
  /** What the surface was showing when it started. */
  state: S;
}

export interface TapGesture<S> {
  /** Record the gesture a pointerdown starts, with the state it starts in. */
  start: (event: { pointerType: string }, state: S) => void;
  /** Read the record and clear it. `null` when no pointer is behind this click. */
  take: () => TapRecord<S> | null;
  /** Drop the record: this gesture will never spend it on a click. */
  drop: () => void;
}

/**
 * The pointer gesture behind a click, recorded where the click cannot report
 * it. A `click` carries no `pointerType` in the engines that matter, so the
 * `pointerdown` before it is the only thing that says which input activated
 * the control - and whether one did at all, since keyboard activation
 * synthesizes a click with no pointer behind it.
 *
 * State goes in with the record because a click reports that no better: a
 * browser that focuses a control on contact can open the very panel the tap
 * was meant to open, and reading "is it open" at click time then undoes it.
 * What the gesture started against is what it acts on.
 *
 * The record is spent by one click and dropped by everything else, because a
 * record that outlives its gesture is worse than none:
 *
 * - A scroll or an OS gesture takes the touch away - `pointercancel`, no click
 *   ever - and the finger would sit in the record until some later click.
 * - That later click is often `Enter` on a keyboard, which arrives with no
 *   pointerdown of its own and would inherit the abandoned finger. A keydown
 *   is the start of a keyboard activation and never part of a tap, so it drops
 *   the record too.
 *
 * Both ends have to be wired by the surface: `drop` on `onPointerCancel` and
 * on `onKeyDown`.
 */
export function useTapGesture<S>(): TapGesture<S> {
  const record = useRef<TapRecord<S> | null>(null);

  return useMemo(
    () => ({
      start: (event, state) => {
        record.current = { pointerType: event.pointerType, state };
      },
      take: () => {
        const spent = record.current;
        record.current = null;
        return spent;
      },
      drop: () => {
        record.current = null;
      },
    }),
    [],
  );
}

// ---- inlined from lib/merge-refs.ts ----
/** Points a callback or object ref at `value`. */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/** One callback ref that sets every ref it is given. */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) assignRef(ref, node);
  };
}

// ---- inlined from components/motion/tooltip/grace.ts ----
type Point = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };

/**
 * The corridor a pointer may cross between the trigger and the open tooltip
 * without closing it: the convex hull of where it left and the box it is
 * heading for. A fixed timeout either cuts a slow diagonal move short or keeps
 * the label alive after the pointer has plainly gone elsewhere; this follows
 * the path itself.
 */
export function graceArea(exit: Point, target: Box): Point[] {
  // A few pixels either side of the exit point give the corridor some width at
  // its narrow end, so a hand that drifts sideways while it moves stays inside.
  const pad = 5;
  return hull([
    { x: exit.x - pad, y: exit.y - pad },
    { x: exit.x + pad, y: exit.y - pad },
    { x: exit.x - pad, y: exit.y + pad },
    { x: exit.x + pad, y: exit.y + pad },
    { x: target.left, y: target.top },
    { x: target.right, y: target.top },
    { x: target.right, y: target.bottom },
    { x: target.left, y: target.bottom },
  ]);
}

export function inBox(point: Point, box: Box) {
  return (
    point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom
  );
}

export function inPolygon(point: Point, polygon: Point[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

// Monotone chain; the corridor is always convex, so a hull is all it needs.
function hull(points: Point[]) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: Point, a: Point, b: Point) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Point[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Point[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * How the user last reached for the page. A focus that a mouse press caused is
 * not a request to read the label: the pointer is already on the control and
 * hovering showed it. A focus that followed a key - Tab, or a roving arrow key
 * moving focus in script - is the only way a keyboard user sees it at all.
 */
let modality: "keyboard" | "pointer" = "keyboard";
let listeningGrace = false;

export function watchModality() {
  if (listeningGrace || typeof window === "undefined") return;
  listeningGrace = true;
  window.addEventListener("keydown", () => (modality = "keyboard"), true);
  window.addEventListener("pointerdown", () => (modality = "pointer"), true);
}

export function focusFromKeyboard() {
  return modality === "keyboard";
}

// ---- inlined from components/motion/tooltip/use-position.ts ----
export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";
export type TooltipPoint = {
  /** Horizontal position; for `anchorPoint`, a 0 to 1 fraction of the anchor's width. */
  x: number;
  /** Vertical position; for `anchorPoint`, a 0 to 1 fraction of the anchor's height. */
  y: number;
};
export type TooltipAnchor = HTMLElement | SVGElement;

const ORIGIN: Record<TooltipSide, string> = {
  top: "center bottom",
  bottom: "center top",
  left: "right center",
  right: "left center",
};

/** `top` painted over `bottom`, as one opaque colour. Falls back to `top`. */
function blend(top: string, bottom: string) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!context) return top;
  context.fillStyle = bottom;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = top;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  // A see-through background has nothing solid to blend onto.
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : top;
}

/** The arrow element's box, which the arrow middleware centres along the edge. */
const ARROW_SIZE = 12;
/** How far the tip reaches past the border's inner edge. */
const ARROW_REACH = 6;

/**
 * How far a rounded edge has curved in from its straight line at `position`
 * along an edge of `length`, with corners of `radius`. Zero on the straight
 * stretch between the corners.
 */
function curveDepth(position: number, length: number, radius: number) {
  const offset =
    position < radius ? radius - position : position > length - radius ? position - (length - radius) : 0;
  if (offset <= 0) return 0;
  return radius - Math.sqrt(Math.max(radius * radius - offset * offset, 0));
}

/**
 * The arrow's two paths, in the surface's border-box coordinates. Each 45°
 * side runs from the tip until it meets the middle of the surface's border,
 * wherever that is: on a straight stretch, or partway round a pill's curved
 * end. The stroke covers only those two sides, so the border flows straight
 * into them. The fill closes a little inside the surface, hiding the stretch
 * of border the arrow sits on.
 */
function arrowShape({
  side,
  center,
  width,
  height,
  radius,
  border,
}: {
  side: TooltipSide;
  center: number;
  width: number;
  height: number;
  radius: number;
  border: number;
}) {
  const vertical = side === "top" || side === "bottom";
  const length = vertical ? width : height;
  // Work on one edge: `depth` runs inward from the edge's outer line, `along` runs down it.
  const tip = { depth: border - ARROW_REACH, along: center };
  // The border's centre line: the stroke meets it there, so the two line up.
  const line = border / 2;
  // Both sides follow the same rule, so an arrow a pixel off-centre stays symmetric.
  const curved =
    curveDepth(center - ARROW_SIZE / 2, length, radius) > 0 ||
    curveDepth(center + ARROW_SIZE / 2, length, radius) > 0;
  const meet = (direction: -1 | 1) => {
    // On a straight stretch the 45° side meets the border directly.
    if (!curved) {
      for (let t = 0; t <= ARROW_SIZE; t += 0.05) {
        const along = center + direction * t;
        const depth = tip.depth + t;
        if (depth >= line) return { depth, along };
      }
    }
    // On a pill's round end a 45° side passes outside the curve, or meets it
    // at a kink. Run the side tangent to the curve instead, so the border
    // flows into it without a corner.
    const curve = radius - line;
    const centre = { depth: radius, along: direction < 0 ? radius : length - radius };
    const dx = tip.depth - centre.depth;
    const dy = tip.along - centre.along;
    const distance = Math.hypot(dx, dy);
    if (distance <= curve) return { depth: line, along: center + direction * ARROW_REACH };
    const base = Math.atan2(dy, dx);
    const spread = Math.acos(curve / distance);
    const candidates = [base + spread, base - spread].map((angle) => ({
      depth: centre.depth + curve * Math.cos(angle),
      along: centre.along + curve * Math.sin(angle),
    }));
    // The tangent on this side of the tip.
    return direction < 0
      ? candidates[0].along < candidates[1].along
        ? candidates[0]
        : candidates[1]
      : candidates[0].along > candidates[1].along
        ? candidates[0]
        : candidates[1];
  };
  const start = meet(-1);
  const end = meet(1);
  const inside = Math.max(start.depth, end.depth) + border + 1;
  const point = ({ depth, along }: { depth: number; along: number }) => {
    const [x, y] =
      side === "right"
        ? [depth, along]
        : side === "left"
          ? [width - depth, along]
          : side === "bottom"
            ? [along, depth]
            : [along, height - depth];
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return {
    fill: `M${point(tip)}L${point(start)}L${point({ depth: inside, along: start.along })}L${point({ depth: inside, along: end.along })}L${point(end)}Z`,
    stroke: `M${point(start)}L${point(tip)}L${point(end)}`,
  };
}

/** Position is geometry, not animation. One write per frame, never a spring chasing a pointer. */
export function useTooltipPosition({
  open,
  anchor,
  floatingRef,
  arrowRef,
  anchorPoint,
  followCursor,
  side,
  align,
  sideOffset,
  onDismiss,
  onPosition,
  pointer,
}: {
  open: boolean;
  anchor: TooltipAnchor | null;
  floatingRef: RefObject<HTMLSpanElement | null>;
  arrowRef?: RefObject<SVGSVGElement | null>;
  anchorPoint?: TooltipPoint;
  followCursor: boolean;
  side: TooltipSide;
  align: TooltipAlign;
  sideOffset?: number;
  onDismiss: () => void;
  onPosition: (side: TooltipSide) => void;
  pointer: ReturnType<typeof useTooltipPointer>;
}) {
  const { cursor, onMove } = pointer;
  const preferred: Placement = align === "center" ? side : `${side}-${align}`;
  const cursorSide = useRef<Placement | null>(null);
  useLayoutEffect(() => {
    cursorSide.current = open ? preferred : null;
  }, [open, preferred]);
  const frame = useRef<number | null>(null);
  const version = useRef(0);
  const update = useRef<() => void>(() => {});
  const schedule = useCallback(() => {
    // Invalidate older async calculations as soon as new geometry is requested.
    version.current++;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      update.current();
    });
  }, []);
  useLayoutEffect(() => {
    onMove.current = schedule;
    return () => {
      onMove.current = null;
    };
  }, [onMove, schedule]);
  const pointX = anchorPoint?.x;
  const pointY = anchorPoint?.y;

  // Latest committed inputs are read without recreating observers for every period/content update.
  useLayoutEffect(() => {
    update.current = () => {
      const floating = floatingRef.current;
      if (!open || !anchor || !floating) return;
      const revision = ++version.current;
      const currentCursor = followCursor ? cursor.current : null;
      const virtual = Boolean(currentCursor) || pointX !== undefined || pointY !== undefined;
      const reference: Element | VirtualElement = virtual
        ? {
            contextElement: anchor,
            getBoundingClientRect: () => {
              const rect = anchor.getBoundingClientRect();
              const x = currentCursor?.x ?? rect.left + rect.width * (pointX ?? 0.5);
              const y = currentCursor?.y ?? rect.top + rect.height * (pointY ?? 0.5);
              return { x, y, left: x, right: x, top: y, bottom: y, width: 0, height: 0 };
            },
          }
        : anchor;
      const arrowElement = arrowRef?.current ?? null;
      void computePosition(reference, floating, {
        strategy: "fixed",
        placement: currentCursor ? (cursorSide.current ?? preferred) : preferred,
        middleware: [
          offset(sideOffset ?? (currentCursor ? 12 : 8)),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          ...(arrowElement ? [arrowMiddleware({ element: arrowElement, padding: 10 })] : []),
          // A label left floating over whatever scrolled into its trigger's place
          // describes nothing there. Points inside a chart move with the chart.
          ...(virtual ? [] : [hide({ strategy: "referenceHidden" })]),
        ],
      }).then(({ x, y, placement, middlewareData }) => {
        if (version.current !== revision || !floating.isConnected) return;
        // Hold the chosen side for this hover session. Crossing a flip threshold
        // repeatedly must not bounce the surface above and below the pointer.
        if (currentCursor) cursorSide.current = placement;
        else cursorSide.current = null;
        const placedSide = placement.split("-")[0] as TooltipSide;
        const dpr = window.devicePixelRatio || 1;
        floating.style.transform = `translate3d(${Math.round(x * dpr) / dpr}px, ${Math.round(y * dpr) / dpr}px, 0)`;
        floating.style.setProperty("--tooltip-origin", ORIGIN[placedSide]);
        // A box with no size has no clipped state to report, only a missing layout.
        const box = anchor.getBoundingClientRect();
        const clipped =
          Boolean(middlewareData.hide?.referenceHidden) && (box.width > 0 || box.height > 0);
        floating.style.visibility = clipped ? "hidden" : "visible";
        floating.dataset.placement = placement;
        const surface = arrowElement?.parentElement;
        if (arrowElement && surface) {
          // The middleware centres the 12px arrow box along the edge; its
          // centre is where the tip points. The paths are drawn in the
          // surface's border-box coordinates, so the svg sits at its corner.
          const { x: ax, y: ay } = middlewareData.arrow ?? {};
          const vertical = placedSide === "top" || placedSide === "bottom";
          const width = surface.offsetWidth;
          const height = surface.offsetHeight;
          const along = (vertical ? ax : ay) ?? ((vertical ? width : height) - ARROW_SIZE) / 2;
          const style = getComputedStyle(surface);
          const shape = arrowShape({
            side: placedSide,
            center: along + ARROW_SIZE / 2,
            width,
            height,
            // `rounded-full` resolves to a huge radius; the box clamps it to half its short side.
            radius: Math.min(Number.parseFloat(style.borderTopLeftRadius) || 0, width / 2, height / 2),
            border: surface.clientLeft,
          });
          Object.assign(arrowElement.style, {
            left: `${-surface.clientLeft}px`,
            top: `${-surface.clientTop}px`,
            right: "auto",
            bottom: "auto",
          });
          arrowElement.querySelector("[data-arrow-fill]")?.setAttribute("d", shape.fill);
          arrowElement.querySelector("[data-arrow-stroke]")?.setAttribute("d", shape.stroke);
          // Paint with whatever the surface resolved to, so a restyled tooltip
          // keeps a matching arrow without a second set of classes. A
          // see-through border is drawn over the surface's own background, so
          // the stroke takes that blended colour: half of it sits over the
          // page, and it overlaps the border where the two meet.
          arrowElement.style.setProperty("--tooltip-arrow-fill", style.backgroundColor);
          arrowElement.style.setProperty(
            "--tooltip-arrow-stroke",
            blend(style.borderTopColor, style.backgroundColor),
          );
        }
        onPosition(placedSide);
      });
    };
    if (open) schedule();
  }, [
    open,
    anchor,
    floatingRef,
    arrowRef,
    followCursor,
    pointX,
    pointY,
    preferred,
    sideOffset,
    schedule,
    onPosition,
    cursor,
  ]);

  useLayoutEffect(() => {
    const floating = floatingRef.current;
    if (!open || !anchor || !floating) return;
    const stop = autoUpdate(anchor, floating, schedule);
    const onScroll = () => {
      // A stationary pointer no longer describes the same chart point after scrolling.
      if (followCursor && cursor.current) onDismiss();
    };
    window.addEventListener("scroll", onScroll, true);
    return () => {
      stop();
      window.removeEventListener("scroll", onScroll, true);
      version.current++;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [open, anchor, floatingRef, followCursor, onDismiss, schedule, cursor]);

  useLayoutEffect(
    () => () => {
      version.current++;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );
}

/** Pointer lifetime belongs to the anchor, including the opening delay. */
export function useTooltipPointer(anchor: TooltipAnchor | null, followCursor: boolean) {
  const cursor = useRef<TooltipPoint | null>(null);
  const onMove = useRef<(() => void) | null>(null);
  const pointerFocus = useRef(false);
  useLayoutEffect(() => {
    if (!anchor || !followCursor) return;
    const point = (event: PointerEvent) => {
      if (event.type === "pointermove" && event.pointerType === "touch" && !event.buttons) return;
      cursor.current = { x: event.clientX, y: event.clientY };
      if (event.type === "pointerdown") pointerFocus.current = true;
      onMove.current?.();
    };
    const keyboard = () => {
      cursor.current = null;
      pointerFocus.current = false;
      onMove.current?.();
    };
    const focus = () => {
      if (!pointerFocus.current) cursor.current = null;
      pointerFocus.current = false;
      onMove.current?.();
    };
    const leave = () => {
      cursor.current = null;
    };
    anchor.addEventListener("pointerenter", point as EventListener, { passive: true });
    anchor.addEventListener("pointermove", point as EventListener, { passive: true });
    anchor.addEventListener("pointerdown", point as EventListener, { passive: true });
    anchor.addEventListener("pointerleave", leave);
    anchor.addEventListener("pointercancel", leave);
    anchor.addEventListener("keydown", keyboard);
    anchor.addEventListener("focusin", focus);
    return () => {
      cursor.current = null;
      anchor.removeEventListener("pointerenter", point as EventListener);
      anchor.removeEventListener("pointermove", point as EventListener);
      anchor.removeEventListener("pointerdown", point as EventListener);
      anchor.removeEventListener("pointerleave", leave);
      anchor.removeEventListener("pointercancel", leave);
      anchor.removeEventListener("keydown", keyboard);
      anchor.removeEventListener("focusin", focus);
    };
  }, [anchor, followCursor]);

  return useMemo(() => ({ cursor, onMove }), []);
}

// ---- inlined from components/motion/tooltip/positioner.tsx ----
type PositionProps = Parameters<typeof useTooltipPosition>[0];

/** Readiness lives with the mounted overlay, not a trigger ref's attach/detach cycle. */
export function TooltipPositioner({
  children,
  ...position
}: Omit<PositionProps, "open" | "onPosition"> & {
  children: (ready: boolean, present: boolean, side: TooltipSide) => ReactNode;
}) {
  const present = useIsPresent();
  const [ready, setReady] = useState(false);
  const [side, setSide] = useState<TooltipSide>(position.side);
  const onPosition = useCallback((placed: TooltipSide) => {
    setReady(true);
    setSide(placed);
  }, []);
  useTooltipPosition({ ...position, open: present, onPosition });
  return (
    <span
      ref={position.floatingRef}
      inert={!present}
      aria-hidden={!present || undefined}
      className="pointer-events-none fixed left-0 top-0 z-[9999] w-max"
      style={{ visibility: "hidden", maxWidth: "calc(100vw - 16px)" }}
    >
      {children(ready, present, side)}
    </span>
  );
}

// Each arrow is a 12px box whose base sits on the surface's inner border edge,
// so its fill covers the border beneath it and only the two outer edges stroke.
const ARROW: Record<TooltipSide, { path: string; style: CSSProperties }> = {
  top: { path: "M0 6L6 12L12 6", style: { top: "calc(100% - 6px)" } },
  bottom: { path: "M0 6L6 0L12 6", style: { bottom: "calc(100% - 6px)" } },
  left: { path: "M6 0L12 6L6 12", style: { left: "calc(100% - 6px)" } },
  right: { path: "M6 0L0 6L6 12", style: { right: "calc(100% - 6px)" } },
};

export function TooltipArrow({ side, ref }: { side: TooltipSide; ref: Ref<SVGSVGElement> }) {
  const { path, style } = ARROW[side];
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className="pointer-events-none absolute overflow-visible"
      style={style}
    >
      {/* Redrawn to fit the surface's edge once placed (see arrowShape). */}
      <path data-arrow-fill="" d={`${path}Z`} style={{ fill: "var(--tooltip-arrow-fill, transparent)" }} />
      <path
        data-arrow-stroke=""
        d={path}
        fill="none"
        strokeWidth="1"
        style={{ stroke: "var(--tooltip-arrow-stroke, transparent)" }}
      />
    </svg>
  );
}

// ---- inlined from components/motion/tooltip.tsx ----
export type { TooltipAlign, TooltipSide };

/* -------------------------------------------------------------------------- */
/* Provider                                                                   */
/* -------------------------------------------------------------------------- */

interface TooltipTiming {
  /** Delay before a hover opens a tooltip (ms). */
  delay: number;
  /** Delay before a tooltip closes once the pointer has left it (ms). */
  closeDelay: number;
  /** After one tooltip closes, others open instantly for this long (ms). */
  skipDelay: number;
}

const TimingContext = createContext<TooltipTiming>({ delay: 120, closeDelay: 0, skipDelay: 300 });

export interface TooltipProviderProps extends Partial<TooltipTiming> {
  children: ReactNode;
}

/** Shared timing for every tooltip inside it. Optional: tooltips work without one. */
export function TooltipProvider({ children, ...timing }: TooltipProviderProps) {
  const parent = useContext(TimingContext);
  const { delay = parent.delay, closeDelay = parent.closeDelay, skipDelay = parent.skipDelay } =
    timing;
  const value = useMemo(() => ({ delay, closeDelay, skipDelay }), [delay, closeDelay, skipDelay]);
  return <TimingContext.Provider value={value}>{children}</TimingContext.Provider>;
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

// Moving along a toolbar should feel instant after the first label, and only
// one label may show at a time: a keyboard-focused control and a hovered one
// would otherwise both claim the screen.
let lastClosedAt = 0;
let current: { close: () => void } | null = null;

function isEmpty(content: ReactNode) {
  return content == null || content === false || content === "";
}

interface TooltipContextValue {
  open: boolean;
  /** Show and hide without animating (keyboard focus, a warm toolbar, a replaced label). */
  instant: boolean;
  contentId: string;
  labelId: string;
  asLabel: boolean;
  empty: boolean;
  followCursor: boolean;
  anchor: TooltipAnchor | null;
  /** True when a TooltipTrigger owns the anchor; false for an external `anchorRef`. */
  triggered: boolean;
  floatingRef: RefObject<HTMLSpanElement | null>;
  pointer: ReturnType<typeof useTooltipPointer>;
  setTrigger: (element: TooltipAnchor | null) => void;
  setEmpty: (empty: boolean) => void;
  close: () => void;
  onContentEnter: () => void;
  onContentLeave: (event: ReactPointerEvent) => void;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext(part: string) {
  const context = useContext(TooltipContext);
  if (!context) throw new Error(`${part} must be used inside <Tooltip>`);
  return context;
}

export interface TooltipRootProps {
  children?: ReactNode;
  /** Whether to show the tooltip in controlled use. An inert anchor keeps it hidden. */
  open?: boolean;
  /** Whether the tooltip starts shown when uncontrolled. Default: false */
  defaultOpen?: boolean;
  /** Called when the tooltip requests to show or hide, including when its anchor becomes inert. */
  onOpenChange?: (open: boolean) => void;
  /** Delay before showing on hover (ms). Keyboard focus shows immediately. */
  delay?: number;
  /** Delay before hiding once the pointer has left (ms). */
  closeDelay?: number;
  /** Never show, e.g. while the label it carries is already visible. */
  disabled?: boolean;
  /**
   * Use the tooltip as the trigger's accessible name rather than its
   * description. For icon-only controls whose only label is the tooltip.
   */
  asLabel?: boolean;
  /** Follow real pointer coordinates; keyboard focus still uses the anchor. */
  followCursor?: boolean;
  /** Existing anchor for controlled integrations such as chart cells. */
  anchorRef?: RefObject<TooltipAnchor | null>;
  /** Id of the tooltip surface, for anchors that reference it themselves. */
  id?: string;
}

function TooltipRoot({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delay: delayProp,
  closeDelay: closeDelayProp,
  disabled = false,
  asLabel = false,
  followCursor = false,
  anchorRef,
  id,
  initialEmpty = false,
}: TooltipRootProps & { initialEmpty?: boolean }) {
  const timing = useContext(TimingContext);
  const delay = delayProp ?? timing.delay;
  const closeDelay = closeDelayProp ?? timing.closeDelay;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const requestedOpen = controlledOpen ?? uncontrolledOpen;
  const [anchorInert, setAnchorInert] = useState(false);
  const open = requestedOpen && !anchorInert;
  // Keyboard focus and a warm toolbar show the label at once; animating
  // something seen this often only makes it feel slow.
  const [instant, setInstant] = useState(false);
  const [empty, setEmpty] = useState(initialEmpty);
  const [trigger, setTrigger] = useState<TooltipAnchor | null>(null);
  const [external, setExternal] = useState<TooltipAnchor | null>(null);
  const anchor = anchorRef ? external : trigger;
  const generatedId = useId();
  const contentId = id ?? `${generatedId}-content`;
  const labelId = `${generatedId}-label`;
  const floatingRef = useRef<HTMLSpanElement | null>(null);
  const anchorObject = useRef<TooltipAnchor | null>(null);
  const pointer = useTooltipPointer(anchor, followCursor);

  // An external ref can attach after this component renders; read it once it has.
  useLayoutEffect(() => {
    if (!anchorRef) return;
    const element = anchorRef.current ?? null;
    if (element !== external) setExternal(element);
  });

  // Everything the event listeners read, current without re-binding them.
  const latest = useRef({
    open: requestedOpen,
    delay,
    closeDelay,
    disabled,
    empty,
    onOpenChange,
    controlled: false,
  });
  useLayoutEffect(() => {
    anchorObject.current = anchor;
    latest.current = {
      open: requestedOpen,
      delay,
      closeDelay,
      disabled,
      empty,
      onOpenChange,
      controlled: controlledOpen !== undefined,
    };
  });

  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const grace = useRef<(() => void) | null>(null);
  const self = useRef<{ close: () => void }>({ close: () => {} });

  const clearTimers = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const stopGrace = useCallback(() => {
    grace.current?.();
    grace.current = null;
  }, []);

  // Only a real change reaches the consumer: a pointer leaving a closed
  // tooltip is not news.
  const commit = useCallback((next: boolean) => {
    if (latest.current.open === next) return;
    if (!latest.current.controlled) setUncontrolledOpen(next);
    latest.current.onOpenChange?.(next);
  }, []);

  const openNow = useCallback(
    (now = false) => {
      clearTimers();
      stopGrace();
      if (
        latest.current.disabled ||
        latest.current.empty ||
        anchorObject.current?.closest("[inert]")
      ) return;
      // The label being replaced leaves at once, so two never show together.
      if (current && current !== self.current) current.close();
      current = self.current;
      setInstant(now);
      commit(true);
    },
    [clearTimers, stopGrace, commit],
  );

  const finish = useCallback(
    (now: boolean) => {
      clearTimers();
      stopGrace();
      if (latest.current.open) lastClosedAt = Date.now();
      if (current === self.current) current = null;
      if (latest.current.open) setInstant(now);
      commit(false);
    },
    [clearTimers, stopGrace, commit],
  );
  // Also a listener (window blur, outside press), so it takes no arguments.
  const close = useCallback(() => finish(false), [finish]);
  useLayoutEffect(() => {
    self.current.close = () => finish(true);
  }, [finish]);

  useLayoutEffect(() => {
    if (!requestedOpen || !anchor) {
      setAnchorInert(false);
      return;
    }
    // Inerting the anchor need not move the pointer. Close even if a pointer
    // corridor or close delay would otherwise keep the portaled label visible.
    let wasInert: boolean | undefined;
    const check = () => {
      const isInert = Boolean(anchor.closest("[inert]"));
      if (isInert === wasInert) return;
      wasInert = isInert;
      setAnchorInert(isInert);
      if (isInert) finish(true);
    };
    const observer = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeAncestors();
      check();
    });
    const observeAncestors = () => {
      observer.disconnect();
      observer.observe(anchor, { attributes: true, attributeFilter: ["inert"] });
      for (let parent = anchor.parentElement; parent; parent = parent.parentElement) {
        observer.observe(parent, { attributes: true, attributeFilter: ["inert"], childList: true });
      }
      // A detached external anchor can reattach outside its old ancestry.
      if (!anchor.isConnected) {
        observer.observe(anchor.ownerDocument, { childList: true, subtree: true });
      }
    };
    observeAncestors();
    check();
    return () => observer.disconnect();
  }, [anchor, requestedOpen, finish]);

  const requestOpen = useCallback(() => {
    clearTimers();
    if (
      latest.current.open ||
      latest.current.disabled ||
      latest.current.empty ||
      anchorObject.current?.closest("[inert]")
    ) return;
    // Warm: another label is still showing (the pointer is crossing to this
    // one), or one closed a moment ago. Either way, skip the delay and the fade.
    const warm =
      (current !== null && current !== self.current) ||
      Date.now() - lastClosedAt < timing.skipDelay;
    if (warm) openNow(true);
    else if (latest.current.delay <= 0) openNow();
    else openTimer.current = setTimeout(() => openNow(), latest.current.delay);
  }, [clearTimers, openNow, timing.skipDelay]);

  const requestClose = useCallback(() => {
    clearTimers();
    if (latest.current.closeDelay > 0) {
      closeTimer.current = setTimeout(close, latest.current.closeDelay);
    } else close();
  }, [clearTimers, close]);

  // Hold the label open while the pointer crosses from one box toward the other.
  const startGrace = useCallback(
    (exit: TooltipPoint, from: Element, to: Element | null) => {
      stopGrace();
      if (!to) return requestClose();
      const target = to.getBoundingClientRect();
      const origin = from.getBoundingClientRect();
      const corridor = graceArea(exit, target);
      const onMove = (event: PointerEvent) => {
        const point = { x: event.clientX, y: event.clientY };
        if (inBox(point, target) || inBox(point, origin)) return;
        if (!inPolygon(point, corridor)) requestClose();
      };
      document.addEventListener("pointermove", onMove);
      grace.current = () => document.removeEventListener("pointermove", onMove);
    },
    [stopGrace, requestClose],
  );

  const hover = useHoverGesture();
  const tap = useTapGesture<boolean>();

  // Listeners go on the trigger itself rather than on cloned props, so a
  // component that owns its own handlers keeps them, and no wrapper element
  // sits between the control and its layout.
  useEffect(() => {
    if (anchorRef || !trigger) return;
    watchModality();
    // A mouse press dismisses the label and keeps it away until the pointer
    // leaves; hovering a control you just clicked should not bring it back.
    let suppressed = false;
    // Focus that came from the keyboard holds the label open on its own.
    let keyboardFocus = false;

    const onEnter = (event: PointerEvent) => {
      if (!hover.enter(event)) return;
      stopGrace();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      if (!suppressed) requestOpen();
    };
    const onLeave = (event: PointerEvent) => {
      if (!hover.leave(event)) return;
      suppressed = false;
      if (keyboardFocus) return;
      if (openTimer.current) {
        clearTimers();
        return;
      }
      if (latest.current.open && !followCursor) {
        startGrace({ x: event.clientX, y: event.clientY }, trigger, floatingRef.current);
      } else requestClose();
    };
    const onDown = (event: PointerEvent) => {
      tap.start(event, latest.current.open);
      if (event.pointerType === "mouse") {
        suppressed = true;
        close();
      }
    };
    // A finger never hovers, and Safari does not focus a button on tap either,
    // so the label is only reachable if the tap itself toggles it. The click
    // carries no pointerType; the pointerdown before it says whether it was a
    // tap, and keyboard activation has none at all.
    const onClick = () => {
      const gesture = tap.take();
      if (!gesture || gesture.pointerType === "mouse") return;
      if (gesture.state) close();
      else openNow();
    };
    const onKey = () => tap.drop();
    const onFocusIn = () => {
      if (!focusFromKeyboard()) return;
      keyboardFocus = true;
      openNow(true);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (trigger.contains(event.relatedTarget as Node | null)) return;
      const fromKeyboard = keyboardFocus;
      keyboardFocus = false;
      // The inert observer owns this close, even when focus moves first.
      if (trigger.closest("[inert]")) return;
      finish(fromKeyboard);
    };

    // Both element kinds dispatch the same events; one type keeps the listeners typed.
    const el = trigger as HTMLElement;
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointercancel", tap.drop);
    el.addEventListener("click", onClick);
    el.addEventListener("keydown", onKey);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointercancel", tap.drop);
      el.removeEventListener("click", onClick);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, [
    anchorRef,
    trigger,
    followCursor,
    hover,
    tap,
    requestOpen,
    requestClose,
    openNow,
    close,
    finish,
    clearTimers,
    stopGrace,
    startGrace,
  ]);

  // While open, a trigger that turns disabled loses focus without a blur event,
  // and a window that loses focus never reports the pointer leaving.
  useEffect(() => {
    if (!open || anchorRef || !trigger) return;
    const observer = new MutationObserver(() => {
      if (trigger.matches(":disabled, [aria-disabled='true']")) close();
    });
    observer.observe(trigger, { attributes: true, attributeFilter: ["disabled", "aria-disabled"] });
    window.addEventListener("blur", close);
    return () => {
      observer.disconnect();
      window.removeEventListener("blur", close);
    };
  }, [open, anchorRef, trigger, close]);

  // A chart drives its own open state and swaps content as it goes; only a
  // trigger-owned label closes itself for having nothing to say.
  useEffect(() => {
    if (disabled || (empty && !anchorRef)) close();
  }, [disabled, empty, anchorRef, close]);

  useEffect(
    () => () => {
      clearTimers();
      stopGrace();
      if (current === self.current) current = null;
    },
    [clearTimers, stopGrace],
  );

  const insideTooltip = useCallback(
    (target: Element) => Boolean(floatingRef.current?.contains(target)),
    [],
  );
  // ...and closed by the next tap that lands somewhere else, or Escape. The
  // label covers nothing interactive, so that tap passes through to what it hit.
  // Escape is a key press, so the label goes at once.
  const dismiss = useCallback((reason: DismissReason) => finish(reason === "escape"), [finish]);
  // Let other overlays handle presses and Tab on the anchor. The tooltip
  // still leaves anchor presses to the trigger, which records open on touch.
  useDismiss(open, dismiss, anchorObject, { ignore: insideTooltip, layerRef: floatingRef });

  const onContentEnter = useCallback(() => {
    stopGrace();
    clearTimers();
  }, [stopGrace, clearTimers]);

  const onContentLeave = useCallback(
    (event: ReactPointerEvent) => {
      const floating = floatingRef.current;
      if (!floating) return;
      if (anchorRef) {
        // Bridge the small gap back onto a chart; it reopens on its own terms.
        clearTimers();
        closeTimer.current = setTimeout(close, 100);
        return;
      }
      startGrace({ x: event.clientX, y: event.clientY }, floating, anchorObject.current);
    },
    [anchorRef, clearTimers, close, startGrace],
  );

  const value = useMemo<TooltipContextValue>(
    () => ({
      open,
      instant,
      contentId,
      labelId,
      asLabel,
      empty,
      followCursor,
      anchor,
      triggered: !anchorRef,
      floatingRef,
      pointer,
      setTrigger,
      setEmpty,
      close,
      onContentEnter,
      onContentLeave,
    }),
    [
      open,
      instant,
      contentId,
      labelId,
      asLabel,
      empty,
      followCursor,
      anchor,
      anchorRef,
      pointer,
      close,
      onContentEnter,
      onContentLeave,
    ],
  );

  return <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>;
}

/* -------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* -------------------------------------------------------------------------- */

function mergeIds(...ids: unknown[]) {
  return ids.filter((value) => typeof value === "string" && value).join(" ") || undefined;
}

export interface TooltipTriggerProps extends ComponentProps<"button"> {
  /** Use the single child element as the trigger instead of rendering a button. */
  asChild?: boolean;
}

export function TooltipTrigger({ asChild = false, children, ref, ...props }: TooltipTriggerProps) {
  const { open, contentId, labelId, asLabel, empty, setTrigger } =
    useTooltipContext("TooltipTrigger");
  const child = asChild && isValidElement(children) ? children : null;
  const childProps = (child?.props ?? props) as Record<string, unknown>;
  const childRef = child ? (childProps.ref as Ref<TooltipAnchor> | undefined) : undefined;
  const attached = useRef<TooltipAnchor | null>(null);

  const setRef = useCallback(
    (element: TooltipAnchor | null) => {
      attached.current = element;
      setTrigger(element);
      assignRef(childRef ?? (ref as Ref<TooltipAnchor> | undefined), element);
    },
    [setTrigger, childRef, ref],
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && child && !attached.current) {
      console.warn(
        "TooltipTrigger: the child did not attach a ref, so the tooltip has nothing to listen to. Render a DOM element or a component that passes `ref` through.",
      );
    }
  }, [child]);

  const aria = asLabel
    ? {
        "aria-labelledby": empty
          ? (childProps["aria-labelledby"] as string | undefined)
          : labelId,
      }
    : {
        "aria-describedby": mergeIds(
          childProps["aria-describedby"],
          open && !empty ? contentId : undefined,
        ),
      };

  if (asChild) {
    if (!child) return children;
    return cloneElement(child as ReactElement<Record<string, unknown>>, { ref: setRef, ...aria });
  }

  return (
    <button
      type="button"
      data-state={open ? "open" : "closed"}
      {...props}
      ref={setRef as Ref<HTMLButtonElement>}
      {...aria}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export interface TooltipContentProps {
  children?: ReactNode;
  /** Preferred side of the anchor. Flips when there is no room. Default: "top" */
  side?: TooltipSide;
  /** Alignment along the chosen side. Default: "center" */
  align?: TooltipAlign;
  /** Gap between anchor and tooltip (px). */
  sideOffset?: number;
  /** Draw an arrow pointing at the anchor. */
  arrow?: boolean;
  /** Point within the anchor, as fractions of its rendered width and height. */
  anchorPoint?: TooltipPoint;
  /** Classes merged onto the tooltip surface. */
  className?: string;
}

export function TooltipContent({
  children,
  side = "top",
  align = "center",
  sideOffset,
  arrow = false,
  anchorPoint,
  className,
}: TooltipContentProps) {
  const {
    open,
    instant,
    contentId,
    labelId,
    asLabel,
    followCursor,
    anchor,
    floatingRef,
    pointer,
    setEmpty,
    close,
    onContentEnter,
    onContentLeave,
  } = useTooltipContext("TooltipContent");
  const empty = isEmpty(children);
  const arrowRef = useRef<SVGSVGElement | null>(null);

  useLayoutEffect(() => {
    setEmpty(empty);
  }, [empty, setEmpty]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* The name has to exist while the label is closed, so it lives apart from the surface. */}
      {asLabel && !empty ? (
        <span id={labelId} hidden>
          {children}
        </span>
      ) : null}
      {/* `custom` reaches a surface that is already exiting, so a label closed
          from the keyboard or replaced by a neighbour leaves without animating. */}
      <AnimatePresence custom={instant}>
        {open && !empty ? (
          <TooltipPositioner
            key="tooltip"
            anchor={anchor}
            floatingRef={floatingRef}
            arrowRef={arrow ? arrowRef : undefined}
            anchorPoint={anchorPoint}
            followCursor={followCursor}
            side={side}
            align={align}
            sideOffset={sideOffset}
            onDismiss={close}
            pointer={pointer}
          >
            {(positioned, isPresent, placedSide) => (
              <TooltipSurface
                id={asLabel ? undefined : contentId}
                aria-hidden={asLabel || undefined}
                ready={positioned}
                instant={instant}
                onPointerEnter={onContentEnter}
                onPointerLeave={onContentLeave}
                style={{ pointerEvents: isPresent && !followCursor ? "auto" : "none" }}
                className={cn(
                  "max-w-[min(20rem,calc(100vw-16px))] whitespace-normal break-words",
                  arrow && "relative",
                  className,
                )}
              >
                {children}
                {arrow ? <TooltipArrow ref={arrowRef} side={placedSide} /> : null}
              </TooltipSurface>
            )}
          </TooltipPositioner>
        ) : null}
      </AnimatePresence>
    </>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/* Tooltip (root, or one-line shorthand when given `content`)                 */
/* -------------------------------------------------------------------------- */

export interface TooltipProps
  extends TooltipRootProps,
    Omit<TooltipContentProps, "children" | "className"> {
  /**
   * Shorthand: the tooltip's content. With it, `children` is the trigger
   * element; without it, compose `TooltipTrigger` and `TooltipContent`.
   */
  content?: ReactNode;
  /** Shorthand only: classes for the tooltip surface. */
  className?: string;
}

export function Tooltip(props: TooltipProps) {
  if (!("content" in props)) return <TooltipRoot {...props} />;
  const {
    content,
    children,
    side,
    align,
    sideOffset,
    arrow,
    anchorPoint,
    className,
    ...root
  } = props;
  if (!root.anchorRef && !isValidElement(children)) return children ?? null;
  return (
    <TooltipRoot {...root} initialEmpty={isEmpty(content)}>
      {isValidElement(children) ? <TooltipTrigger asChild>{children}</TooltipTrigger> : null}
      <TooltipContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        arrow={arrow}
        anchorPoint={anchorPoint}
        className={className}
      >
        {content}
      </TooltipContent>
    </TooltipRoot>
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

// ---- inlined from components/charts/bar-chart/tooltip.tsx ----
export interface BarChartTooltipData {
  category: string;
  index: number;
  rows: XYTooltipRow[];
  total: number;
}

export interface BarChartTooltipProps {
  children?: ReactNode | ((data: BarChartTooltipData) => ReactNode);
  /** Classes merged onto the tooltip panel. */
  className?: string;
  /** Which side of the pointer or anchor the tooltip opens on. Default: "top" */
  side?: "top" | "right" | "bottom" | "left";
}

/**
 * Follows the pointer like the other beUI charts' readouts. Keyboard
 * inspection, which has no pointer, anchors at the end of the category's
 * longest bar instead.
 */
export function BarChartTooltip({ children, className, side = "top" }: BarChartTooltipProps) {
  const {
    categories,
    visibleRows,
    order,
    totals,
    domain,
    layout,
    orientation,
    activeIndex,
    open,
    setOpen,
    plotRef,
    tooltipId,
    formatValue,
    xy,
  } = useBarChart();
  const category = categories[activeIndex];
  const rows: XYTooltipRow[] = visibleRows.map((row) => ({
    id: row.id,
    name: row.name,
    color: row.color,
    value: row.values[activeIndex] ?? null,
  }));
  const total = totals[activeIndex] ?? 0;
  const reach = layout === "stacked" ? total : Math.max(0, ...rows.map((row) => row.value ?? 0));
  const along = Math.min(1, reach / (domain.max || 1));
  const across = (Math.max(order.indexOf(activeIndex), 0) + 0.5) / Math.max(categories.length, 1);
  return (
    <Tooltip
      id={tooltipId}
      anchorRef={plotRef}
      followCursor
      anchorPoint={
        orientation === "vertical" ? { x: across, y: 1 - along } : { x: along, y: across }
      }
      open={open && category !== undefined}
      onOpenChange={setOpen}
      side={side}
      className={cn("max-w-64", className)}
      content={
        category === undefined ? null : typeof children === "function" ? (
          children({ category, index: activeIndex, rows, total })
        ) : (
          (children ?? (
            <XYTooltipContent
              title={category}
              rows={rows}
              formatValue={formatValue}
              total={layout === "stacked" && rows.length > 1 ? total : undefined}
              compact
              t={xy}
            />
          ))
        )
      }
    />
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
export function BarChart({
  series,
  categories,
  layout,
  orientation,
  sort,
  max,
  activeId,
  defaultActiveId,
  onActiveChange,
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
  formatValue,
  formatTick,
  label,
  labels,
  children,
  className,
  ...props
}: BarChartProps) {
  const model = useBarChartModel({
    series,
    categories,
    layout,
    orientation,
    sort,
    max,
    activeId,
    defaultActiveId,
    onActiveChange,
    hiddenSeries,
    defaultHiddenSeries,
    onHiddenSeriesChange,
    formatValue,
    formatTick,
    label,
    labels,
  });
  return (
    <BarChartContext.Provider value={model}>
      <section
        aria-label={model.label}
        {...props}
        data-slot="bar-chart"
        className={cn("w-full min-w-0 space-y-3", className)}
      >
        {children === undefined ? (
          <>
            <BarChartPlot />
            <BarChartTooltip />
            {model.rows.length > 1 ? <BarChartLegend /> : null}
          </>
        ) : (
          children
        )}
        <XYDataTable
          label={model.label}
          rows={model.rows}
          categories={model.categories}
          formatValue={model.formatValue}
          t={model.xy}
        />
      </section>
    </BarChartContext.Provider>
  );
}

export default BarChart
