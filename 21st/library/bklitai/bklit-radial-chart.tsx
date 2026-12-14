"use client"

import { LazyMotion, domAnimation, m, useReducedMotion, useSpring, useTransform, type MotionValue, type SpringOptions, type Transition } from "motion/react"
import { Children, cloneElement, createContext, isValidElement, memo, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode, type RefObject, type SVGProps } from "react"
import { cn } from "@/lib/utils"
import { scaleLinear, scaleRadial, scaleUtc } from "d3-scale"
import NumberFlow from "@number-flow/react"

// ---- inlined from packages/ui/src/charts/chart-data-override.tsx ----
/**
 * Internal plumbing for live data editing (the bklit.com "Present chart"
 * dialog). A chart root calls `useChartDataOverride` with its data props;
 * without a `ChartDataOverrideProvider` above it the props come back untouched
 * (one context read, no state, no effects). Inside a provider the chart
 * registers its data (as a JSON-friendly "view") in mount order and renders
 * edited views pushed by the host. Not part of the public chart API.
 */

/** Maps a chart's data props to a JSON-friendly view and back. */
export interface ChartDataOverrideCodec<T extends object> {
  toView: (inputs: T) => unknown;
  fromView: (view: unknown, inputs: T) => T;
}

/** A registered chart, in mount order. */
export interface ChartDataSlot {
  id: string;
  component: string;
  /** The chart's own (unedited) data, as its codec's view. */
  view: unknown;
}

interface Registration {
  component: string;
  inputs: object | undefined;
  codec: ChartDataOverrideCodec<object> | undefined;
  view: unknown;
}

export interface ChartDataOverrideStore {
  /** Registered charts in mount order (stable until something changes). */
  getSlots: () => readonly ChartDataSlot[];
  subscribeSlots: (listener: () => void) => () => void;
  /**
   * Edited views by slot ordinal (`undefined` keeps that chart's own data);
   * `null` clears every override.
   */
  setOverrides: (views: readonly unknown[] | null) => void;
  getOverride: (id: string) => unknown;
  subscribeOverrides: (listener: () => void) => () => void;
  register: (id: string, component: string) => () => void;
  update: (
    id: string,
    inputs: object,
    codec: ChartDataOverrideCodec<object> | undefined
  ) => void;
}

function shallowEqual(a: object | undefined, b: object) {
  if (!a) {
    return false;
  }
  const aRecord = a as Record<string, unknown>;
  const bRecord = b as Record<string, unknown>;
  const aKeys = Object.keys(aRecord);
  if (aKeys.length !== Object.keys(bRecord).length) {
    return false;
  }
  return aKeys.every((key) => Object.is(aRecord[key], bRecord[key]));
}

/** Default view: the lone prop's value (`data`), else the props object. */
function defaultToView(inputs: object): unknown {
  const keys = Object.keys(inputs);
  return keys.length === 1
    ? (inputs as Record<string, unknown>)[keys[0] as string]
    : inputs;
}

function defaultFromView<T extends object>(view: unknown, inputs: T): T {
  const keys = Object.keys(inputs);
  if (keys.length === 1) {
    return { ...inputs, [keys[0] as string]: view };
  }
  if (view && typeof view === "object" && !Array.isArray(view)) {
    const next: Record<string, unknown> = {
      ...(inputs as Record<string, unknown>),
    };
    for (const key of keys) {
      if (key in view) {
        next[key] = (view as Record<string, unknown>)[key];
      }
    }
    return next as T;
  }
  return inputs;
}

export function createChartDataOverrideStore(): ChartDataOverrideStore {
  const order: string[] = [];
  const registrations = new Map<string, Registration>();
  const slotListeners = new Set<() => void>();
  const overrideListeners = new Set<() => void>();
  let overrides: readonly unknown[] | null = null;
  let slots: readonly ChartDataSlot[] | null = null;

  const emit = (listeners: Set<() => void>) => {
    for (const listener of listeners) {
      listener();
    }
  };
  const slotsChanged = () => {
    slots = null;
    emit(slotListeners);
  };

  return {
    getSlots() {
      if (!slots) {
        const next: ChartDataSlot[] = [];
        for (const id of order) {
          const registration = registrations.get(id);
          if (registration?.inputs) {
            next.push({
              id,
              component: registration.component,
              view: registration.view,
            });
          }
        }
        slots = next;
      }
      return slots;
    },
    subscribeSlots(listener) {
      slotListeners.add(listener);
      return () => slotListeners.delete(listener);
    },
    setOverrides(views) {
      const unchanged =
        views === overrides ||
        (views &&
          overrides &&
          views.length === overrides.length &&
          views.every((view, index) => Object.is(view, overrides?.[index])));
      overrides = views;
      if (!unchanged) {
        emit(overrideListeners);
      }
    },
    getOverride(id) {
      if (!overrides) {
        return;
      }
      const index = order.indexOf(id);
      return index === -1 ? undefined : overrides[index];
    },
    subscribeOverrides(listener) {
      overrideListeners.add(listener);
      return () => overrideListeners.delete(listener);
    },
    register(id, component) {
      order.push(id);
      registrations.set(id, {
        component,
        inputs: undefined,
        codec: undefined,
        view: undefined,
      });
      slotsChanged();
      emit(overrideListeners);
      return () => {
        const index = order.indexOf(id);
        if (index !== -1) {
          order.splice(index, 1);
        }
        registrations.delete(id);
        slotsChanged();
        emit(overrideListeners);
      };
    },
    update(id, inputs, codec) {
      const registration = registrations.get(id);
      if (!registration || shallowEqual(registration.inputs, inputs)) {
        return;
      }
      registration.inputs = inputs;
      registration.codec = codec;
      registration.view = (codec?.toView ?? defaultToView)(inputs);
      slotsChanged();
    },
  };
}

const ChartDataOverrideContext = createContext<ChartDataOverrideStore | null>(
  null
);

export function ChartDataOverrideProvider({
  store,
  children,
}: {
  store: ChartDataOverrideStore;
  children: ReactNode;
}) {
  return (
    <ChartDataOverrideContext.Provider value={store}>
      {children}
    </ChartDataOverrideContext.Provider>
  );
}

/**
 * Content derived from a chart's own context (`RadialLegend`, the profit /
 * loss legend) already follows edited data: it opts out of registering.
 */
export function ChartDataOverrideExempt({ children }: { children: ReactNode }) {
  return (
    <ChartDataOverrideContext.Provider value={null}>
      {children}
    </ChartDataOverrideContext.Provider>
  );
}

const noOverride = () => undefined;

function useRegisteredChartData<T extends object>(
  store: ChartDataOverrideStore,
  component: string,
  inputs: T,
  codec: ChartDataOverrideCodec<T> | undefined
): T {
  const id = useId();
  const view = useSyncExternalStore(
    store.subscribeOverrides,
    () => store.getOverride(id),
    noOverride
  );
  useLayoutEffect(() => store.register(id, component), [store, id, component]);
  // Every render: the store ignores unchanged (shallow-equal) inputs.
  useLayoutEffect(() => {
    store.update(
      id,
      inputs,
      codec as ChartDataOverrideCodec<object> | undefined
    );
  });

  // Rebuild only when the edited view or an input prop changes, so the
  // chart's own memos (keyed on `data`) stay stable across renders.
  const cacheRef = useRef<{ view: unknown; inputs: T; result: T } | null>(null);
  if (view === undefined) {
    cacheRef.current = null;
    return inputs;
  }
  const cached = cacheRef.current;
  if (cached && cached.view === view && shallowEqual(cached.inputs, inputs)) {
    return cached.result;
  }
  const result = (codec?.fromView ?? defaultFromView)(view, inputs);
  cacheRef.current = { view, inputs, result };
  return result;
}

/**
 * Returns `inputs` unchanged unless a `ChartDataOverrideProvider` is above the
 * chart and holds an edited view for it. Call once at a chart root with the
 * props its scales, layout and legends derive from.
 */
export function useChartDataOverride<T extends object>(
  component: string,
  inputs: T,
  codec?: ChartDataOverrideCodec<T>
): T {
  const store = useContext(ChartDataOverrideContext);
  if (!store) {
    return inputs;
  }
  // Whether a provider is present is fixed for a mounted chart (it only wraps
  // the present dialog's stage), so the hook order never changes.
  // eslint-disable-next-line react-hooks/rules-of-hooks -- see above
  return useRegisteredChartData(store, component, inputs, codec);
}

// ---- inlined from packages/ui/src/charts/chart-parent-size.tsx ----
/** `useLayoutEffect` in the browser, `useEffect` on the server (no SSR warning). */
export const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface ElementSize {
  width: number;
  height: number;
}

const ZERO_SIZE: ElementSize = { width: 0, height: 0 };

/**
 * Layout size of `element`, unaffected by CSS transforms. Fractional like
 * `ResizeObserver`'s `contentRect`, so the observer's first notification
 * matches and doesn't trigger a second render.
 */
function readElementSize(element: HTMLElement): ElementSize {
  const style = getComputedStyle(element);
  const width = Number.parseFloat(style.width);
  const height = Number.parseFloat(style.height);
  return {
    width: Number.isFinite(width) ? width : element.clientWidth,
    height: Number.isFinite(height) ? height : element.clientHeight,
  };
}

export interface ElementSizeOptions {
  /**
   * - `"layout"` (default): measure in a layout effect so the sized render
   *   commits before the first paint; later `ResizeObserver` changes are
   *   throttled to one update per `debounceTime`.
   * - `"observer"`: visx `useParentSize` timing, for charts whose enter
   *   motion was tuned on it. Stays 0×0 until the observer's first
   *   notification (applied in the next animation frame), reads the
   *   content-box size (`contentRect`), and debounces like visx: the first
   *   change applies at once, later ones once `debounceTime` passes without
   *   another.
   */
  timing?: "layout" | "observer";
}

const sameSize = (a: ElementSize, b: ElementSize) =>
  a.width === b.width && a.height === b.height;

/**
 * visx `debounce(fn, wait, { leading: true })`: fires on the first call, then
 * once more with the latest argument `wait` ms after the last call (only if
 * there were calls after the leading one).
 */
function leadingDebounce<A>(fn: (arg: A) => void, wait: number) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let pending: { arg: A } | null = null;
  const debounced = (arg: A) => {
    if (timeout === undefined) {
      fn(arg);
      pending = null;
    } else {
      pending = { arg };
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      timeout = undefined;
      if (pending !== null) {
        fn(pending.arg);
        pending = null;
      }
    }, wait);
  };
  debounced.cancel = () => {
    clearTimeout(timeout);
    timeout = undefined;
    pending = null;
  };
  return debounced;
}

/**
 * Tracks an element's size. The first measurement happens in a layout effect,
 * so the sized render commits before the browser paints its first frame
 * (no blank frame while a `ResizeObserver` round-trips). Later changes come
 * from a `ResizeObserver`; `debounceTime` coalesces bursts after an
 * immediate leading update. `timing: "observer"` keeps visx `useParentSize`
 * behaviour instead (see {@link ElementSizeOptions}).
 */
export function useElementSize<T extends HTMLElement>(
  ref: RefObject<T | null>,
  debounceTime = 0,
  { timing = "layout" }: ElementSizeOptions = {}
): ElementSize {
  const [size, setSize] = useState<ElementSize>(ZERO_SIZE);

  // visx useParentSize: passive effect, rAF-deferred observer callbacks.
  useEffect(() => {
    const element = ref.current;
    if (
      timing !== "observer" ||
      !element ||
      typeof ResizeObserver === "undefined"
    ) {
      return;
    }
    const resize = leadingDebounce<ElementSize>((next) => {
      setSize((prev) => (sameSize(prev, next) ? prev : next));
    }, debounceTime);
    let frame = 0;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        frame = requestAnimationFrame(() => resize({ width, height }));
      }
    });
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.cancel();
    };
  }, [ref, debounceTime, timing]);

  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (timing !== "layout" || !element) {
      return;
    }
    const apply = () => {
      const next = readElementSize(element);
      setSize((prev) => (sameSize(prev, next) ? prev : next));
    };
    apply();

    if (typeof ResizeObserver === "undefined") {
      return;
    }
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let trailing = false;
    const observer = new ResizeObserver(() => {
      if (debounceTime <= 0) {
        apply();
        return;
      }
      if (timeout !== null) {
        trailing = true;
        return;
      }
      apply();
      const flush = () => {
        if (trailing) {
          trailing = false;
          apply();
          timeout = setTimeout(flush, debounceTime);
          return;
        }
        timeout = null;
      };
      timeout = setTimeout(flush, debounceTime);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (timeout !== null) {
        clearTimeout(timeout);
      }
    };
  }, [ref, debounceTime, timing]);

  return size;
}

export interface ChartParentSizeProps {
  children: (size: { width: number; height: number }) => ReactNode;
  className?: string;
  debounceTime?: number;
  style?: CSSProperties;
}

/**
 * Drop-in for visx `<ParentSize>` without its `overflow: hidden` measuring
 * layer, so tooltips, markers, and strokes at the chart edge aren't clipped.
 * Measures before first paint (see {@link useElementSize}).
 */
export function ParentSize({
  children,
  className,
  debounceTime,
  style,
}: ChartParentSizeProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(parentRef, debounceTime ?? 300);
  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", ...style }}
    >
      <div ref={parentRef} style={{ position: "absolute", inset: 0 }}>
        {children({ width, height })}
      </div>
    </div>
  );
}

// ---- inlined from packages/ui/src/charts/arc-geometry.ts ----
/**
 * Dependency-free polar helpers shared by the ring and radial charts.
 * Angles are radians, 0 at 12 o'clock, increasing clockwise (the d3 / visx
 * `arc` convention).
 */

/** Full turn in radians. */
export const TAU = Math.PI * 2;

/** Point on a circle where angle 0 is 12 o'clock and angles run clockwise. */
export function polarToCartesian(angle: number, radius: number) {
  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
}

/** True when the arc `start → end` (radians) covers the whole turn. */
export function isFullArc(startAngle: number, endAngle: number): boolean {
  return Math.abs(endAngle - startAngle) >= TAU - 1e-6;
}

/** SVG path of a circle (full arc) or an open arc of radius `r`. */
export function radialArcPath(
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  if (isFullArc(startAngle, endAngle)) {
    return `M0,${-radius}A${radius},${radius},0,1,1,0,${radius}A${radius},${radius},0,1,1,0,${-radius}Z`;
  }
  const a = polarToCartesian(startAngle, radius);
  const b = polarToCartesian(endAngle, radius);
  const large = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;
  const sweep = endAngle > startAngle ? 1 : 0;
  return `M${a.x},${a.y}A${radius},${radius},0,${large},${sweep},${b.x},${b.y}`;
}

export type ArcTextAnchor = "start" | "middle" | "end";

/**
 * Where a label sits just before an arc's start, so it lines up with its
 * ring (one label per concentric ring, stepped back along the start tangent).
 *
 * - Arcs starting near 12 / 6 o'clock: horizontal text beside the start
 *   (in the empty quadrant of a 270° arc).
 * - Arcs starting near 3 / 9 o'clock (semicircles): rings sit side by side,
 *   so the text is rotated upright and runs along the start edge, reading
 *   bottom to top.
 */
export function arcStartLabelLayout(
  startAngle: number,
  endAngle: number,
  offset: number
) {
  const direction = endAngle >= startAngle ? 1 : -1;
  // Tangent of the arc at its start, pointing along the sweep.
  const tx = Math.cos(startAngle) * direction;
  const ty = Math.sin(startAngle) * direction;
  const vertical = Math.abs(tx) <= 0.3;
  let anchor: ArcTextAnchor = "middle";
  if (vertical) {
    anchor = ty < 0 ? "end" : "start";
  } else if (tx > 0.3) {
    anchor = "end";
  } else if (tx < -0.3) {
    anchor = "start";
  }
  return {
    anchor,
    vertical,
    /** Label position for a ring whose band centre is at `radius`. */
    position(radius: number) {
      const p = polarToCartesian(startAngle, radius);
      const x = p.x - tx * offset;
      const y = p.y - ty * offset;
      return {
        x,
        y,
        transform: vertical ? `rotate(-90 ${x} ${y})` : undefined,
      };
    },
  };
}

/**
 * Centre point for upright text of `width` × `height` placed outside a
 * circle of `radius` at `angle`, `gap` px clear of the circle — the box is
 * pushed out along the radius by its own half-extent in that direction.
 */
export function outsideArcLabelPoint(
  angle: number,
  radius: number,
  gap: number,
  width: number,
  height: number
) {
  const extent =
    Math.abs(Math.sin(angle)) * (width / 2) +
    Math.abs(Math.cos(angle)) * (height / 2);
  return polarToCartesian(angle, radius + gap + extent);
}

// ---- inlined from packages/ui/src/charts/radial-geometry.ts ----
// Shared with the ring chart (dependency-free).
// biome-ignore lint/performance/noBarrelFile: keeps the radial geometry API stable

/**
 * Radii of the radial chart's rings, as fractions of the chart radius
 * (half the square stage). Shared by every radial layer.
 */
export interface RadialLayout {
  /** Center circle (hole) radius */
  center: number;
  /** Tick ring: inner end of every tick */
  tickInner: number;
  /** Tick ring: outer end of minor ticks */
  tickMinorOuter: number;
  /** Tick ring: outer end of major ticks */
  tickMajorOuter: number;
  /** Value band base — value 0 maps here */
  bandInner: number;
  /** Value band top — the max value maps here */
  bandOuter: number;
  /** Where the scrubber line ends */
  scrubberOuter: number;
  /** Axis (hour) labels */
  axisLabel: number;
}

export const defaultRadialLayout: RadialLayout = {
  center: 0.37,
  tickInner: 0.38,
  tickMinorOuter: 0.393,
  tickMajorOuter: 0.405,
  bandInner: 0.408,
  bandOuter: 0.83,
  scrubberOuter: 0.895,
  axisLabel: 0.955,
};

/** Degrees → radians. */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Clockwise angle from 12 o'clock for a point relative to the centre. */
export function cartesianToAngle(dx: number, dy: number): number {
  const angle = Math.atan2(dx, -dy);
  return angle < 0 ? angle + TAU : angle;
}

/** Start angle of bin `index` when `binCount` bins fill the full turn. */
export function radialBinStartAngle(index: number, binCount: number): number {
  return (index / Math.max(1, binCount)) * TAU;
}

/** Center angle of bin `index`. */
export function radialBinCenterAngle(index: number, binCount: number): number {
  return ((index + 0.5) / Math.max(1, binCount)) * TAU;
}

/** Bin under a clockwise angle (radians). */
export function radialAngleToBin(angle: number, binCount: number): number {
  const normalized = ((angle % TAU) + TAU) % TAU;
  return Math.min(binCount - 1, Math.floor((normalized / TAU) * binCount));
}

/**
 * Fraction (0–1) of the arc `start → end` at `angle`, or null when the angle
 * falls in the gap of a partial arc. Works for clockwise (end > start) and
 * counter-clockwise (end < start) arcs.
 */
export function radialArcFraction(
  angle: number,
  startAngle: number,
  endAngle: number
): number | null {
  const span = endAngle - startAngle;
  if (span === 0) {
    return null;
  }
  const direction = Math.sign(span);
  const offset = ((((angle - startAngle) * direction) % TAU) + TAU) % TAU;
  const length = Math.abs(span);
  if (length >= TAU - 1e-6) {
    return offset / TAU;
  }
  if (offset <= length) {
    return offset / length;
  }
  return null;
}

/**
 * Bounding box of an arc of radius 1 (and the centre point), in unit
 * coordinates — used to crop the stage around partial arcs.
 */
export function radialArcBounds(startAngle: number, endAngle: number) {
  const lo = Math.min(startAngle, endAngle);
  const hi = Math.max(startAngle, endAngle);
  const points = [
    { x: 0, y: 0 },
    polarToCartesian(lo, 1),
    polarToCartesian(hi, 1),
  ];
  // Cardinal directions inside the arc extend the box.
  const first = Math.ceil(lo / (Math.PI / 2));
  for (let k = first; k * (Math.PI / 2) <= hi; k++) {
    points.push(polarToCartesian(k * (Math.PI / 2), 1));
  }
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  };
}

/** Pie-slice path (centre → arc → centre) of radius `r`, for clip paths. */
export function radialWedgePath(
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  if (isFullArc(startAngle, endAngle)) {
    return `${radialArcPath(radius, startAngle, endAngle)}`;
  }
  return `M0,0L${radialArcPath(radius, startAngle, endAngle).slice(1)}Z`;
}

/**
 * Value → radius with `d3.scaleRadial`, so the *area* between the band base
 * and the radius grows linearly with the value (the d3 radial bar / area
 * convention). `minValue` (default 0) maps to the band base.
 */
export function createRadialScale({
  minValue = 0,
  maxValue,
  innerRadius,
  outerRadius,
}: {
  minValue?: number;
  maxValue: number;
  innerRadius: number;
  outerRadius: number;
}) {
  return scaleRadial()
    .domain([minValue, Math.max(maxValue, minValue + Number.EPSILON)])
    .range([innerRadius, outerRadius])
    .clamp(true);
}

/** Round a value domain outward to nice tick values (d3 `scale.nice`). */
export function niceRadialDomain(
  domain: [number, number],
  count = 5
): [number, number] {
  const [min, max] = scaleLinear().domain(domain).nice(count).domain();
  return [min ?? domain[0], max ?? domain[1]];
}

/** Evenly spaced round values across a domain (d3 `scale.ticks`). */
export function radialValueTicks(
  domain: [number, number],
  count = 5
): number[] {
  return scaleLinear().domain(domain).ticks(count);
}

// ---- inlined from packages/ui/src/charts/radial-chart.tsx ----
// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RadialSeries {
  /** Datum key holding this series' value for a bin */
  dataKey: string;
  /** Legend / center label. Default: `dataKey` */
  label?: string;
  /**
   * Fill / stroke color. Default: the palette slot for the series index,
   * `var(--chart-N)` (see `radialSeriesColor`)
   */
  color?: string;
  /** Base opacity of the series' marks. Default: 1 */
  opacity?: number;
  /**
   * Radial opacity ramp: opacity at the band base, rising to full opacity
   * outward. Layers decide how to apply it. Default: 1 (no ramp)
   */
  rampFrom?: number;
  /** Tint this series' legend count with its color (e.g. an alert series) */
  emphasize?: boolean;
}

/**
 * What the angle encodes.
 * - `clock`: bins of a day (00 at the start angle). Tracks "now" and future
 *   bins (ghost data) and labels the axis 00 / 06 / 12 / 18.
 * - `band`: categories — `RadialAxis` labels every bin with `datum[xDataKey]`.
 * - `time`: `datum[xDataKey]` is a Date / timestamp / ISO string per evenly
 *   spaced bin — `RadialAxis` draws time ticks (e.g. months).
 */
export type RadialAngleType = "clock" | "band" | "time";

/**
 * How bins and values map onto the disc.
 * - `radial` (default): bins around the angle, value outward along the radius.
 * - `angular`: bins are concentric rings (first bin innermost) and the value
 *   sweeps along the angle — progress-ring / MUI "horizontal" radial bars.
 *   Draw it with `RadialRingBar`.
 */
export type RadialOrientation = "radial" | "angular";

/**
 * Chart-level value scale shared by every layer that doesn't pass its own
 * `maxValue`.
 * - number: the value at the band top
 * - `"auto"`: the largest single value of any series / `valueKeys` key
 * - `"stacked"`: the largest per-bin sum of the series (and any `valueKeys`)
 */
export type RadialMaxValue = number | "auto" | "stacked";

export interface RadialRingBand {
  inner: number;
  outer: number;
  /** Mid radius of the ring */
  center: number;
}

export interface RadialChartContextValue {
  data: Record<string, unknown>[];
  xDataKey: string;
  series: RadialSeries[];
  binCount: number;
  /** Stage diameter in px (twice `radius`; 0 until measured) */
  size: number;
  /** Chart radius — every layout fraction is relative to this */
  radius: number;
  layout: RadialLayout;
  /** Center circle radius in px */
  centerRadius: number;
  /** Value band base (min value) in px */
  innerRadius: number;
  /** Value band top (max value) in px */
  outerRadius: number;
  /**
   * Bins where no series has a value — e.g. the rest of today. Layers can
   * draw comparison ("ghost") data there. All false unless `trackNow`.
   */
  futureBins: boolean[];
  /** Last bin with data (or the `nowIndex` prop) */
  nowIndex: number;
  /** True when the chart tracks "now" / future bins (clock charts) */
  trackNow: boolean;
  /** Per-series sums over every non-future bin */
  totals: Record<string, number>;
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  /**
   * Animated crosshair angle in radians: the mounted `RadialScrubber`'s
   * spring, else a chart-owned spring with the same config. Hover dots
   * locked to the crosshair follow it. May run past one turn (it takes the
   * short way round), so treat it as periodic.
   */
  crosshairAngle: MotionValue<number>;
  /** `RadialScrubber` registers its spring as the crosshair; returns the cleanup */
  registerCrosshair: (angle: MotionValue<number>) => () => void;
  /** Legend-hovered series index (dim the others) */
  hoveredSeries: number | null;
  setHoveredSeries: (index: number | null) => void;
  /** False until the first frame after mount — flip to run enter transitions */
  revealed: boolean;
  /** Enter animations on (false under prefers-reduced-motion) */
  animate: boolean;
  reducedMotion: boolean;

  // Angle ---------------------------------------------------------------------
  angleType: RadialAngleType;
  orientation: RadialOrientation;
  /** Arc start in radians (0 = 12 o'clock, clockwise) */
  startAngle: number;
  /** Arc end in radians */
  endAngle: number;
  /** True when the arc is the full turn */
  isFullCircle: boolean;
  /** Signed angular width of one bin (radial orientation) */
  binWidth: number;
  /** Center angle of bin `index` */
  binAngle: (index: number) => number;
  /** Start angle of bin `index` (`binStartAngle(binCount)` is the arc end) */
  binStartAngle: (index: number) => number;
  /** Bin under an angle, or null in the gap of a partial arc */
  angleToBin: (angle: number) => number | null;
  /** Fraction (0–1) along the arc → angle */
  fractionToAngle: (fraction: number) => number;
  /**
   * `time` charts: timestamp (ms) / Date → angle, or null outside the data's
   * time span. Bin `i` starts at `datum[i][xDataKey]`.
   */
  timeToAngle: (time: Date | number) => number | null;
  /** `time` charts: [first bin start, last bin end] in ms, else null */
  timeDomain: [number, number] | null;

  // Value ---------------------------------------------------------------------
  /** Value domain mapped to [innerRadius, outerRadius] (or the arc when angular) */
  valueDomain: [number, number];
  /** Shorthand for `valueDomain[1]` */
  maxValue: number;
  /**
   * True when `RadialChart` got `maxValue` — layers without their own
   * `maxValue` then share `valueScale`. False keeps each layer's own scale.
   */
  sharedValueScale: boolean;
  /** Value → radius (`scaleRadial` over `valueDomain`, clamped) */
  valueScale: (value: number) => number;
  /** `angular` orientation: value → angle (linear over `valueDomain`, clamped) */
  valueToAngle: (value: number) => number;
  /** `angular` orientation: radii of bin `index`'s ring */
  ringBand: (index: number) => RadialRingBand;
}

export interface RadialChartProps {
  /** One datum per angular bin, clockwise from the start angle (e.g. 96 × 15 min) */
  data: Record<string, unknown>[];
  /** Datum key with the bin label / category / time. Default: "time" */
  xDataKey?: string;
  /** Series, innermost / first stacked first */
  series: RadialSeries[];
  /** Override ring radii (fractions of the chart radius) */
  layout?: Partial<RadialLayout>;
  /** What the angle encodes. Default: "clock" */
  angleType?: RadialAngleType;
  /** Bins along the angle (default) or as concentric rings. Default: "radial" */
  orientation?: RadialOrientation;
  /** Arc start in degrees, 0 = 12 o'clock, clockwise. Default: 0 */
  startAngle?: number;
  /** Arc end in degrees. Default: `startAngle + 360` (full circle) */
  endAngle?: number;
  /**
   * Crop the stage to the arc's bounding box for partial arcs (e.g. a
   * semicircle is about twice as wide as tall). Default: true
   */
  fitArc?: boolean;
  /**
   * Track "now": bins after the last bin with data are future bins (ghost
   * data, scrubber rests at now). Default: true for `clock` charts
   */
  trackNow?: boolean;
  /** Bin the resting scrubber points at. Default: last bin with data */
  nowIndex?: number;
  /**
   * Shared value scale for every layer without its own `maxValue` (also
   * drives `RadialAxis` value rings). Default: unset — each layer scales
   * itself (`angular` charts default to "stacked").
   */
  maxValue?: RadialMaxValue;
  /** Value mapped to the band base. "auto" = smallest value. Default: 0 */
  minValue?: number | "auto";
  /** Extra datum keys (not series) included in the auto domain, e.g. "yesterday" */
  valueKeys?: string[];
  /** Round an automatic domain to nice tick values. Default: true */
  niceValues?: boolean;
  /** `angular` orientation: gap between rings as a fraction of a ring step. Default: 0.3 */
  ringGap?: number;
  /** Enter animations. Default: true (skipped for prefers-reduced-motion) */
  animate?: boolean;
  /** Controlled hovered bin */
  hoveredIndex?: number | null;
  onHoverChange?: (index: number | null) => void;
  /** Max chart width in px. Default: 640 */
  maxWidth?: number;
  className?: string;
  /**
   * SVG layers (`RadialAxis`, `RadialDotBar`, `RadialScrubber`, …) are drawn
   * in a group centred on the chart. `RadialCenter` is drawn as HTML in the
   * hole and `RadialLegend` below the chart.
   */
  children?: ReactNode;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const RadialChartContext = createContext<RadialChartContextValue | null>(null);

export function useRadialChart(): RadialChartContextValue {
  const context = useContext(RadialChartContext);
  if (!context) {
    throw new Error(
      "useRadialChart must be used within a <RadialChart> component."
    );
  }
  return context;
}

/** Finite number at `datum[key]`, else null. */
export function radialNumberAt(
  datum: Record<string, unknown> | undefined | null,
  key: string
): number | null {
  const value = datum?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Timestamp (ms) of a Date / number / date string, else null. */
export function radialTimeOf(value: unknown): number | null {
  let time = Number.NaN;
  if (value instanceof Date) {
    time = value.getTime();
  } else if (typeof value === "number") {
    time = value;
  } else if (typeof value === "string") {
    time = Date.parse(value);
  }
  return Number.isFinite(time) ? time : null;
}

// ---------------------------------------------------------------------------
// Crosshair + hover dots
// ---------------------------------------------------------------------------

/** Spring of the crosshair (`RadialScrubber` and dots locked to it). */
export const RADIAL_CROSSHAIR_SPRING: SpringOptions = {
  stiffness: 420,
  damping: 42,
};

/** Default spring of a hover dot with its own spring (`"spring"` motion). */
export const RADIAL_DOT_SPRING: SpringOptions = {
  stiffness: 240,
  damping: 24,
};

/**
 * How a hover dot (`RadialLine` marker, `RadialArea` active dot) follows the
 * pointer. It always rides the curve: its radius is the edge's radius at the
 * dot's current angle.
 * - `crosshair`: locked to the crosshair — the same animated angle as
 *   `RadialScrubber` (or the chart's matching spring when there is none)
 * - `spring`: its own spring toward the hovered bin (see the `*Spring` prop)
 * - `none`: snaps to the hovered bin
 */
export type RadialDotMotion = "crosshair" | "spring" | "none";

/**
 * Angle that springs toward `angle`, taking the short way round on full
 * circles. While `hidden` it holds still; leaving hidden jumps straight to
 * the target. `snap` (e.g. reduced motion) jumps on every change.
 */
export function useRadialAngleSpring({
  angle,
  hidden,
  isFullCircle,
  snap,
  spring: springOptions = RADIAL_CROSSHAIR_SPRING,
}: {
  angle: number;
  hidden: boolean;
  isFullCircle: boolean;
  snap: boolean;
  spring?: SpringOptions;
}): MotionValue<number> {
  const spring = useSpring(angle, springOptions);
  const targetRef = useRef(angle);
  const wasHiddenRef = useRef(hidden);

  // Layout effect: hover dots read the jump before the first paint.
  useLayoutEffect(() => {
    const wasHidden = wasHiddenRef.current;
    wasHiddenRef.current = hidden;
    if (hidden) {
      return;
    }
    if (wasHidden) {
      targetRef.current = angle;
      spring.jump(angle);
      return;
    }
    const previous = targetRef.current;
    let next = angle;
    if (isFullCircle) {
      let delta = (angle - previous) % TAU;
      if (delta > Math.PI) {
        delta -= TAU;
      } else if (delta < -Math.PI) {
        delta += TAU;
      }
      next = previous + delta;
    }
    targetRef.current = next;
    if (snap) {
      spring.jump(next);
    } else {
      spring.set(next);
    }
  }, [spring, angle, snap, isFullCircle, hidden]);

  return spring;
}

/**
 * Animated angle for a hover dot. `crosshair` returns the chart's crosshair;
 * `spring` / `none` run the dot's own spring (`none` and reduced motion snap).
 */
export function useRadialDotAngle(
  motion: RadialDotMotion,
  spring: SpringOptions = RADIAL_DOT_SPRING
): MotionValue<number> {
  const {
    crosshairAngle,
    hoveredIndex,
    binAngle,
    isFullCircle,
    reducedMotion,
  } = useRadialChart();
  const own = useRadialAngleSpring({
    angle: binAngle(hoveredIndex ?? 0),
    hidden: hoveredIndex === null || motion === "crosshair",
    isFullCircle,
    snap: motion === "none" || reducedMotion,
    spring,
  });
  return motion === "crosshair" ? crosshairAngle : own;
}

/** Edge radius along a ray at `angle`, or null where there is no edge (gaps). */
export type RadialEdgeLookup = (angle: number) => number | null;

const BEZIER_STEPS = 10;

/**
 * Flatten whatever a d3 radial generator draws (pass it the context) into
 * segments, and look up the edge radius at any angle by ray intersection —
 * exact for the rendered curve, gaps included.
 */
export function createRadialEdgeLookup(
  draw: (context: CanvasRenderingContext2D) => void
): RadialEdgeLookup {
  const segments: number[] = [];
  let startX = 0;
  let startY = 0;
  let x = 0;
  let y = 0;
  const push = (nx: number, ny: number) => {
    segments.push(x, y, nx, ny);
    x = nx;
    y = ny;
  };
  const context = {
    moveTo(nx: number, ny: number) {
      startX = nx;
      startY = ny;
      x = nx;
      y = ny;
    },
    lineTo: push,
    bezierCurveTo(
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      x3: number,
      y3: number
    ) {
      const x0 = x;
      const y0 = y;
      for (let k = 1; k <= BEZIER_STEPS; k++) {
        const t = k / BEZIER_STEPS;
        const u = 1 - t;
        const a = u * u * u;
        const b = 3 * u * u * t;
        const c = 3 * u * t * t;
        const d = t * t * t;
        push(
          a * x0 + b * x1 + c * x2 + d * x3,
          a * y0 + b * y1 + c * y2 + d * y3
        );
      }
    },
    quadraticCurveTo(x1: number, y1: number, x2: number, y2: number) {
      const x0 = x;
      const y0 = y;
      for (let k = 1; k <= BEZIER_STEPS; k++) {
        const t = k / BEZIER_STEPS;
        const u = 1 - t;
        push(
          u * u * x0 + 2 * u * t * x1 + t * t * x2,
          u * u * y0 + 2 * u * t * y1 + t * t * y2
        );
      }
    },
    closePath() {
      if (x !== startX || y !== startY) {
        push(startX, startY);
      }
    },
  };
  draw(context as unknown as CanvasRenderingContext2D);
  const flat = Float64Array.from(segments);

  return (angle) => {
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    let best = -1;
    for (let i = 0; i < flat.length; i += 4) {
      const x0 = flat[i] ?? 0;
      const y0 = flat[i + 1] ?? 0;
      const ex = (flat[i + 2] ?? 0) - x0;
      const ey = (flat[i + 3] ?? 0) - y0;
      const denom = dx * ey - dy * ex;
      if (Math.abs(denom) < 1e-9) {
        continue;
      }
      // Ray s·d meets segment P0 + t·e
      const t = (x0 * dy - y0 * dx) / denom;
      if (t < -1e-6 || t > 1 + 1e-6) {
        continue;
      }
      const s = (x0 * ey - y0 * ex) / denom;
      if (s > best) {
        best = s;
      }
    }
    return best > 0 ? best : null;
  };
}

/**
 * Hover dot that rides an edge at an animated angle. Position is written to
 * the DOM from the motion value (no React render per frame); the dot hides
 * where the edge has no point (gaps, partial runs).
 */
export function RadialHoverDot({
  angle,
  lookup,
  ...props
}: {
  angle: MotionValue<number>;
  lookup: RadialEdgeLookup;
} & Omit<SVGProps<SVGCircleElement>, "cx" | "cy" | "ref" | "visibility">) {
  const ref = useRef<SVGCircleElement>(null);
  const place = useCallback(
    (a: number) => {
      const r = lookup(a);
      return r === null ? null : polarToCartesian(a, r);
    },
    [lookup]
  );

  useLayoutEffect(() => {
    const apply = (a: number) => {
      const el = ref.current;
      if (!el) {
        return;
      }
      const p = place(a);
      if (!p) {
        el.setAttribute("visibility", "hidden");
        return;
      }
      el.removeAttribute("visibility");
      el.setAttribute("cx", String(p.x));
      el.setAttribute("cy", String(p.y));
    };
    apply(angle.get());
    return angle.on("change", apply);
  }, [angle, place]);

  const initial = place(angle.get());
  return (
    <circle
      {...props}
      cx={initial?.x ?? 0}
      cy={initial?.y ?? 0}
      ref={ref}
      visibility={initial ? undefined : "hidden"}
    />
  );
}

/** Children with these display names are drawn as HTML over the hole. */
const CENTER_CHILDREN = new Set(["RadialCenter"]);
/** Children with these display names are drawn below the chart. */
const BELOW_CHILDREN = new Set(["RadialLegend"]);

function childDisplayName(child: ReactNode): string {
  if (!isValidElement(child)) {
    return "";
  }
  return (child.type as { displayName?: string }).displayName ?? "";
}

/** Smallest / largest value of any key, and the largest per-bin series stack. */
function scanValues(
  data: Record<string, unknown>[],
  series: RadialSeries[],
  keys: string[]
) {
  let lo = Number.POSITIVE_INFINITY;
  let hi = 0;
  let stack = 0;
  for (const d of data) {
    for (const key of keys) {
      const v = radialNumberAt(d, key);
      if (v !== null) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    const sum = series.reduce(
      (total, s) => total + Math.max(0, radialNumberAt(d, s.dataKey) ?? 0),
      0
    );
    stack = Math.max(stack, sum);
  }
  return { lo: Number.isFinite(lo) ? lo : 0, hi, stack };
}

function computeValueDomain({
  data,
  series,
  valueKeys,
  maxValue,
  minValue,
  nice,
}: {
  data: Record<string, unknown>[];
  series: RadialSeries[];
  valueKeys: string[];
  maxValue: RadialMaxValue;
  minValue: number | "auto";
  nice: boolean;
}): [number, number] {
  const keys = [...series.map((s) => s.dataKey), ...valueKeys];
  const { lo, hi, stack } = scanValues(data, series, keys);
  const autoMin = minValue === "auto";
  const fixedMax = typeof maxValue === "number";
  const min = autoMin ? lo : minValue;
  let max = Math.max(hi, maxValue === "stacked" ? stack : 0);
  if (fixedMax) {
    max = maxValue;
  }
  if (!nice || (fixedMax && !autoMin)) {
    return [min, max];
  }
  const [niceMin, niceMax] = niceRadialDomain([min, Math.max(max, min)]);
  return [autoMin ? niceMin : min, fixedMax ? max : niceMax];
}

// ---------------------------------------------------------------------------
// Chart shell
// ---------------------------------------------------------------------------

/**
 * Square, responsive shell for radial charts: measures itself, owns the
 * shared geometry (start angle at the top, clockwise; full circle or a
 * partial arc), the shared value scale, hover-by-angle (or by ring), legend
 * hover and the enter flag, and exposes them through {@link useRadialChart}.
 */
export function RadialChart({
  data: dataProp,
  xDataKey = "time",
  series,
  layout: layoutProp,
  angleType = "clock",
  orientation = "radial",
  startAngle: startAngleDeg = 0,
  endAngle: endAngleDeg,
  fitArc = true,
  trackNow: trackNowProp,
  nowIndex: nowIndexProp,
  maxValue: maxValueProp,
  minValue = 0,
  valueKeys,
  niceValues = true,
  ringGap = 0.3,
  animate = true,
  hoveredIndex: hoveredIndexProp,
  onHoverChange,
  maxWidth = 640,
  className,
  children,
}: RadialChartProps) {
  const { data } = useChartDataOverride("RadialChart", {
    data: dataProp,
  });
  const stageRef = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(stageRef, 100);
  const layout = useMemo(
    () => ({ ...defaultRadialLayout, ...layoutProp }),
    [layoutProp]
  );

  // Arc -----------------------------------------------------------------------
  const startAngle = degreesToRadians(startAngleDeg);
  const endAngle = degreesToRadians(endAngleDeg ?? startAngleDeg + 360);
  const isFullCircle = isFullArc(startAngle, endAngle);
  const span = endAngle - startAngle;

  const bounds = useMemo(
    () =>
      isFullCircle || !fitArc
        ? { minX: -1, maxX: 1, minY: -1, maxY: 1 }
        : (() => {
            const b = radialArcBounds(startAngle, endAngle);
            // Room around the centre for the hole / center content.
            const pad = 0.12;
            return {
              minX: Math.min(b.minX, -pad),
              maxX: Math.max(b.maxX, pad),
              minY: Math.min(b.minY, -pad),
              maxY: Math.max(b.maxY, pad),
            };
          })(),
    [isFullCircle, fitArc, startAngle, endAngle]
  );
  const boundsWidth = bounds.maxX - bounds.minX;
  const boundsHeight = bounds.maxY - bounds.minY;
  const stageWidth = Math.max(0, width);
  const radius = stageWidth / boundsWidth;
  const stageHeight = radius * boundsHeight;
  const cx = -bounds.minX * radius;
  const cy = -bounds.minY * radius;
  const size = radius * 2;

  const reducedMotion = useReducedMotion() === true;
  const shouldAnimate = animate && !reducedMotion;

  // Hover ------------------------------------------------------------------
  const [internalHovered, setInternalHovered] = useState<number | null>(null);
  const isControlled = hoveredIndexProp !== undefined;
  const hoveredIndex = isControlled ? hoveredIndexProp : internalHovered;
  const setHoveredIndex = useCallback(
    (index: number | null) => {
      if (!isControlled) {
        setInternalHovered(index);
      }
      onHoverChange?.(index);
    },
    [isControlled, onHoverChange]
  );
  const [hoveredSeries, setHoveredSeries] = useState<number | null>(null);

  // Data -------------------------------------------------------------------
  const binCount = data.length;
  const trackNow = trackNowProp ?? angleType === "clock";

  const futureBins = useMemo(
    () =>
      data.map(
        (d) =>
          trackNow && series.every((s) => radialNumberAt(d, s.dataKey) === null)
      ),
    [data, series, trackNow]
  );

  const nowIndex = useMemo(() => {
    if (nowIndexProp !== undefined) {
      return nowIndexProp;
    }
    for (let i = binCount - 1; i >= 0; i--) {
      if (series.some((s) => radialNumberAt(data[i], s.dataKey) !== null)) {
        return i;
      }
    }
    return binCount - 1;
  }, [nowIndexProp, data, series, binCount]);

  const totals = useMemo(() => {
    const result: Record<string, number> = {};
    for (const s of series) {
      result[s.dataKey] = 0;
    }
    data.forEach((d, i) => {
      if (futureBins[i]) {
        return;
      }
      for (const s of series) {
        result[s.dataKey] =
          (result[s.dataKey] ?? 0) + (radialNumberAt(d, s.dataKey) ?? 0);
      }
    });
    return result;
  }, [data, series, futureBins]);

  // Value scale ----------------------------------------------------------------
  const sharedValueScale =
    maxValueProp !== undefined || orientation === "angular";
  const valueKeysKey = valueKeys?.join("\u0000") ?? "";
  const valueDomain = useMemo(
    () =>
      computeValueDomain({
        data,
        series,
        valueKeys: valueKeys ?? [],
        maxValue: maxValueProp ?? "stacked",
        minValue,
        nice: niceValues,
      }),
    [data, series, valueKeysKey, maxValueProp, minValue, niceValues]
  );

  const innerRadius = radius * layout.bandInner;
  const outerRadius = radius * layout.bandOuter;

  const valueScale = useMemo(() => {
    const scale = createRadialScale({
      minValue: valueDomain[0],
      maxValue: valueDomain[1],
      innerRadius,
      outerRadius,
    });
    return (value: number) => scale(value) ?? innerRadius;
  }, [valueDomain, innerRadius, outerRadius]);

  const valueToAngle = useCallback(
    (value: number) => {
      const [lo, hi] = valueDomain;
      const t = hi > lo ? (value - lo) / (hi - lo) : 0;
      return startAngle + Math.min(1, Math.max(0, t)) * span;
    },
    [valueDomain, startAngle, span]
  );

  const ringBand = useCallback(
    (index: number): RadialRingBand => {
      const step = (outerRadius - innerRadius) / Math.max(1, binCount);
      const gap = step * Math.min(0.95, Math.max(0, ringGap));
      const inner = innerRadius + index * step + gap / 2;
      const outer = innerRadius + (index + 1) * step - gap / 2;
      return { inner, outer, center: (inner + outer) / 2 };
    },
    [innerRadius, outerRadius, binCount, ringGap]
  );

  // Time --------------------------------------------------------------------
  const timeDomain = useMemo((): [number, number] | null => {
    if (angleType !== "time" || binCount === 0) {
      return null;
    }
    const first = radialTimeOf(data[0]?.[xDataKey]);
    const last = radialTimeOf(data[binCount - 1]?.[xDataKey]);
    if (first === null || last === null) {
      return null;
    }
    const step = binCount > 1 ? (last - first) / (binCount - 1) : 1;
    return [first, first + step * binCount];
  }, [angleType, binCount, data, xDataKey]);

  const timeToAngle = useCallback(
    (time: Date | number) => {
      if (!timeDomain) {
        return null;
      }
      const t = typeof time === "number" ? time : time.getTime();
      const [t0, t1] = timeDomain;
      if (t < t0 || t > t1 || t1 <= t0) {
        return null;
      }
      return startAngle + ((t - t0) / (t1 - t0)) * span;
    },
    [timeDomain, startAngle, span]
  );

  // Enter flag ---------------------------------------------------------------
  const [revealed, setRevealed] = useState(false);
  const hasSize = stageWidth > 0;
  useEffect(() => {
    if (!hasSize) {
      return;
    }
    if (!shouldAnimate) {
      setRevealed(true);
      return;
    }
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setRevealed(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [hasSize, shouldAnimate]);

  // Angle helpers ------------------------------------------------------------
  const centerRadius = radius * layout.center;
  const binWidth = binCount > 0 ? span / binCount : 0;

  const binStartAngle = useCallback(
    (index: number) => startAngle + (index / Math.max(1, binCount)) * span,
    [startAngle, span, binCount]
  );
  const binAngle = useCallback(
    (index: number) =>
      startAngle + ((index + 0.5) / Math.max(1, binCount)) * span,
    [startAngle, span, binCount]
  );
  const fractionToAngle = useCallback(
    (fraction: number) => startAngle + fraction * span,
    [startAngle, span]
  );
  const angleToBin = useCallback(
    (angle: number) => {
      const fraction = radialArcFraction(angle, startAngle, endAngle);
      if (fraction === null || binCount === 0) {
        return null;
      }
      return Math.min(binCount - 1, Math.floor(fraction * binCount));
    },
    [startAngle, endAngle, binCount]
  );

  // Crosshair ------------------------------------------------------------------
  // Fallback for charts without a RadialScrubber, so locked hover dots move
  // the same way either way.
  const fallbackCrosshair = useRadialAngleSpring({
    angle: binAngle(hoveredIndex ?? 0),
    hidden: hoveredIndex === null,
    isFullCircle,
    snap: reducedMotion,
  });
  const [scrubberCrosshair, setScrubberCrosshair] =
    useState<MotionValue<number> | null>(null);
  const registerCrosshair = useCallback((angle: MotionValue<number>) => {
    setScrubberCrosshair(angle);
    return () =>
      setScrubberCrosshair((current) => (current === angle ? null : current));
  }, []);
  const crosshairAngle = scrubberCrosshair ?? fallbackCrosshair;

  // Pointer ----------------------------------------------------------------
  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (binCount === 0) {
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      const dx = event.clientX - rect.left - cx;
      const dy = event.clientY - rect.top - cy;
      const distance = Math.hypot(dx, dy);
      let next: number | null = null;
      if (orientation === "angular") {
        const step = (outerRadius - innerRadius) / binCount;
        const ring = Math.floor((distance - innerRadius) / step);
        next = ring >= 0 && ring < binCount ? ring : null;
      } else if (distance >= centerRadius * 0.5) {
        next = angleToBin(cartesianToAngle(dx, dy));
      }
      if (next !== hoveredIndex) {
        setHoveredIndex(next);
      }
    },
    [
      binCount,
      cx,
      cy,
      orientation,
      outerRadius,
      innerRadius,
      centerRadius,
      angleToBin,
      hoveredIndex,
      setHoveredIndex,
    ]
  );

  const handlePointerLeave = useCallback(() => {
    setHoveredIndex(null);
  }, [setHoveredIndex]);

  // Context ----------------------------------------------------------------
  const contextValue = useMemo(
    (): RadialChartContextValue => ({
      data,
      xDataKey,
      series,
      binCount,
      size,
      radius,
      layout,
      centerRadius,
      innerRadius,
      outerRadius,
      futureBins,
      nowIndex,
      trackNow,
      totals,
      hoveredIndex,
      setHoveredIndex,
      crosshairAngle,
      registerCrosshair,
      hoveredSeries,
      setHoveredSeries,
      revealed,
      animate: shouldAnimate,
      reducedMotion,
      angleType,
      orientation,
      startAngle,
      endAngle,
      isFullCircle,
      binWidth,
      binAngle,
      binStartAngle,
      angleToBin,
      fractionToAngle,
      timeToAngle,
      timeDomain,
      valueDomain,
      maxValue: valueDomain[1],
      sharedValueScale,
      valueScale,
      valueToAngle,
      ringBand,
    }),
    [
      data,
      xDataKey,
      series,
      binCount,
      size,
      radius,
      layout,
      centerRadius,
      innerRadius,
      outerRadius,
      futureBins,
      nowIndex,
      trackNow,
      totals,
      hoveredIndex,
      setHoveredIndex,
      crosshairAngle,
      registerCrosshair,
      hoveredSeries,
      revealed,
      shouldAnimate,
      reducedMotion,
      angleType,
      orientation,
      startAngle,
      endAngle,
      isFullCircle,
      binWidth,
      binAngle,
      binStartAngle,
      angleToBin,
      fractionToAngle,
      timeToAngle,
      timeDomain,
      valueDomain,
      sharedValueScale,
      valueScale,
      valueToAngle,
      ringBand,
    ]
  );

  // Children -------------------------------------------------------------------
  const svgChildren: ReactNode[] = [];
  const centerChildren: ReactNode[] = [];
  const belowChildren: ReactNode[] = [];
  Children.forEach(children, (child) => {
    const name = childDisplayName(child);
    if (CENTER_CHILDREN.has(name)) {
      centerChildren.push(child);
    } else if (BELOW_CHILDREN.has(name)) {
      belowChildren.push(child);
    } else if (child !== null && child !== undefined && child !== false) {
      svgChildren.push(child);
    }
  });

  const centerSize = Math.max(0, centerRadius * 2 - 16);

  return (
    <LazyMotion features={domAnimation}>
      <RadialChartContext.Provider value={contextValue}>
        <div
          className={cn("mx-auto flex w-full flex-col items-center", className)}
          style={{ maxWidth }}
        >
          <div
            className="relative w-full"
            ref={stageRef}
            style={{ aspectRatio: `${boundsWidth} / ${boundsHeight}` }}
          >
            {hasSize ? (
              <>
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 touch-pan-y select-none"
                  height={stageHeight}
                  onPointerLeave={handlePointerLeave}
                  onPointerMove={handlePointerMove}
                  style={{ overflow: "visible" }}
                  width={stageWidth}
                >
                  <g transform={`translate(${cx},${cy})`}>
                    {/* Hit area so the whole disc tracks the pointer */}
                    {isFullCircle ? (
                      <circle fill="transparent" r={radius} />
                    ) : (
                      <path
                        d={radialWedgePath(radius, startAngle, endAngle)}
                        fill="transparent"
                      />
                    )}
                    {svgChildren}
                  </g>
                </svg>

                {centerChildren.length > 0 ? (
                  <div
                    className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                    style={{
                      left: cx,
                      top: cy,
                      width: centerSize,
                      height: centerSize,
                    }}
                  >
                    {centerChildren}
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
          {belowChildren}
        </div>
      </RadialChartContext.Provider>
    </LazyMotion>
  );
}

RadialChart.displayName = "RadialChart";

// ---- inlined from packages/ui/src/charts/chart-stat-flow.tsx ----
/** Subset of `Intl.NumberFormatOptions` supported by NumberFlow */
export interface ChartStatFlowFormat {
  notation?: "standard" | "compact";
  compactDisplay?: "short" | "long";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  minimumIntegerDigits?: number;
  minimumSignificantDigits?: number;
  maximumSignificantDigits?: number;
  style?: "decimal" | "percent" | "currency";
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
  unit?: string;
  unitDisplay?: "short" | "long" | "narrow";
}

export const defaultChartStatFlowFormat: ChartStatFlowFormat = {
  notation: "standard",
  maximumFractionDigits: 0,
};

function formatStatValue(
  value: number,
  formatOptions: ChartStatFlowFormat,
  prefix?: string,
  suffix?: string
): string {
  const formatted = new Intl.NumberFormat(undefined, formatOptions).format(
    value
  );
  return `${prefix ?? ""}${formatted}${suffix ?? ""}`;
}

export function useNumberFlowElementReady(): boolean {
  const [ready, setReady] = useState(
    () =>
      typeof customElements !== "undefined" &&
      Boolean(customElements.get("number-flow-react"))
  );

  useEffect(() => {
    if (ready) {
      return;
    }
    let cancelled = false;
    customElements.whenDefined("number-flow-react").then(() => {
      if (!cancelled) {
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [ready]);

  return ready;
}

export interface ChartStatFlowProps {
  value: number;
  label: string;
  formatOptions?: ChartStatFlowFormat;
  prefix?: string;
  suffix?: string;
  valueClassName?: string;
  labelClassName?: string;
  icon?: ReactNode;
}

/**
 * Shared value + label stack using NumberFlow (same layout as pie / ring centers).
 * Parent should provide flex alignment and sizing when needed.
 */
export function ChartStatFlow({
  value,
  label,
  formatOptions = defaultChartStatFlowFormat,
  prefix,
  suffix,
  valueClassName = "text-2xl font-bold",
  labelClassName = "text-xs",
  icon,
}: ChartStatFlowProps) {
  const numberFlowReady = useNumberFlowElementReady();
  const staticValue = useMemo(
    () => formatStatValue(value, formatOptions, prefix, suffix),
    [value, formatOptions, prefix, suffix]
  );

  return (
    <>
      {icon ? (
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted/50">
          {icon}
        </div>
      ) : null}
      <span className={cn("text-foreground tabular-nums", valueClassName)}>
        {numberFlowReady ? (
          <NumberFlow
            format={formatOptions}
            isolate
            prefix={prefix}
            suffix={suffix}
            value={value}
            willChange
          />
        ) : (
          staticValue
        )}
      </span>
      <span className={cn("mt-0.5 text-chart-label", labelClassName)}>
        {label}
      </span>
    </>
  );
}

ChartStatFlow.displayName = "ChartStatFlow";

// ---- inlined from packages/ui/src/charts/animation.ts ----
/** Default clip-reveal easing for cartesian charts. */
export const DEFAULT_ANIMATION_EASING = "cubic-bezier(0.85, 0, 0.15, 1)";

export const DEFAULT_ANIMATION_DURATION_MS = 1100;

/** Default enter transition — matches the original line chart reveal. */
export const DEFAULT_CHART_ENTER_TRANSITION: Transition = {
  type: "tween",
  duration: DEFAULT_ANIMATION_DURATION_MS / 1000,
  ease: [0.85, 0, 0.15, 1],
};

/**
 * Clip-path width reveal must use tween — spring does not reliably animate SVG width.
 */
export function clipRevealTransition(enterTransition?: Transition): Transition {
  if (enterTransition?.type === "tween") {
    return {
      ...enterTransition,
      ease: enterTransition.ease ?? DEFAULT_CHART_ENTER_TRANSITION.ease,
    };
  }

  const duration =
    typeof enterTransition?.duration === "number"
      ? enterTransition.duration
      : DEFAULT_ANIMATION_DURATION_MS / 1000;

  return {
    type: "tween",
    duration,
    ease: DEFAULT_CHART_ENTER_TRANSITION.ease,
  };
}

/*
 * Polar grid enter — the radar chart standard (RadarGrid / RadarAxis /
 * RadarLabels), shared by the radial and ring charts so every circular grid
 * draws in the same way: rings grow out of the center one after another,
 * spokes extend outward, then labels fade in.
 */

/** Delay between concentric grid rings, seconds. */
export const GRID_RING_STAGGER_S = 0.08;
/** Grid rings scale (and fade) in from the center. */
export const GRID_RING_SPRING: Transition = {
  type: "spring",
  stiffness: 100,
  damping: 15,
  mass: 1,
};
/** Delay between spokes, seconds. */
export const GRID_SPOKE_STAGGER_S = 0.05;
/** Spokes extend from their inner end outward. */
export const GRID_SPOKE_SPRING: Transition = {
  type: "spring",
  stiffness: 80,
  damping: 15,
  mass: 1,
};
/** Delay between value (level) labels, seconds. */
export const GRID_VALUE_LABEL_STAGGER_S = 0.06;
/** Delay between angle (category) labels, seconds. */
export const GRID_ANGLE_LABEL_STAGGER_S = 0.08;
/** Angle label fade duration, seconds. */
export const GRID_ANGLE_LABEL_FADE_S = 0.5;

/** Labels start once half of the `ringCount` grid rings have started. */
export function gridLabelDelay(
  ringCount: number,
  ringStagger: number = GRID_RING_STAGGER_S
): number {
  return ringCount * ringStagger * 0.5;
}

// ---- inlined from packages/ui/src/charts/radial-axis.tsx ----
/**
 * How angle labels sit on the circle.
 * - `horizontal`: upright text centred on its angle (clock / month labels)
 * - `radial`: text runs outward along the radius, flipped on the left half
 *   so it never reads upside down (dense category labels)
 * - `tangential`: text follows the circle, flipped on the bottom half
 */
export type RadialLabelOrientation = "horizontal" | "radial" | "tangential";

export interface RadialAxisProps {
  /** Center circle with a thin stroke. Default: true */
  showCircle?: boolean;
  /** Faint radial-gradient fill inside the center circle. Default: false */
  centerGradient?: boolean;
  /** Tick marks just outside the center circle. Default: 24 for clock charts, else 0 */
  tickCount?: number;
  /** Every n-th tick is long. Default: 6 (00 / 06 / 12 / 18) */
  majorTickEvery?: number;
  /**
   * Labels spaced evenly along the arc from the start angle, or false to hide.
   * Default: 00 / 06 / 12 / 18 (clock), every category (band), time ticks
   * (time), value ticks (angular)
   */
  labels?: string[] | false;
  /** Label color. Default: var(--muted-foreground) */
  labelColor?: string;
  /** Circle / tick / grid color. Default: var(--foreground) */
  stroke?: string;
  /** Label orientation. Default: "radial" for band charts, else "horizontal" */
  labelOrientation?: RadialLabelOrientation;
  /**
   * Label radius as a fraction of the chart radius. Default:
   * `layout.axisLabel` (rotated band labels start just outside the band)
   */
  labelRadius?: number;
  /** Band charts: label every n-th category. Default: 1 */
  labelEvery?: number;
  /** Band charts: format `datum[xDataKey]`. Default: String(value) */
  labelFormat?: (value: unknown, index: number) => string;
  /** Time charts: tick count hint or explicit tick times. Default: 12 */
  timeTicks?: number | (Date | number)[];
  /** Time charts: tick label format. Default: short month (UTC) for spans over 60 days */
  timeTickFormat?: (date: Date) => string;
  /**
   * Time charts: label at the tick, or centred between ticks (month names in
   * the middle of their month). Default: "between"
   */
  timeLabelPosition?: "tick" | "between";
  /**
   * Spokes across the value band at every angle tick (time ticks, or value
   * ticks for angular charts). Default: true for time and angular charts
   */
  angleGrid?: boolean;
  /**
   * Value grid: tick count hint or explicit values. Radial charts draw a
   * ring (an arc on partial charts) per value; angular charts use them as
   * the angle ticks. Default: none for radial charts, 5 for angular charts
   */
  valueTicks?: number | number[];
  /** Value tick label format. Default: en-US number */
  valueTickFormat?: (value: number) => string;
  /** Show value tick labels. Default: true */
  showValueLabels?: boolean;
  /** Radial charts: angle (degrees) the value labels sit at. Default: the start angle */
  valueLabelAngle?: number;
  /** Angular charts: category labels at the start of each ring. Default: true */
  showRingLabels?: boolean;
  /** Grid ring / spoke opacity. Default: 0.12 */
  gridOpacity?: number;
}

const DEFAULT_LABELS = ["00", "06", "12", "18"];
const DAY_MS = 86_400_000;

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});
const numberFormat = new Intl.NumberFormat("en-US");

/** Font size for radial labels — scales with the chart, 10–18px. */
export function radialLabelFontSize(radius: number): number {
  return Math.min(18, Math.max(10, radius * 0.045));
}

/*
 * Grid enter — the radar chart standard (see `RadarGrid`): rings scale and
 * fade in from the center one after another, spokes extend outward, then
 * labels fade in. Waits for the chart's `revealed` flag; skipped entirely
 * when `animate` is false (prop or prefers-reduced-motion).
 */

interface GridEnter {
  animate: boolean;
  revealed: boolean;
}

/** Cap on the total angle-label stagger so dense band labels don't trail. */
const ANGLE_LABEL_MAX_STAGGER_S = 0.6;

const RING_HIDDEN = { scale: 0, opacity: 0 };
const RING_SHOWN = { scale: 1, opacity: 1 };
const ORIGIN_STYLE = { transformOrigin: "0px 0px" };

/** One grid ring (or ring-like layer) growing out of the chart center. */
function GridRingEnter({
  enter,
  index,
  children,
}: {
  enter: GridEnter;
  index: number;
  children: ReactNode;
}) {
  if (!enter.animate) {
    return <g>{children}</g>;
  }
  return (
    <m.g
      animate={enter.revealed ? RING_SHOWN : RING_HIDDEN}
      initial={RING_HIDDEN}
      style={ORIGIN_STYLE}
      transition={{
        ...GRID_RING_SPRING,
        delay: index * GRID_RING_STAGGER_S,
      }}
    >
      {children}
    </m.g>
  );
}

/** Value / ring labels: a plain fade (RadarGrid level labels). */
function GridLabelFade({
  enter,
  delay,
  children,
}: {
  enter: GridEnter;
  delay: number;
  children: ReactNode;
}) {
  if (!enter.animate) {
    return <>{children}</>;
  }
  const transition: Transition = { ...DEFAULT_CHART_ENTER_TRANSITION, delay };
  return (
    <m.g
      animate={{ opacity: enter.revealed ? 1 : 0 }}
      initial={{ opacity: 0 }}
      transition={transition}
    >
      {children}
    </m.g>
  );
}

interface AngleLabel {
  key: string;
  angle: number;
  text: string;
}

function normalizeAngle(angle: number): number {
  return ((angle % TAU) + TAU) % TAU;
}

/** SVG transform + anchor for a label at `angle`. */
function labelPlacement(
  orientation: RadialLabelOrientation,
  angle: number,
  r: number
): { transform: string; anchor: "start" | "middle" | "end" } {
  const p = polarToCartesian(angle, r);
  const a = normalizeAngle(angle);
  const deg = (a * 180) / Math.PI;
  if (orientation === "radial") {
    const flip = a > Math.PI;
    return {
      transform: `translate(${p.x},${p.y}) rotate(${deg - 90 + (flip ? 180 : 0)})`,
      anchor: flip ? "end" : "start",
    };
  }
  if (orientation === "tangential") {
    const flip = a > Math.PI / 2 && a < (3 * Math.PI) / 2;
    return {
      transform: `translate(${p.x},${p.y}) rotate(${deg + (flip ? 180 : 0)})`,
      anchor: "middle",
    };
  }
  return { transform: `translate(${p.x},${p.y})`, anchor: "middle" };
}

interface TextProps {
  className: string;
  dominantBaseline: "central";
  fill: string;
  fontSize: number;
  stroke: string;
  style: { fill: string };
}

interface TimeTick {
  time: number;
  angle: number;
  labelAngle: number | null;
  text: string;
}

function formatNumber(value: number): string {
  return numberFormat.format(value);
}

function bandLabel(
  raw: unknown,
  index: number,
  labelFormat: RadialAxisProps["labelFormat"]
): string {
  return labelFormat ? labelFormat(raw, index) : String(raw ?? "");
}

/** Labels spread evenly from the start angle (ending on the end angle for partial arcs). */
function evenLabels(
  texts: string[],
  isFullCircle: boolean,
  fractionToAngle: (fraction: number) => number
): AngleLabel[] {
  const steps = isFullCircle ? texts.length : Math.max(1, texts.length - 1);
  return texts.map((text, i) => ({
    key: `label-${i}-${text}`,
    angle: fractionToAngle(i / steps),
    text,
  }));
}

function computeTimeTicks({
  timeDomain,
  timeTicks,
  timeTickFormat,
  timeLabelPosition,
  timeToAngle,
}: {
  timeDomain: [number, number];
  timeTicks: number | (Date | number)[];
  timeTickFormat?: (date: Date) => string;
  timeLabelPosition: "tick" | "between";
  timeToAngle: (time: number) => number | null;
}): TimeTick[] {
  const [t0, t1] = timeDomain;
  const scale = scaleUtc().domain([t0, t1]);
  const times =
    typeof timeTicks === "number"
      ? scale.ticks(timeTicks).map((d) => d.getTime())
      : timeTicks.map((t) => (typeof t === "number" ? t : t.getTime()));
  const longSpan = t1 - t0 > 60 * DAY_MS;
  const format =
    timeTickFormat ??
    (longSpan ? (d: Date) => monthFormat.format(d) : scale.tickFormat());
  const result: TimeTick[] = [];
  times.forEach((time, i) => {
    const angle = timeToAngle(time);
    if (angle === null) {
      return;
    }
    let labelAngle: number | null = angle;
    if (timeLabelPosition === "between") {
      const nextAngle = timeToAngle(Math.min(times[i + 1] ?? t1, t1));
      labelAngle =
        nextAngle === null || nextAngle === angle
          ? null
          : (angle + nextAngle) / 2;
    }
    result.push({ time, angle, labelAngle, text: format(new Date(time)) });
  });
  return result;
}

function AxisCenterCircle({
  r,
  stroke,
  gradient,
}: {
  r: number;
  stroke: string;
  gradient: boolean;
}) {
  const gradientId = `radial-axis-center-${useId().replace(/:/g, "")}`;
  return (
    <>
      {gradient ? (
        <defs>
          <radialGradient id={gradientId}>
            <stop offset="0%" stopColor={stroke} stopOpacity={0.06} />
            <stop offset="100%" stopColor={stroke} stopOpacity={0} />
          </radialGradient>
        </defs>
      ) : null}
      <circle
        fill={gradient ? `url(#${gradientId})` : "none"}
        r={r}
        stroke={stroke}
        strokeOpacity={0.1}
        strokeWidth={1}
      />
    </>
  );
}

function AxisTickRing({
  tickCount,
  majorTickEvery,
  stroke,
}: {
  tickCount: number;
  majorTickEvery: number;
  stroke: string;
}) {
  const { radius, layout, startAngle, endAngle, isFullCircle } =
    useRadialChart();
  const span = endAngle - startAngle;
  return (
    <g stroke={stroke} strokeLinecap="round">
      {Array.from(
        { length: isFullCircle ? tickCount : tickCount + 1 },
        (_, i) => {
          const angle = startAngle + (i / tickCount) * span;
          const major = majorTickEvery > 0 && i % majorTickEvery === 0;
          const a = polarToCartesian(angle, radius * layout.tickInner);
          const b = polarToCartesian(
            angle,
            radius * (major ? layout.tickMajorOuter : layout.tickMinorOuter)
          );
          return (
            <line
              key={`tick-${angle}`}
              strokeOpacity={major ? 0.4 : 0.22}
              strokeWidth={major ? 1.25 : 1}
              x1={a.x}
              x2={b.x}
              y1={a.y}
              y2={b.y}
            />
          );
        }
      )}
    </g>
  );
}

function AxisSpokes({
  angles,
  stroke,
  opacity,
  enter,
}: {
  angles: number[];
  stroke: string;
  opacity: number;
  enter: GridEnter;
}) {
  const { innerRadius, outerRadius } = useRadialChart();
  return (
    <g stroke={stroke} strokeOpacity={opacity}>
      {angles.map((angle, i) => {
        const a = polarToCartesian(angle, innerRadius);
        const b = polarToCartesian(angle, outerRadius);
        if (!enter.animate) {
          return (
            <line key={`spoke-${angle}`} x1={a.x} x2={b.x} y1={a.y} y2={b.y} />
          );
        }
        // RadarAxis: each spoke extends from its inner end outward.
        const end = enter.revealed ? b : a;
        return (
          <m.line
            animate={{ x2: end.x, y2: end.y }}
            initial={{ x2: a.x, y2: a.y }}
            key={`spoke-${angle}`}
            transition={{
              ...GRID_SPOKE_SPRING,
              delay: i * GRID_SPOKE_STAGGER_S,
            }}
            x1={a.x}
            y1={a.y}
          />
        );
      })}
    </g>
  );
}

function AxisValueRings({
  ticks,
  format,
  showLabels,
  labelAngle,
  stroke,
  opacity,
  textProps,
  enter,
  firstRing,
  labelDelay,
}: {
  ticks: number[];
  format: (value: number) => string;
  showLabels: boolean;
  labelAngle: number;
  stroke: string;
  opacity: number;
  textProps: TextProps;
  enter: GridEnter;
  /** Enter index of the innermost value ring */
  firstRing: number;
  labelDelay: number;
}) {
  const { valueScale, startAngle, endAngle } = useRadialChart();
  // Innermost ring first, whatever order the ticks came in.
  const order = [...ticks].sort(
    (a, b) => Math.abs(valueScale(a)) - Math.abs(valueScale(b))
  );
  return (
    <g>
      <g fill="none" stroke={stroke} strokeOpacity={opacity}>
        {ticks.map((v) => (
          <GridRingEnter
            enter={enter}
            index={firstRing + order.indexOf(v)}
            key={`ring-${v}`}
          >
            <path d={radialArcPath(valueScale(v), startAngle, endAngle)} />
          </GridRingEnter>
        ))}
      </g>
      {showLabels
        ? ticks.map((v) => {
            const p = polarToCartesian(labelAngle, valueScale(v));
            return (
              <GridLabelFade
                delay={
                  labelDelay + order.indexOf(v) * GRID_VALUE_LABEL_STAGGER_S
                }
                enter={enter}
                key={`ring-label-${v}`}
              >
                <text
                  {...textProps}
                  fontSize={textProps.fontSize * 0.85}
                  paintOrder="stroke"
                  stroke="var(--background)"
                  strokeLinejoin="round"
                  strokeWidth={4}
                  textAnchor="middle"
                  x={p.x}
                  y={p.y}
                >
                  {format(v)}
                </text>
              </GridLabelFade>
            );
          })
        : null}
    </g>
  );
}

/** Angular charts: category label just before each ring's start. */
function AxisRingLabels({
  labelFormat,
  textProps,
  enter,
  labelDelay,
}: {
  labelFormat: RadialAxisProps["labelFormat"];
  textProps: TextProps;
  enter: GridEnter;
  labelDelay: number;
}) {
  const { data, xDataKey, startAngle, endAngle, ringBand } = useRadialChart();
  // Steps back along the start tangent; rotated upright for 3 / 9 o'clock starts.
  const layout = arcStartLabelLayout(
    startAngle,
    endAngle,
    textProps.fontSize * 0.6
  );
  return (
    <>
      {data.map((d, i) => {
        const { x, y, transform } = layout.position(ringBand(i).center);
        return (
          <GridLabelFade
            delay={labelDelay + i * GRID_VALUE_LABEL_STAGGER_S}
            enter={enter}
            key={`ring-label-${i}`}
          >
            <text
              {...textProps}
              fontSize={textProps.fontSize * 0.8}
              textAnchor={layout.anchor}
              transform={transform}
              x={x}
              y={y}
            >
              {bandLabel(d[xDataKey], i, labelFormat)}
            </text>
          </GridLabelFade>
        );
      })}
    </>
  );
}

/** Enter index of each ring-like layer, and when the labels start. */
function gridEnterOrder({
  showCircle,
  tickRing,
  valueRings,
  outerArc,
}: {
  showCircle: boolean;
  tickRing: boolean;
  valueRings: number;
  outerArc: boolean;
}) {
  const tickRingIndex = Number(showCircle);
  const firstValueRing = tickRingIndex + Number(tickRing);
  const outerArcIndex = firstValueRing + valueRings;
  return {
    tickRingIndex,
    firstValueRing,
    outerArcIndex,
    labelDelay: gridLabelDelay(outerArcIndex + Number(outerArc)),
  };
}

/** Angle labels — fade in while sliding out from the center (RadarLabels). */
function AxisAngleLabels({
  labels,
  orientation,
  labelRadius,
  fontSize,
  rotated,
  textProps,
  enter,
  labelDelay,
}: {
  labels: AngleLabel[];
  rotated: boolean;
  orientation: RadialLabelOrientation;
  labelRadius: number;
  fontSize: number;
  textProps: TextProps;
  enter: GridEnter;
  labelDelay: number;
}) {
  const stagger = Math.min(
    GRID_ANGLE_LABEL_STAGGER_S,
    ANGLE_LABEL_MAX_STAGGER_S / Math.max(1, labels.length)
  );
  return (
    <>
      {labels.map((label, i) => {
        const { transform, anchor } = labelPlacement(
          orientation,
          label.angle,
          labelRadius
        );
        const text = (
          <text
            {...textProps}
            fontSize={rotated ? fontSize * 0.8 : fontSize}
            textAnchor={anchor}
            transform={transform}
          >
            {label.text}
          </text>
        );
        if (!enter.animate) {
          return <g key={label.key}>{text}</g>;
        }
        const from = polarToCartesian(label.angle, -labelRadius);
        const shown = { opacity: 1, x: 0, y: 0 };
        const hidden = { opacity: 0, x: from.x, y: from.y };
        return (
          <m.g
            animate={enter.revealed ? shown : hidden}
            initial={hidden}
            key={label.key}
            transition={{
              opacity: {
                duration: GRID_ANGLE_LABEL_FADE_S,
                delay: labelDelay + i * stagger,
              },
              x: GRID_SPOKE_SPRING,
              y: GRID_SPOKE_SPRING,
            }}
          >
            {text}
          </m.g>
        );
      })}
    </>
  );
}

function useAngleLabels({
  labels,
  valueTicks,
  valueTickFormat,
  labelEvery,
  labelFormat,
  timeTicks,
}: {
  labels: string[] | false | undefined;
  valueTicks: number[];
  valueTickFormat: (value: number) => string;
  labelEvery: number;
  labelFormat: RadialAxisProps["labelFormat"];
  timeTicks: TimeTick[];
}): AngleLabel[] {
  const {
    data,
    xDataKey,
    binCount,
    angleType,
    orientation,
    isFullCircle,
    binAngle,
    fractionToAngle,
    valueToAngle,
  } = useRadialChart();
  return useMemo((): AngleLabel[] => {
    if (labels === false) {
      return [];
    }
    if (labels) {
      return evenLabels(labels, isFullCircle, fractionToAngle);
    }
    if (orientation === "angular") {
      return valueTicks.map((v) => ({
        key: `value-${v}`,
        angle: valueToAngle(v),
        text: valueTickFormat(v),
      }));
    }
    if (angleType === "band") {
      const every = Math.max(1, Math.round(labelEvery));
      const result: AngleLabel[] = [];
      for (let i = 0; i < binCount; i += every) {
        result.push({
          key: `band-${i}`,
          angle: binAngle(i),
          text: bandLabel(data[i]?.[xDataKey], i, labelFormat),
        });
      }
      return result;
    }
    if (angleType === "time") {
      return timeTicks.flatMap((t) =>
        t.labelAngle === null
          ? []
          : [{ key: `time-${t.time}`, angle: t.labelAngle, text: t.text }]
      );
    }
    return evenLabels(DEFAULT_LABELS, isFullCircle, fractionToAngle);
  }, [
    labels,
    isFullCircle,
    fractionToAngle,
    orientation,
    valueTicks,
    valueToAngle,
    valueTickFormat,
    angleType,
    labelEvery,
    binCount,
    data,
    xDataKey,
    binAngle,
    labelFormat,
    timeTicks,
  ]);
}

function resolveValueTicks(
  spec: number | number[] | undefined,
  domain: [number, number]
): number[] {
  if (spec === undefined) {
    return [];
  }
  return typeof spec === "number" ? radialValueTicks(domain, spec) : spec;
}

/**
 * Axis chrome for {@link RadialChart}: the center circle, the tick ring,
 * angle labels (clock hours, rotated category labels or time ticks),
 * optional value grid rings with labels, and — for `angular` charts — value
 * ticks along the arc with category labels at each ring's start.
 */
export function RadialAxis({
  showCircle = true,
  centerGradient = false,
  tickCount: tickCountProp,
  majorTickEvery = 6,
  labels,
  labelColor = "var(--muted-foreground)",
  stroke = "var(--foreground)",
  labelOrientation: labelOrientationProp,
  labelRadius: labelRadiusProp,
  labelEvery = 1,
  labelFormat,
  timeTicks = 12,
  timeTickFormat,
  timeLabelPosition = "between",
  angleGrid: angleGridProp,
  valueTicks: valueTicksProp,
  valueTickFormat = formatNumber,
  showValueLabels = true,
  valueLabelAngle,
  showRingLabels = true,
  gridOpacity = 0.12,
}: RadialAxisProps) {
  const {
    radius,
    layout,
    centerRadius,
    outerRadius,
    angleType,
    orientation,
    startAngle,
    endAngle,
    timeDomain,
    timeToAngle,
    valueDomain,
    valueToAngle,
    animate,
    revealed,
  } = useRadialChart();
  const enter = useMemo<GridEnter>(
    () => ({ animate, revealed }),
    [animate, revealed]
  );
  const fontSize = radialLabelFontSize(radius);
  const angular = orientation === "angular";
  const isClock = angleType === "clock" && !angular;
  const isBand = angleType === "band" && !angular;

  const tickCount = tickCountProp ?? (isClock ? 24 : 0);
  const labelOrientation =
    labelOrientationProp ?? (isBand ? "radial" : "horizontal");
  const rotated = labelOrientation !== "horizontal";
  const defaultLabelRadius = rotated
    ? layout.bandOuter + 0.03
    : layout.axisLabel;
  const labelRadius = radius * (labelRadiusProp ?? defaultLabelRadius);
  const angleGrid = angleGridProp ?? (angleType === "time" || angular);

  const valueTicks = useMemo(
    () =>
      resolveValueTicks(
        valueTicksProp ?? (angular ? 5 : undefined),
        valueDomain
      ),
    [valueTicksProp, angular, valueDomain]
  );

  const timeTickList = useMemo(
    () =>
      !angular && angleType === "time" && timeDomain
        ? computeTimeTicks({
            timeDomain,
            timeTicks,
            timeTickFormat,
            timeLabelPosition,
            timeToAngle,
          })
        : [],
    [
      angular,
      angleType,
      timeDomain,
      timeTicks,
      timeTickFormat,
      timeLabelPosition,
      timeToAngle,
    ]
  );

  const angleLabels = useAngleLabels({
    labels,
    valueTicks,
    valueTickFormat,
    labelEvery,
    labelFormat,
    timeTicks: timeTickList,
  });

  const spokeAngles = useMemo(() => {
    if (!angleGrid) {
      return [];
    }
    return angular
      ? valueTicks.map(valueToAngle)
      : timeTickList.map((t) => t.angle);
  }, [angleGrid, angular, valueTicks, valueToAngle, timeTickList]);

  // Enter order: center circle, tick ring, value rings (inside out), outer arc.
  const valueRingCount = angular ? 0 : valueTicks.length;
  const { tickRingIndex, firstValueRing, outerArcIndex, labelDelay } =
    gridEnterOrder({
      showCircle,
      tickRing: tickCount > 0,
      valueRings: valueRingCount,
      outerArc: angular,
    });

  const textProps: TextProps = {
    className: "font-mono",
    dominantBaseline: "central",
    fill: labelColor,
    fontSize,
    stroke: "none",
    style: { fill: labelColor },
  };

  return (
    <g pointerEvents="none">
      {showCircle ? (
        <GridRingEnter enter={enter} index={0}>
          <AxisCenterCircle
            gradient={centerGradient}
            r={centerRadius}
            stroke={stroke}
          />
        </GridRingEnter>
      ) : null}

      {tickCount > 0 ? (
        <GridRingEnter enter={enter} index={tickRingIndex}>
          <AxisTickRing
            majorTickEvery={majorTickEvery}
            stroke={stroke}
            tickCount={tickCount}
          />
        </GridRingEnter>
      ) : null}

      {spokeAngles.length > 0 ? (
        <AxisSpokes
          angles={spokeAngles}
          enter={enter}
          opacity={gridOpacity}
          stroke={stroke}
        />
      ) : null}

      {valueRingCount > 0 ? (
        <AxisValueRings
          enter={enter}
          firstRing={firstValueRing}
          format={valueTickFormat}
          labelAngle={
            valueLabelAngle === undefined
              ? startAngle
              : (valueLabelAngle * Math.PI) / 180
          }
          labelDelay={labelDelay}
          opacity={gridOpacity}
          showLabels={showValueLabels}
          stroke={stroke}
          textProps={textProps}
          ticks={valueTicks}
        />
      ) : null}

      {angular ? (
        <GridRingEnter enter={enter} index={outerArcIndex}>
          <path
            d={radialArcPath(outerRadius, startAngle, endAngle)}
            fill="none"
            stroke={stroke}
            strokeOpacity={gridOpacity}
          />
        </GridRingEnter>
      ) : null}

      <AxisAngleLabels
        enter={enter}
        fontSize={fontSize}
        labelDelay={labelDelay}
        labelRadius={labelRadius}
        labels={angleLabels}
        orientation={labelOrientation}
        rotated={rotated}
        textProps={textProps}
      />

      {angular && showRingLabels ? (
        <AxisRingLabels
          enter={enter}
          labelDelay={labelDelay}
          labelFormat={labelFormat}
          textProps={textProps}
        />
      ) : null}
    </g>
  );
}

RadialAxis.displayName = "RadialAxis";

// ---- inlined from packages/ui/src/charts/chart-center-typography.ts ----
/**
 * Fluid typography for pie / ring / gauge center labels.
 *
 * Uses CSS container query units (`cqw`) so values scale with the center
 * hole — not the viewport — which keeps stat text readable on small charts.
 */
export const chartCenterContainerClassName =
  "@container/chart-center size-full min-w-0";

/** Primary stat — ~22% of center width, clamped between text-sm and text-3xl. */
export const chartCenterValueClassName =
  "font-bold tabular-nums leading-none text-[clamp(0.75rem,22cqw,1.875rem)]";

/** Supporting label — ~9% of center width, clamped between 10px and text-xs. */
export const chartCenterLabelClassName =
  "max-w-full truncate leading-tight text-[clamp(0.625rem,9cqw,0.75rem)]";

// ---- inlined from packages/ui/src/charts/radial-center.tsx ----
export interface RadialCenterState {
  /** Hovered bin, or null at rest */
  index: number | null;
  /** Hovered datum, or null at rest */
  datum: Record<string, unknown> | null;
  /** Hovered bin's x label (e.g. "09:15"), or null at rest */
  label: string | null;
  /** True when the hovered bin has no series values (future / ghost bin) */
  isFuture: boolean;
  /** Per-series totals over every non-future bin */
  totals: Record<string, number>;
  /** Per-series values of the hovered bin (0 when missing / at rest) */
  values: Record<string, number>;
}

export interface RadialCenterProps {
  /** Label under the value at rest. Default: "Total" */
  defaultLabel?: string;
  formatOptions?: ChartStatFlowFormat;
  prefix?: string;
  suffix?: string;
  className?: string;
  valueClassName?: string;
  labelClassName?: string;
  /** Full control over the center content (at rest and while hovering) */
  children?: (state: RadialCenterState) => ReactNode;
}

/**
 * Center content of {@link RadialChart}, drawn as HTML over the SVG hole
 * (same approach as `PieCenter`). Shows the sum of every series' total at
 * rest and the hovered bin's sum while scrubbing; pass `children` for custom
 * content.
 */
export function RadialCenter({
  defaultLabel = "Total",
  formatOptions,
  prefix,
  suffix,
  className,
  valueClassName = chartCenterValueClassName,
  labelClassName = chartCenterLabelClassName,
  children,
}: RadialCenterProps) {
  const { data, series, xDataKey, hoveredIndex, futureBins, totals } =
    useRadialChart();

  const state = useMemo((): RadialCenterState => {
    const datum = hoveredIndex === null ? null : (data[hoveredIndex] ?? null);
    const values: Record<string, number> = {};
    for (const s of series) {
      values[s.dataKey] = radialNumberAt(datum, s.dataKey) ?? 0;
    }
    const rawLabel = datum?.[xDataKey];
    return {
      index: hoveredIndex,
      datum,
      label: rawLabel === undefined ? null : String(rawLabel),
      isFuture:
        hoveredIndex === null ? false : Boolean(futureBins[hoveredIndex]),
      totals,
      values,
    };
  }, [data, series, xDataKey, hoveredIndex, futureBins, totals]);

  const containerClassName = cn(
    chartCenterContainerClassName,
    "flex flex-col items-center justify-center text-center",
    className
  );

  if (children) {
    return <div className={containerClassName}>{children(state)}</div>;
  }

  const source = state.datum ? state.values : state.totals;
  const value = Object.values(source).reduce((sum, v) => sum + v, 0);

  return (
    <div className={containerClassName}>
      <ChartStatFlow
        formatOptions={formatOptions}
        label={state.label ?? defaultLabel}
        labelClassName={labelClassName}
        prefix={prefix}
        suffix={suffix}
        value={value}
        valueClassName={valueClassName}
      />
    </div>
  );
}

RadialCenter.displayName = "RadialCenter";

// ---- inlined from packages/ui/src/charts/pattern-tile.tsx ----
export interface PatternTileProps {
  /** Unique id — reference it as `fill="url(#id)"`. */
  id: string;
  /** Tile artwork. Paint with `currentColor` so `color` drives it. */
  children: ReactNode;
  /** Native tile size of the artwork's viewBox (square). Default: 48 */
  size?: number;
  /** Multiplier on the rendered tile size. Default: 1 */
  scale?: number;
  /** Colour applied as `currentColor`. Default: `var(--chart-1)` */
  color?: string;
  /** Opacity of the artwork (not the background). Default: 1 */
  opacity?: number;
  /** Optional solid fill painted under the artwork. */
  background?: string;
}

/**
 * Square SVG pattern built from tile artwork drawn in a `size × size` viewBox.
 * Hoisted into chart `<defs>` like the other `Pattern*` components.
 */
export function PatternTile({
  id,
  children,
  size = 48,
  scale = 1,
  color = "var(--chart-1)",
  opacity = 1,
  background,
}: PatternTileProps) {
  const tile = size * scale;
  return (
    <defs>
      <pattern
        height={tile}
        id={id}
        patternUnits="userSpaceOnUse"
        viewBox={`0 0 ${size} ${size}`}
        width={tile}
      >
        {background ? (
          <rect fill={background} height={size} width={size} />
        ) : null}
        <g opacity={opacity} style={{ color }}>
          {children}
        </g>
      </pattern>
    </defs>
  );
}

PatternTile.displayName = "PatternTile";

// ---- inlined from packages/ui/src/charts/pattern-preset.tsx ----
/**
 * Pattern presets — minimal repeating cells re-authored from Nucleo's free SVG
 * patterns (https://nucleoapp.com/svg-patterns/). Every cell is painted with
 * `currentColor`, so `color` drives it. Base names use 6px spacing; `-sparse`
 * and `-dense` variants double or halve it.
 */
interface PatternPresetDef {
  label: string;
  family: PatternPresetFamily;
  /** Cell size in user units (the pattern repeats every `size × scale` px). */
  size: number;
  /** Filled artwork. */
  fill?: string;
  /** 1px-stroked artwork (stroke width follows `strokeWidth`). */
  stroke?: string;
}

export type PatternPresetFamily =
  | "lines"
  | "grids"
  | "dashed"
  | "dots"
  | "circles"
  | "tiles";

const PATTERN_PRESET_DEFS = {
  vertical: {
    label: "Vertical",
    family: "lines",
    size: 6,
    stroke: "M5.5 0V6M-0.5 0V6",
  },
  "vertical-dense": {
    label: "Vertical dense",
    family: "lines",
    size: 3,
    stroke: "M2.5 0V3M-0.5 0V3",
  },
  horizontal: {
    label: "Horizontal",
    family: "lines",
    size: 6,
    stroke: "M0 5.5H6M0 -0.5H6",
  },
  "horizontal-dense": {
    label: "Horizontal dense",
    family: "lines",
    size: 3,
    stroke: "M0 2.5H3M0 -0.5H3",
  },
  "diagonal-up": {
    label: "Diagonal up",
    family: "lines",
    size: 6,
    stroke: "M-2 1L1 -2M-1 6L6 -1M4 7L7 4",
  },
  "diagonal-up-sparse": {
    label: "Diagonal up sparse",
    family: "lines",
    size: 12,
    stroke: "M-2 1L1 -2M-1 12L12 -1M10 13L13 10",
  },
  "diagonal-down": {
    label: "Diagonal down",
    family: "lines",
    size: 6,
    stroke: "M-1 -1L7 7M-2 4L2 8M4 -2L8 2",
  },
  "diagonal-down-sparse": {
    label: "Diagonal down sparse",
    family: "lines",
    size: 12,
    stroke: "M-1 -1L13 13M-2 10L2 14M10 -2L14 2",
  },
  grid: {
    label: "Grid",
    family: "grids",
    size: 6,
    stroke: "M5.5 0V6M-0.5 0V6M0 5.5H6M0 -0.5H6",
  },
  "vertical-dashed": {
    label: "Vertical dashed",
    family: "dashed",
    size: 6,
    fill: "M6 1V4H5V1H6Z",
  },
  "horizontal-dashed": {
    label: "Horizontal dashed",
    family: "dashed",
    size: 6,
    fill: "M4 6L1 6L1 5L4 5L4 6Z",
  },
  "horizontal-dashed-dense": {
    label: "Horizontal dashed dense",
    family: "dashed",
    size: 6,
    fill: "M4 6L1 6L1 5L4 5L4 6ZM4 3L1 3L1 2L4 2L4 3Z",
  },
  "grid-dashed": {
    label: "Grid dashed",
    family: "dashed",
    size: 6,
    fill: "M6 1V4H5V1H6ZM4 6L1 6L1 5L4 5L4 6Z",
  },
  "grid-dotted": {
    label: "Grid dotted",
    family: "dashed",
    size: 6,
    fill: "M1 6V5H2V6H1ZM3 6V5H4V6H3ZM5 6V5H6V6H5ZM6 4H5V3H6V4ZM6 2H5V1H6V2Z",
  },
  dots: { label: "Dots", family: "dots", size: 6, fill: "M6 5H5V6H6V5Z" },
  "dots-sparse": {
    label: "Dots sparse",
    family: "dots",
    size: 12,
    fill: "M12 11H11V12H12V11ZM6 5H5V6H6V5Z",
  },
  "diagonal-dots-up": {
    label: "Diagonal dots up",
    family: "dots",
    size: 6,
    fill: "M5 5h1v1h-1zM3 1h1v1h-1zM1 3h1v1h-1z",
  },
  "diagonal-dots-up-sparse": {
    label: "Diagonal dots up sparse",
    family: "dots",
    size: 12,
    fill: "M5 5h1v1h-1zM11 11h1v1h-1zM3 7h1v1h-1zM1 9h1v1h-1zM7 3h1v1h-1zM9 1h1v1h-1z",
  },
  "diagonal-dots-down": {
    label: "Diagonal dots down",
    family: "dots",
    size: 6,
    fill: "M5 5h1v1h-1zM3 3h1v1h-1zM1 1h1v1h-1z",
  },
  "diagonal-dots-down-sparse": {
    label: "Diagonal dots down sparse",
    family: "dots",
    size: 12,
    fill: "M11 11h1v1h-1zM9 9h1v1h-1zM7 7h1v1h-1zM5 5h1v1h-1zM3 3h1v1h-1zM1 1h1v1h-1z",
  },
  "circles-dense": {
    label: "Circles dense",
    family: "circles",
    size: 6,
    fill: "M1 2.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z",
  },
  circles: {
    label: "Circles",
    family: "circles",
    size: 12,
    fill: "M4 5.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z",
  },
  "circles-sparse": {
    label: "Circles sparse",
    family: "circles",
    size: 24,
    fill: "M4 5.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM16 17.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z",
  },
  blocks: { label: "Blocks", family: "tiles", size: 6, fill: "M1 1h3v3h-3z" },
  "checkerboard-xs": {
    label: "Checkerboard XS",
    family: "tiles",
    size: 6,
    fill: "M0 0h3v3h-3zM3 3h3v3h-3z",
  },
  "checkerboard-sm": {
    label: "Checkerboard SM",
    family: "tiles",
    size: 8,
    fill: "M0 0h4v4h-4zM4 4h4v4h-4z",
  },
  checkerboard: {
    label: "Checkerboard",
    family: "tiles",
    size: 12,
    fill: "M0 0h6v6h-6zM6 6h6v6h-6z",
  },
  "checkerboard-lg": {
    label: "Checkerboard LG",
    family: "tiles",
    size: 24,
    fill: "M12 0H0V12H12V0ZM24 12H12V24H24V12Z",
  },
  "checkerboard-inset": {
    label: "Checkerboard inset",
    family: "tiles",
    size: 12,
    fill: "M0 0h5v5h-5zM6 6h5v5h-5z",
  },
} as const satisfies Record<string, PatternPresetDef>;

export const PATTERN_PRESET_IDS = [
  "none",
  "vertical",
  "vertical-dense",
  "horizontal",
  "horizontal-dense",
  "diagonal-up",
  "diagonal-up-sparse",
  "diagonal-down",
  "diagonal-down-sparse",
  "grid",
  "vertical-dashed",
  "horizontal-dashed",
  "horizontal-dashed-dense",
  "grid-dashed",
  "grid-dotted",
  "dots",
  "dots-sparse",
  "diagonal-dots-up",
  "diagonal-dots-up-sparse",
  "diagonal-dots-down",
  "diagonal-dots-down-sparse",
  "circles-dense",
  "circles",
  "circles-sparse",
  "blocks",
  "checkerboard-xs",
  "checkerboard-sm",
  "checkerboard",
  "checkerboard-lg",
  "checkerboard-inset",
] as const;

/** A current preset id (what `PATTERN_PRESET_IDS` lists). */
export type PatternPresetKey = (typeof PATTERN_PRESET_IDS)[number];

/** Ids from the pre-Nucleo preset set, still accepted and mapped forward. */
export type LegacyPatternPresetId = "diagonal" | "cross" | "accent";

/** Any accepted preset id — current or legacy. */
export type PatternPresetId = PatternPresetKey | LegacyPatternPresetId;

const LEGACY_PATTERN_PRESETS: Record<LegacyPatternPresetId, PatternPresetKey> =
  {
    diagonal: "diagonal-up",
    cross: "grid",
    accent: "diagonal-up",
  };

/** Map any preset id (current or legacy) to a current one; unknown → `none`. */
export function resolvePatternPresetId(
  preset: string | null | undefined
): PatternPresetKey {
  if (!preset) {
    return "none";
  }
  if (preset in LEGACY_PATTERN_PRESETS) {
    return LEGACY_PATTERN_PRESETS[preset as LegacyPatternPresetId];
  }
  return (PATTERN_PRESET_IDS as readonly string[]).includes(preset)
    ? (preset as PatternPresetKey)
    : "none";
}

export interface PatternPresetMeta {
  id: Exclude<PatternPresetKey, "none">;
  label: string;
  family: PatternPresetFamily;
  size: number;
}

/** Every preset except `none`, in display order. */
export const PATTERN_PRESETS: readonly PatternPresetMeta[] = (
  Object.entries(PATTERN_PRESET_DEFS) as [
    Exclude<PatternPresetKey, "none">,
    PatternPresetDef,
  ][]
).map(([id, def]) => ({
  id,
  label: def.label,
  family: def.family,
  size: def.size,
}));

export interface PatternPresetOptions {
  /** Artwork colour (`currentColor`). Default: `var(--chart-1)` */
  color?: string;
  /** Tile size multiplier. Default: 1 */
  scale?: number;
  /** Stroke width for line presets, in cell units. Default: 1 */
  strokeWidth?: number;
  /** Artwork opacity. Default: 1 */
  opacity?: number;
  /** Solid fill painted under the artwork. */
  tileBackground?: string;
  /** @deprecated No effect — only applied to the pre-Nucleo circle presets. */
  radius?: number;
  /** @deprecated No effect — only applied to the pre-Nucleo circle presets. */
  complement?: boolean;
  /** @deprecated No effect — only applied to the pre-Nucleo circle presets. */
  fill?: string;
  /** @deprecated No effect — only applied to the pre-Nucleo dot preset. */
  dotFill?: boolean;
}

/** Presets drawn as circles. */
export function isCirclePattern(preset: PatternPresetId): boolean {
  const id = resolvePatternPresetId(preset);
  return id !== "none" && PATTERN_PRESET_DEFS[id].family === "circles";
}

/** @deprecated Use `isCirclePattern`. */
export function isCirclesPattern(preset: PatternPresetId): boolean {
  return isCirclePattern(preset);
}

/** Rendered tile size for a preset at `scale`. */
export function patternPresetTileSize(
  preset: PatternPresetId,
  scale = 1
): { width: number; height: number; strokeWidth: number } {
  const id = resolvePatternPresetId(preset);
  const def: PatternPresetDef | undefined =
    id === "none" ? undefined : PATTERN_PRESET_DEFS[id];
  const size = (def?.size ?? 6) * scale;
  return {
    width: size,
    height: size,
    strokeWidth: def?.stroke ? scale : 0,
  };
}

/** Renders the `<defs><pattern/></defs>` node for a preset. */
export function renderPatternPreset(
  preset: PatternPresetId,
  id: string,
  options: PatternPresetOptions = {}
): ReactNode {
  const resolved = resolvePatternPresetId(preset);
  if (resolved === "none") {
    return null;
  }
  const def: PatternPresetDef = PATTERN_PRESET_DEFS[resolved];
  const color =
    options.color ?? (preset === "accent" ? "#e879f9" : "var(--chart-1)");

  return (
    <PatternTile
      background={options.tileBackground}
      color={color}
      id={id}
      opacity={options.opacity}
      scale={options.scale}
      size={def.size}
    >
      {def.fill ? <path d={def.fill} fill="currentColor" /> : null}
      {def.stroke ? (
        <path
          d={def.stroke}
          fill="none"
          stroke="currentColor"
          strokeWidth={options.strokeWidth ?? 1}
        />
      ) : null}
    </PatternTile>
  );
}

export interface PatternPresetProps extends PatternPresetOptions {
  /** Unique id — reference it as `fill="url(#id)"`. */
  id: string;
  /** Preset to draw. Default: `"diagonal-up"` */
  preset?: PatternPresetId;
}

/**
 * Pattern definition for any preset. Drop it into a chart's children and
 * reference it with `fill="url(#id)"`.
 *
 * @example <PatternPreset id="stripes" preset="diagonal-up" color="var(--chart-2)" />
 */
export function PatternPreset({
  id,
  preset = "diagonal-up",
  ...options
}: PatternPresetProps) {
  return <>{renderPatternPreset(preset, id, options)}</>;
}

PatternPreset.displayName = "PatternPreset";

// ---- inlined from packages/ui/src/charts/radial-dot-bar-layout.ts ----
/**
 * How dots are placed on each concentric row.
 * - `grid`: constant arc spacing, so outer rows hold more dots and the dot
 *   density stays even (area ∝ value with a radial scale).
 * - `columns`: one dot per bin on every row — strict radial columns.
 */
export type RadialDotLayout = "grid" | "columns";

export interface RadialDotSlot {
  /** Row index, 0 = innermost */
  row: number;
  /** Bin (time slot) the dot belongs to */
  bin: number;
  /** Angle in radians, 0 = 12 o'clock, clockwise */
  angle: number;
  radius: number;
  x: number;
  y: number;
}

export interface RadialDotGridInput {
  binCount: number;
  /** Radius of the band's base (row 0 sits half a step outside it) */
  baseRadius: number;
  /** Centre-to-centre spacing between rows (and between dots on a row) */
  spacing: number;
  rows: number;
  layout?: RadialDotLayout;
}

/** Radius of row `row` (dot centre). */
export function radialDotRowRadius(
  baseRadius: number,
  spacing: number,
  row: number
): number {
  return baseRadius + spacing * (row + 0.5);
}

/**
 * Every dot slot of the polar grid, grouped by bin and sorted by row
 * (innermost first). Bins with no slot on a row simply skip that row.
 */
export function computeRadialDotGrid({
  binCount,
  baseRadius,
  spacing,
  rows,
  layout = "grid",
}: RadialDotGridInput): RadialDotSlot[][] {
  const byBin: RadialDotSlot[][] = Array.from({ length: binCount }, () => []);
  if (binCount <= 0 || spacing <= 0 || rows <= 0) {
    return byBin;
  }

  for (let row = 0; row < rows; row++) {
    const radius = radialDotRowRadius(baseRadius, spacing, row);
    const count =
      layout === "columns"
        ? binCount
        : Math.max(1, Math.round((TAU * radius) / spacing));

    for (let j = 0; j < count; j++) {
      const angle = ((j + 0.5) / count) * TAU;
      const bin = Math.min(binCount - 1, Math.floor((angle / TAU) * binCount));
      const { x, y } = polarToCartesian(angle, radius);
      byBin[bin]?.push({ row, bin, angle, radius, x, y });
    }
  }

  return byBin;
}

/**
 * Value → row count, using a radial scale so the dot area (and with the `grid`
 * layout, the dot count) grows linearly with the value.
 */
export function createRadialRowScale({
  maxValue,
  baseRadius,
  spacing,
  rows,
}: {
  maxValue: number;
  baseRadius: number;
  spacing: number;
  rows: number;
}): (value: number) => number {
  const radial = createRadialScale({
    maxValue,
    innerRadius: baseRadius,
    outerRadius: baseRadius + rows * spacing,
  });
  return (value: number) => {
    if (!(value > 0)) {
      return 0;
    }
    return Math.max(0, Math.round((radial(value) - baseRadius) / spacing));
  };
}

/**
 * Stacked row boundaries for one bin: `ends[i]` is the exclusive end row of
 * series `i`. Positive values always get at least one row.
 */
export function stackRadialRows(
  values: number[],
  toRows: (value: number) => number,
  maxRows: number
): number[] {
  const ends: number[] = [];
  let cumulative = 0;
  let previousEnd = 0;
  for (const value of values) {
    const v = value > 0 ? value : 0;
    cumulative += v;
    let end = toRows(cumulative);
    if (v > 0) {
      end = Math.max(end, previousEnd + 1);
    }
    end = Math.min(maxRows, Math.max(previousEnd, end));
    ends.push(end);
    previousEnd = end;
  }
  return ends;
}

// ---- inlined from packages/ui/src/charts/radial-series-color.ts ----
const PALETTE_SIZE = 5;

/**
 * Resolved color for a {@link RadialChart} series: its `color`, else the
 * chart palette by position (`--chart-1` … `--chart-5`, cycling). Layers that
 * are not a chart series (`series` undefined) fall back to var(--foreground).
 */
export function radialSeriesColor(
  series: Pick<RadialSeries, "color"> | undefined,
  index: number
): string {
  if (!series) {
    return "var(--foreground)";
  }
  return (
    series.color ?? `var(--chart-${(Math.max(0, index) % PALETTE_SIZE) + 1})`
  );
}

// ---- inlined from packages/ui/src/charts/radial-dot-bar.tsx ----
/**
 * Pattern fill for a series' (or the ghost layer's) dots, built from the
 * shared pattern presets (`renderPatternPreset`).
 */
export interface RadialDotPattern {
  /** Pattern preset. Default: "diagonal-up" */
  preset?: PatternPresetId;
  /**
   * Custom fill instead of a preset — e.g. `url(#my-pattern)` for a pattern
   * you render yourself. Ignores `preset`, `color`, `scale` and `units`.
   */
  fill?: string;
  /** Stripe / dot color. Default: the series color */
  color?: string;
  /** Pattern tile scale (1 = preset size). Default: 1 */
  scale?: number;
  /** Stripe stroke width in px. Default: preset width × scale */
  strokeWidth?: number;
  /** Tile background behind the stripes. Default: none (transparent) */
  background?: string;
  /** Ring around each dot so patterned dots read as circles. Default: `color`; "none" hides it */
  stroke?: string;
  /** Ring width in px. Default: 1 */
  ringWidth?: number;
  /**
   * - `dot`: the tile is fitted to each dot so every dot shows the same,
   *   centred stripes.
   * - `chart`: one continuous texture across the chart, seen through the dots.
   * Default: "dot"
   */
  units?: "dot" | "chart";
}

export interface RadialDotBarAnnotation {
  /** Bin index the label points at */
  index: number;
  label: string;
  /**
   * Text color. Default: the first `emphasize` series' color, else the
   * color of the series at the bin's tip
   */
  color?: string;
}

export interface RadialDotBarProps {
  /**
   * Datum key of a comparison value (e.g. yesterday's total), drawn as dim
   * "ghost" dots in bins where no series has a value (the rest of the day).
   */
  ghostDataKey?: string;
  /** Ghost dot color. Default: var(--foreground) */
  ghostColor?: string;
  /** Ghost dot opacity. Default: 0.22 */
  ghostOpacity?: number;
  /** Value mapped to the outermost row. Default: largest stack / ghost value */
  maxValue?: number;
  /** Concentric rows across the value band. Default: 14 */
  rows?: number;
  /** Dot placement on each row. Default: "grid" (even density) */
  layout?: RadialDotLayout;
  /** Dot diameter as a fraction of the row spacing. Default: 0.44 */
  dotSize?: number;
  /** Ghost dot diameter as a fraction of the row spacing. Default: 0.26 */
  ghostDotSize?: number;
  /** Fraction of the rows over which `rampFrom` series reach full opacity. Default: 0.5 */
  rampExtent?: number;
  /** Callout labels outside a bin's tip */
  annotations?: RadialDotBarAnnotation[];
  /** Opacity of other series while a legend item is hovered. Default: 0.2 */
  fadedOpacity?: number;
  /**
   * Pattern fills keyed by series `dataKey` (use `"ghost"` for the ghost
   * layer). Pass a preset id (e.g. `"diagonal-up"`) or a {@link RadialDotPattern}.
   * Series without an entry stay solid.
   */
  patterns?: Record<string, PatternPresetId | RadialDotPattern>;
}

const ENTER_SPREAD_S = 0.75;
const ENTER_ROW_STEP_S = 0.03;
const ENTER_DURATION_S = 0.36;

interface DotSpec {
  key: string;
  x: number;
  y: number;
  r: number;
  opacity: number;
  delay: number;
}

interface DotGroup {
  key: string;
  /** Series index, or -1 for the ghost layer */
  seriesIndex: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  dots: DotSpec[];
}

interface ResolvedDotFill {
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  /** Ring inset so the outer edge of the ring matches the dot size */
  inset: number;
  defs: ReactNode;
}

/** Largest tile count ≥ 1 that keeps the tile near the preset size. */
function fitTileCount(diameter: number, tile: number): number {
  return Math.max(1, Math.round(diameter / Math.max(0.5, tile)));
}

function resolveDotFill({
  pattern,
  color,
  id,
  diameter,
}: {
  pattern: PatternPresetId | RadialDotPattern | undefined;
  color: string;
  id: string;
  diameter: number;
}): ResolvedDotFill {
  if (pattern === undefined || pattern === "none") {
    return { fill: color, inset: 0, defs: null };
  }
  const spec: RadialDotPattern =
    typeof pattern === "string" ? { preset: pattern } : pattern;
  const patternColor = spec.color ?? color;
  const stroke = spec.stroke ?? patternColor;
  const ringWidth = stroke === "none" ? 0 : (spec.ringWidth ?? 1);
  const ring = {
    stroke: ringWidth > 0 ? stroke : undefined,
    strokeWidth: ringWidth > 0 ? ringWidth : undefined,
    inset: ringWidth / 2,
  };
  if (spec.fill) {
    return { fill: spec.fill, defs: null, ...ring };
  }
  const preset = spec.preset ?? "diagonal-up";
  if (preset === "none") {
    return { fill: patternColor, defs: null, ...ring };
  }
  const baseScale = spec.scale ?? 1;
  const options = {
    color: patternColor,
    strokeWidth: spec.strokeWidth,
    tileBackground: spec.background,
  };
  if ((spec.units ?? "dot") === "chart" || diameter <= 0) {
    return {
      fill: `url(#${id})`,
      defs: renderPatternPreset(preset, id, { ...options, scale: baseScale }),
      ...ring,
    };
  }
  // Fit a whole number of tiles across the dot, then re-anchor the tile to
  // each dot's bounding box so every dot shows identical, centred stripes.
  const tile = patternPresetTileSize(preset, baseScale).width;
  const count = fitTileCount(diameter, tile);
  const scale = (baseScale * diameter) / (count * tile);
  const baseId = `${id}-base`;
  return {
    fill: `url(#${id})`,
    defs: (
      <>
        {renderPatternPreset(preset, baseId, { ...options, scale })}
        <defs>
          <pattern
            height={1 / count}
            href={`#${baseId}`}
            id={id}
            patternUnits="objectBoundingBox"
            width={1 / count}
            x={0}
            y={0}
          />
        </defs>
      </>
    ),
    ...ring,
  };
}

const DotGroups = memo(function DotGroups({
  groups,
  revealed,
  animate,
  hoveredSeries,
  fadedOpacity,
}: {
  groups: DotGroup[];
  revealed: boolean;
  animate: boolean;
  hoveredSeries: number | null;
  fadedOpacity: number;
}) {
  return (
    <g pointerEvents="none">
      {groups.map((group) => {
        const dimmed =
          hoveredSeries !== null && hoveredSeries !== group.seriesIndex;
        return (
          <g
            fill={group.fill}
            key={group.key}
            stroke={group.stroke}
            strokeWidth={group.strokeWidth}
            style={{
              opacity: dimmed ? fadedOpacity : 1,
              transition: "opacity 0.15s ease-out",
            }}
          >
            {group.dots.map((dot) => (
              <circle
                cx={dot.x}
                cy={dot.y}
                key={dot.key}
                r={dot.r}
                style={{
                  opacity: revealed ? dot.opacity : 0,
                  transform: revealed ? undefined : "scale(0)",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  transition: animate
                    ? `opacity ${ENTER_DURATION_S}s ease-out ${dot.delay}s, transform ${ENTER_DURATION_S}s cubic-bezier(0.2, 0.8, 0.2, 1) ${dot.delay}s`
                    : undefined,
                }}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
});

/**
 * Default annotation color: the first `emphasize` series, else the topmost
 * series with dots in the annotated bin.
 */
function annotationSeriesColor(
  series: RadialSeries[],
  ends: number[] | undefined
): string {
  let index = series.findIndex((s) => s.emphasize);
  if (index < 0 && ends) {
    for (let i = ends.length - 1; i >= 0; i--) {
      if ((ends[i] ?? 0) > (i > 0 ? (ends[i - 1] ?? 0) : 0)) {
        index = i;
        break;
      }
    }
  }
  return radialSeriesColor(series[index], Math.max(0, index));
}

/**
 * Radial dot bars for {@link RadialChart}: every bin is a stacked column of
 * dots on concentric rows (innermost series first), cascading outward on
 * enter like `BarSquares`. A radial scale keeps the dot count proportional to
 * the value with the default `grid` layout.
 */
export function RadialDotBar({
  ghostDataKey,
  ghostColor = "var(--foreground)",
  ghostOpacity = 0.22,
  maxValue: maxValueProp,
  rows = 14,
  layout = "grid",
  dotSize = 0.44,
  ghostDotSize = 0.26,
  rampExtent = 0.5,
  annotations,
  fadedOpacity = 0.2,
  patterns,
}: RadialDotBarProps) {
  const patternIdBase = `radial-dot-pattern-${useId().replace(/:/g, "")}`;
  const {
    data,
    series,
    binCount,
    radius,
    layout: ringLayout,
    innerRadius,
    outerRadius,
    futureBins,
    hoveredSeries,
    revealed,
    animate,
    binAngle,
  } = useRadialChart();

  const maxValue = useMemo(() => {
    if (maxValueProp !== undefined) {
      return maxValueProp;
    }
    let max = 0;
    data.forEach((d, i) => {
      const value = futureBins[i]
        ? ((ghostDataKey ? radialNumberAt(d, ghostDataKey) : 0) ?? 0)
        : series.reduce(
            (sum, s) => sum + Math.max(0, radialNumberAt(d, s.dataKey) ?? 0),
            0
          );
      max = Math.max(max, value);
    });
    return max;
  }, [maxValueProp, data, series, futureBins, ghostDataKey]);

  const spacing = rows > 0 ? (outerRadius - innerRadius) / rows : 0;

  const grid = useMemo(
    () =>
      computeRadialDotGrid({
        binCount,
        baseRadius: innerRadius,
        spacing,
        rows,
        layout,
      }),
    [binCount, innerRadius, spacing, rows, layout]
  );

  const toRows = useMemo(
    () =>
      createRadialRowScale({
        maxValue,
        baseRadius: innerRadius,
        spacing,
        rows,
      }),
    [maxValue, innerRadius, spacing, rows]
  );

  /** Exclusive end row of each series per bin (future bins: the ghost). */
  const stackEnds = useMemo(
    () =>
      data.map((d, i) => {
        if (futureBins[i]) {
          const ghost = ghostDataKey
            ? (radialNumberAt(d, ghostDataKey) ?? 0)
            : 0;
          return stackRadialRows([ghost], toRows, rows);
        }
        return stackRadialRows(
          series.map((s) => radialNumberAt(d, s.dataKey) ?? 0),
          toRows,
          rows
        );
      }),
    [data, futureBins, ghostDataKey, series, toRows, rows]
  );

  const fills = useMemo(() => {
    const dotDiameter = spacing * dotSize;
    const seriesFills = series.map((s, seriesIndex) =>
      resolveDotFill({
        pattern: patterns?.[s.dataKey],
        color: radialSeriesColor(s, seriesIndex),
        id: `${patternIdBase}-${seriesIndex}`,
        diameter: dotDiameter,
      })
    );
    const ghostFill = resolveDotFill({
      pattern: patterns?.ghost,
      color: ghostColor,
      id: `${patternIdBase}-ghost`,
      diameter: spacing * ghostDotSize,
    });
    return { series: seriesFills, ghost: ghostFill };
  }, [
    spacing,
    dotSize,
    ghostDotSize,
    series,
    patterns,
    ghostColor,
    patternIdBase,
  ]);

  const groups = useMemo((): DotGroup[] => {
    if (spacing <= 0) {
      return [];
    }
    const seriesGroups: DotGroup[] = series.map((s, seriesIndex) => {
      const f = fills.series[seriesIndex];
      return {
        key: `series-${s.dataKey}`,
        seriesIndex,
        fill: f?.fill ?? radialSeriesColor(s, seriesIndex),
        stroke: f?.stroke,
        strokeWidth: f?.strokeWidth,
        dots: [],
      };
    });
    const ghostGroup: DotGroup = {
      key: "ghost",
      seriesIndex: -1,
      fill: fills.ghost.fill,
      stroke: fills.ghost.stroke,
      strokeWidth: fills.ghost.strokeWidth,
      dots: [],
    };
    const seriesR = series.map((_, i) =>
      Math.max(0, (spacing * dotSize) / 2 - (fills.series[i]?.inset ?? 0))
    );
    const ghostR = Math.max(
      0,
      (spacing * ghostDotSize) / 2 - fills.ghost.inset
    );
    const rampRows = Math.max(1, rows * rampExtent);

    const seriesDot = (slot: RadialDotSlot, ends: number[]) => {
      const seriesIndex = ends.findIndex((end) => slot.row < end);
      const s = series[seriesIndex];
      const group = seriesGroups[seriesIndex];
      if (!(s && group)) {
        return null;
      }
      const rampFrom = s.rampFrom ?? 1;
      const ramp = rampFrom + (1 - rampFrom) * Math.min(1, slot.row / rampRows);
      return {
        group,
        r: seriesR[seriesIndex] ?? 0,
        opacity: (s.opacity ?? 1) * ramp,
      };
    };

    grid.forEach((slots, bin) => {
      const ends = stackEnds[bin] ?? [];
      const binDelay = (bin / Math.max(1, binCount)) * ENTER_SPREAD_S;
      for (const slot of slots) {
        let target: { group: DotGroup; r: number; opacity: number } | null =
          null;
        if (futureBins[bin]) {
          target =
            (ends[0] ?? 0) > slot.row
              ? { group: ghostGroup, r: ghostR, opacity: ghostOpacity }
              : null;
        } else {
          target = seriesDot(slot, ends);
        }
        target?.group.dots.push({
          key: `${bin}-${slot.row}-${slot.angle.toFixed(4)}`,
          x: slot.x,
          y: slot.y,
          r: target.r,
          opacity: target.opacity,
          delay: binDelay + slot.row * ENTER_ROW_STEP_S,
        });
      }
    });

    return [ghostGroup, ...seriesGroups];
  }, [
    spacing,
    series,
    ghostColor,
    dotSize,
    ghostDotSize,
    rows,
    rampExtent,
    grid,
    stackEnds,
    binCount,
    futureBins,
    ghostOpacity,
    fills,
  ]);

  const fontSize = radialLabelFontSize(radius);

  return (
    <g>
      {fills.ghost.defs}
      {fills.series.map((f, i) => (
        <g key={series[i]?.dataKey ?? i}>{f.defs}</g>
      ))}
      <DotGroups
        animate={animate}
        fadedOpacity={fadedOpacity}
        groups={groups}
        hoveredSeries={hoveredSeries}
        revealed={revealed}
      />
      {annotations?.map((annotation) => {
        const ends = stackEnds[annotation.index];
        const annotationColor =
          annotation.color ?? annotationSeriesColor(series, ends);
        const tipRow = Math.max(0, (ends?.at(-1) ?? 1) - 1);
        const tipRadius = radialDotRowRadius(innerRadius, spacing, tipRow);
        const angle = binAngle(annotation.index);
        const p = polarToCartesian(
          angle,
          Math.max(
            tipRadius + spacing * 2.5,
            radius * ringLayout.axisLabel * 1.02
          )
        );
        const sin = Math.sin(angle);
        let anchor: "start" | "middle" | "end" = "middle";
        if (sin > 0.25) {
          anchor = "start";
        } else if (sin < -0.25) {
          anchor = "end";
        }
        return (
          <text
            className="font-mono"
            dominantBaseline="central"
            fill={annotationColor}
            fontSize={fontSize}
            key={`annotation-${annotation.index}-${annotation.label}`}
            pointerEvents="none"
            style={{
              opacity: revealed ? 1 : 0,
              transition: animate
                ? `opacity 0.4s ease-out ${ENTER_SPREAD_S}s`
                : undefined,
            }}
            textAnchor={anchor}
            x={p.x}
            y={p.y}
          >
            {annotation.label}
          </text>
        );
      })}
    </g>
  );
}

RadialDotBar.displayName = "RadialDotBar";

// ---- inlined from packages/ui/src/charts/chart-formatters.ts ----
export const shortDateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

export const weekdayDateFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

export const hmsTimeFmt = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

// `Intl.NumberFormat.prototype.format` is a bound getter — safe to extract.
export const intFmt = new Intl.NumberFormat("en-US").format;
export const valueLabelFmt = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
}).format;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Tooltip value for a `<Band>` row: `"low – high"` (ordered), the value itself
 * when both edges read the same key, or `null` when either edge is missing
 * (e.g. Bollinger warm-up rows).
 */
export function formatBandRange(
  point: Record<string, unknown>,
  upperKey: string,
  lowerKey: string,
  format: (value: number) => string = intFmt
): string | number | null {
  const upper = point[upperKey];
  const lower = point[lowerKey];
  if (!(isFiniteNumber(upper) && isFiniteNumber(lower))) {
    return null;
  }
  if (upperKey === lowerKey) {
    return upper;
  }
  return `${format(Math.min(lower, upper))} – ${format(Math.max(lower, upper))}`;
}

/** Below this many rows labels are formatted up front (cheap, no proxy). */
const EAGER_LABEL_LIMIT = 64;

/** `prop` as an array index below `length`, or -1. */
function toArrayIndex(prop: string | symbol, length: number): number {
  if (typeof prop !== "string" || prop.length === 0) {
    return -1;
  }
  const first = prop.charCodeAt(0);
  if (first < 48 || first > 57) {
    return -1;
  }
  const index = Number(prop);
  return Number.isInteger(index) && index < length && String(index) === prop
    ? index
    : -1;
}

/**
 * A `string[]` of per-row labels formatted on first read. Charts expose one
 * label per row (date pill, axis ticks) but usually read only a handful, and
 * `Intl.DateTimeFormat#format` costs ~1 µs per call, so formatting 10k rows up
 * front would add ~10 ms to every mount and data update. Behaves like a
 * regular array (length, indexing, iteration, `map`, `Array.isArray`).
 */
export function lazyLabels(
  length: number,
  format: (index: number) => string
): string[] {
  if (length <= EAGER_LABEL_LIMIT) {
    return Array.from({ length }, (_, index) => format(index));
  }
  const cache: string[] = new Array(length);
  return new Proxy(cache, {
    get(target, prop, receiver) {
      const index = toArrayIndex(prop, length);
      if (index === -1) {
        return Reflect.get(target, prop, receiver);
      }
      let label = target[index];
      if (label === undefined) {
        label = format(index);
        target[index] = label;
      }
      return label;
    },
    has(target, prop) {
      return toArrayIndex(prop, length) !== -1 || Reflect.has(target, prop);
    },
  });
}

// ---- inlined from packages/ui/src/charts/legend/legend-context.tsx ----
// CSS variable references for legend theming
export const legendCssVars = {
  background: "var(--legend)",
  foreground: "var(--legend-foreground)",
  muted: "var(--legend-muted)",
  mutedForeground: "var(--legend-muted-foreground)",
  track: "var(--legend-track)",
};

export interface LegendItemData {
  /** Display label */
  label: string;
  /** Current value */
  value: number;
  /** Maximum value (for progress/percentage calculation) */
  maxValue?: number;
  /** Item color */
  color: string;
}

export interface LegendContextValue {
  /** All legend items */
  items: LegendItemData[];
  /** Currently hovered index */
  hoveredIndex: number | null;
  /** Set hovered index */
  setHoveredIndex: (index: number | null) => void;
}

export interface LegendItemContextValue {
  /** The current item data */
  item: LegendItemData;
  /** Index of this item */
  index: number;
  /** Whether this item is hovered */
  isHovered: boolean;
  /** Whether this item is faded (another item is hovered) */
  isFaded: boolean;
  /** Percentage value (value / maxValue * 100) */
  percentage: number;
}

const LegendContext = createContext<LegendContextValue | null>(null);
const LegendItemContext = createContext<LegendItemContextValue | null>(null);

export function LegendProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: LegendContextValue;
}) {
  return (
    <LegendContext.Provider value={value}>{children}</LegendContext.Provider>
  );
}

export function LegendItemProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: LegendItemContextValue;
}) {
  return (
    <LegendItemContext.Provider value={value}>
      {children}
    </LegendItemContext.Provider>
  );
}

export function useLegend(): LegendContextValue {
  const context = useContext(LegendContext);
  if (!context) {
    throw new Error("useLegend must be used within a <Legend> component.");
  }
  return context;
}

export function useLegendItem(): LegendItemContextValue {
  const context = useContext(LegendItemContext);
  if (!context) {
    throw new Error(
      "useLegendItem must be used within a <LegendItem> component."
    );
  }
  return context;
}

// ---- inlined from packages/ui/src/charts/legend/legend.tsx ----
export interface LegendProps {
  /** Legend items data */
  items: LegendItemData[];
  /** Controlled hover state */
  hoveredIndex?: number | null;
  /** Hover state change callback */
  onHoverChange?: (index: number | null) => void;
  /** Title shown above the legend */
  title?: string;
  /** Title class name */
  titleClassName?: string;
  /** Container class name */
  className?: string;
  /** Children - should contain a single LegendItem that will be mapped for each item */
  children: ReactElement;
}

export function Legend({
  items: itemsProp,
  hoveredIndex: controlledHoveredIndex,
  onHoverChange,
  title,
  titleClassName = "text-sm font-semibold",
  className = "",
  children,
}: LegendProps) {
  // Edited alongside the chart in the present dialog (no-op elsewhere); the
  // same array as the chart's `data` is edited as one entry.
  const { items } = useChartDataOverride("Legend", { items: itemsProp });
  const [internalHoveredIndex, setInternalHoveredIndex] = useState<
    number | null
  >(null);

  // Controlled or uncontrolled hover state
  const isControlled = controlledHoveredIndex !== undefined;
  const hoveredIndex = isControlled
    ? controlledHoveredIndex
    : internalHoveredIndex;
  const setHoveredIndex = (index: number | null) => {
    if (isControlled) {
      onHoverChange?.(index);
    } else {
      setInternalHoveredIndex(index);
    }
  };

  const contextValue = {
    items,
    hoveredIndex,
    setHoveredIndex,
  };

  return (
    <LegendProvider value={contextValue}>
      <div
        className={cn("legend-container flex flex-col gap-2", className)}
        data-chart-legend=""
      >
        {title && (
          <h3 className={cn("mb-1 text-legend-foreground", titleClassName)}>
            {title}
          </h3>
        )}
        {items.map((item, index) => {
          const isHovered = hoveredIndex === index;
          const isFaded = hoveredIndex !== null && hoveredIndex !== index;
          const percentage = item.maxValue
            ? (item.value / item.maxValue) * 100
            : 0;

          const itemContext = {
            item,
            index,
            isHovered,
            isFaded,
            percentage,
          };

          // Clone the child element for each item
          if (isValidElement(children)) {
            return (
              <LegendItemProvider key={item.label} value={itemContext}>
                {cloneElement(children)}
              </LegendItemProvider>
            );
          }

          return null;
        })}
      </div>
    </LegendProvider>
  );
}

Legend.displayName = "Legend";

// ---- inlined from packages/ui/src/charts/legend/legend-item.tsx ----
export interface LegendItemProps {
  /** Container class name */
  className?: string;
  /** Children components (LegendMarker, LegendLabel, LegendValue, LegendProgress) */
  children: ReactNode;
}

export function LegendItem({ className = "", children }: LegendItemProps) {
  const { setHoveredIndex } = useLegend();
  const { index, isHovered } = useLegendItem();

  return (
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: Legend item hover interaction
    // biome-ignore lint/a11y/noStaticElementInteractions: Legend item hover interaction
    <div
      className={cn(
        "cursor-pointer rounded-lg px-2 py-1.5 transition-all duration-150 ease-out",
        isHovered && "bg-legend-muted",
        className
      )}
      data-hovered={isHovered ? "" : undefined}
      onMouseEnter={() => setHoveredIndex(index)}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      {children}
    </div>
  );
}

LegendItem.displayName = "LegendItem";

// ---- inlined from packages/ui/src/charts/legend/legend-label.tsx ----
export interface LegendLabelProps {
  /** Label class name. Default: "text-sm font-medium" */
  className?: string;
}

export function LegendLabel({
  className = "text-sm font-medium",
}: LegendLabelProps) {
  const { item } = useLegendItem();

  return (
    <span className={cn("text-legend-foreground", className)}>
      {item.label}
    </span>
  );
}

LegendLabel.displayName = "LegendLabel";

// ---- inlined from packages/ui/src/charts/legend/legend-marker.tsx ----
export interface LegendMarkerProps {
  /** Marker size class. Default: "h-2.5 w-2.5" */
  className?: string;
}

export function LegendMarker({ className = "h-2.5 w-2.5" }: LegendMarkerProps) {
  const { item } = useLegendItem();

  // Note: backgroundColor must remain inline style as item.color is dynamic data
  return (
    <div
      className={cn("shrink-0 rounded-full", className)}
      style={{ backgroundColor: item.color }}
    />
  );
}

LegendMarker.displayName = "LegendMarker";

// ---- inlined from packages/ui/src/charts/radial-legend.tsx ----
function RadialLegendValue({
  formatValue,
}: {
  formatValue: (value: number) => string;
}) {
  const { series } = useRadialChart();
  const { item, index } = useLegendItem();
  const emphasize = series[index]?.emphasize;
  return (
    <span
      className="font-semibold text-foreground tabular-nums"
      style={emphasize ? { color: item.color } : undefined}
    >
      {formatValue(item.value)}
    </span>
  );
}

export interface RadialLegendProps {
  className?: string;
  /** Format the per-series totals. Default: en-US integer */
  formatValue?: (value: number) => string;
  /**
   * Show each series' total after its label. Turn off when totals are
   * meaningless (e.g. temperatures). Default: true
   */
  showValues?: boolean;
}

/**
 * Inline legend for {@link RadialChart}: dot, muted label and the series
 * total (tinted for `emphasize` series). Hovering an item sets
 * `hoveredSeries` so layers can dim the other series.
 */
export function RadialLegend({
  className,
  formatValue = intFmt,
  showValues = true,
}: RadialLegendProps) {
  const { series, totals, hoveredSeries, setHoveredSeries } = useRadialChart();
  const items = useMemo(
    () =>
      series.map((s, i) => ({
        label: s.label ?? s.dataKey,
        value: totals[s.dataKey] ?? 0,
        color: radialSeriesColor(s, i),
      })),
    [series, totals]
  );

  return (
    <ChartDataOverrideExempt>
      <Legend
        className={cn(
          "mt-2 flex-row flex-wrap items-center justify-center gap-x-3 gap-y-1",
          className
        )}
        hoveredIndex={hoveredSeries}
        items={items}
        onHoverChange={setHoveredSeries}
      >
        <LegendItem className="flex items-center gap-2">
          <LegendMarker className="size-2" />
          <LegendLabel className="text-muted-foreground text-sm" />
          {showValues ? <RadialLegendValue formatValue={formatValue} /> : null}
        </LegendItem>
      </Legend>
    </ChartDataOverrideExempt>
  );
}

RadialLegend.displayName = "RadialLegend";

// ---- inlined from packages/ui/src/charts/radial-scrubber.tsx ----
/**
 * Scrubber line style.
 * - `solid`: a plain line
 * - `dashed`: a dashed line (see `dashArray`)
 * - `gradient`: fades in along its length, transparent at the center circle
 *   and full strength at the outer end
 */
export type RadialScrubberVariant = "solid" | "dashed" | "gradient";

export interface RadialScrubberProps {
  /** Line style. Default: "solid" */
  variant?: RadialScrubberVariant;
  /** `dashed` variant: SVG stroke-dasharray. Default: "4 4" */
  dashArray?: string;
  /** End dot. Default: true for solid and dashed, false for gradient */
  showDot?: boolean;
  /** Line + dot color. Default: var(--foreground) */
  color?: string;
  /** Line opacity. Default: 0.7 */
  lineOpacity?: number;
  /** Line width. Default: 1.5 */
  strokeWidth?: number;
  /** End dot radius in px. Default: scales with the chart */
  dotRadius?: number;
  /**
   * Where the scrubber rests when nothing is hovered: at "now" (the trailing
   * edge of `nowIndex`) or hidden. Default: "now" when the chart tracks now
   * (clock charts), else "hidden"
   */
  rest?: "now" | "hidden";
  /**
   * Spring toward the hovered bin. Hover dots locked to the crosshair
   * (`RadialLine` / `RadialArea` default) follow it too.
   * Default: `{ stiffness: 420, damping: 42 }`
   */
  spring?: SpringOptions;
}

/**
 * Line from the center circle outward ending in a solid dot (solid / dashed
 * lines) or fading in toward the outer end (gradient). At rest it marks
 * "now" (the trailing edge of `nowIndex`) on clock charts and is hidden
 * otherwise; while hovering it springs to the hovered bin, taking the short
 * way round across the start angle on full circles. Its spring is the
 * chart's crosshair: `RadialLine` / `RadialArea` hover dots ride along it.
 */
export function RadialScrubber({
  variant = "solid",
  dashArray = "4 4",
  showDot: showDotProp,
  color = "var(--foreground)",
  lineOpacity = 0.7,
  strokeWidth = 1.5,
  dotRadius,
  rest: restProp,
  spring: springOptions = RADIAL_CROSSHAIR_SPRING,
}: RadialScrubberProps) {
  const {
    binCount,
    nowIndex,
    trackNow,
    hoveredIndex,
    binAngle,
    binStartAngle,
    isFullCircle,
    orientation,
    centerRadius,
    radius,
    layout,
    reducedMotion,
    registerCrosshair,
  } = useRadialChart();

  const gradientId = `radial-scrubber-${useId().replace(/:/g, "")}`;
  const rest = restProp ?? (trackNow ? "now" : "hidden");
  const hidden = hoveredIndex === null && rest === "hidden";
  const angle =
    hoveredIndex === null
      ? binStartAngle(nowIndex + 1)
      : binAngle(hoveredIndex);

  const spring = useRadialAngleSpring({
    angle,
    hidden,
    isFullCircle,
    snap: reducedMotion,
    spring: springOptions,
  });

  // Hover dots locked to the crosshair follow this spring.
  const drawn = binCount > 0 && orientation !== "angular";
  useLayoutEffect(
    () => (drawn ? registerCrosshair(spring) : undefined),
    [drawn, registerCrosshair, spring]
  );

  const inner = centerRadius + 2;
  const outer = radius * layout.scrubberOuter;
  const x1 = useTransform(spring, (a) => inner * Math.sin(a));
  const y1 = useTransform(spring, (a) => -inner * Math.cos(a));
  const x2 = useTransform(spring, (a) => outer * Math.sin(a));
  const y2 = useTransform(spring, (a) => -outer * Math.cos(a));

  if (binCount === 0 || orientation === "angular") {
    return null;
  }

  const gradient = variant === "gradient";
  const dashed = variant === "dashed";
  const showDot = showDotProp ?? !gradient;

  return (
    <g
      pointerEvents="none"
      style={{
        opacity: hidden ? 0 : 1,
        transition: "opacity 0.15s ease-out",
      }}
    >
      {gradient ? (
        <defs>
          {/* User space, following the line, so it rotates with the angle */}
          <m.linearGradient
            gradientUnits="userSpaceOnUse"
            id={gradientId}
            x1={x1}
            x2={x2}
            y1={y1}
            y2={y2}
          >
            <stop offset="0%" stopColor={color} stopOpacity={0} />
            <stop offset="100%" stopColor={color} stopOpacity={1} />
          </m.linearGradient>
        </defs>
      ) : null}
      <m.line
        stroke={gradient ? `url(#${gradientId})` : color}
        strokeDasharray={dashed ? dashArray : undefined}
        strokeLinecap={dashed ? "butt" : "round"}
        strokeOpacity={lineOpacity}
        strokeWidth={strokeWidth}
        x1={x1}
        x2={x2}
        y1={y1}
        y2={y2}
      />
      {showDot ? (
        <m.circle
          cx={x2}
          cy={y2}
          fill={color}
          r={dotRadius ?? Math.max(2.5, radius * 0.011)}
        />
      ) : null}
    </g>
  );
}

RadialScrubber.displayName = "RadialScrubber";

export default RadialChart
