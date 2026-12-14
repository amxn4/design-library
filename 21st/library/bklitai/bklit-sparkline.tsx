"use client"

import { AnimatePresence, LazyMotion, animate as animateValue, domAnimation, m, useReducedMotion, useSpring, type MotionValue, type Transition } from "motion/react"
import { Children, createContext, isValidElement, memo, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type Dispatch, type PointerEvent, type ReactElement, type ReactNode, type RefObject, type SetStateAction } from "react"
import { cn } from "@/lib/utils"
import { scaleLinear, type ScaleBand as D3ScaleBand, type ScaleLinear, type ScaleLinear as D3ScaleLinear, type ScaleTime as D3ScaleTime } from "d3-scale"
import { flushSync } from "react-dom"
import { area as d3Area, curveLinear, curveMonotoneX, curveNatural, curveStep, line as d3Line, type CurveFactory } from "d3-shape"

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

// ---- inlined from packages/ui/src/charts/chart-phase.ts ----
/** Consumer-facing fetch / display status on time-series charts. */
export type ChartStatus = "loading" | "ready";

/** Loading animation style: the default traveling pulse, or a diagonal
 * shimmer that sweeps across the skeleton. */
export type LoadingStyle = "pulse" | "sweep";

/**
 * Internal visual lifecycle phase. Forward and reverse transitions add
 * intermediate phases in later stack branches.
 */
export type ChartPhase =
  | "loading"
  | "exiting"
  | "gridTweenReady"
  | "revealing"
  | "ready"
  | "exitingReady"
  | "gridTweenLoading"
  | "revealingLoading";

export const DEFAULT_CHART_STATUS: ChartStatus = "ready";

/** Default Y-domain tween when transitioning loading ↔ ready (ms). */
export const DEFAULT_Y_DOMAIN_TWEEN_MS = 500;

/** Relative domain delta below which Y tween may be skipped (see plan). */
export const Y_DOMAIN_TWEEN_SKIP_THRESHOLD = 0.02;

/** Resting phase for a given status before transition orchestration runs. */
export function resolveRestingChartPhase(status: ChartStatus): ChartPhase {
  return status === "loading" ? "loading" : "ready";
}

export function isChartInteractionPhase(phase: ChartPhase): boolean {
  return phase === "ready";
}

export const DEFAULT_CHART_LIFECYCLE = {
  chartPhase: "ready",
  chartStatus: "ready",
  loadingLabel: undefined,
  yDomainTweenDuration: DEFAULT_Y_DOMAIN_TWEEN_MS,
  yDomainSkeletonByAxis: { left: [0, 100] as [number, number] },
  // No target: charts without a y-domain tween (bar, candlestick, scatter,
  // live line) have no settled domain distinct from the live scale, so
  // `useSettledYScale` must fall back to it. A placeholder here made `YAxis`
  // tick 0–100 on top of the real data scale.
  yDomainTargetByAxis: {} as Record<string, [number, number]>,
} as const satisfies {
  chartPhase: ChartPhase;
  chartStatus: ChartStatus;
  loadingLabel: undefined;
  yDomainTweenDuration: number;
  yDomainSkeletonByAxis: Record<string, [number, number]>;
  yDomainTargetByAxis: Record<string, [number, number]>;
};

// ---- inlined from packages/ui/src/charts/y-axis-scales.ts ----
/** Default axis id when `yAxisId` is omitted (Recharts-style `0` / primary left axis). */
export const DEFAULT_Y_AXIS_ID = "left";

export type YAxisOrientation = "left" | "right";

export function normalizeYAxisId(id?: string | number): string {
  if (id == null || id === "") {
    return DEFAULT_Y_AXIS_ID;
  }
  return String(id);
}

export function groupLinesByYAxisId(
  lines: LineConfig[]
): Map<string, LineConfig[]> {
  const groups = new Map<string, LineConfig[]>();
  for (const line of lines) {
    const axisId = normalizeYAxisId(line.yAxisId);
    const bucket = groups.get(axisId) ?? [];
    bucket.push(line);
    groups.set(axisId, bucket);
  }
  return groups;
}

type YScale = ScaleLinear<number, number>;

export function getPrimaryYScale(
  yScales: Record<string, YScale>,
  fallback: YScale
): YScale {
  const primary = yScales[DEFAULT_Y_AXIS_ID];
  if (primary) {
    return primary;
  }
  const first = Object.values(yScales)[0];
  return first ?? fallback;
}

export function buildYScalesForLines({
  lines,
  innerHeight,
  resolveDomain,
}: {
  lines: LineConfig[];
  /** Passed by callers; domain is resolved via `resolveDomain`. */
  data?: Record<string, unknown>[];
  innerHeight: number;
  resolveDomain: (dataKeys: string[]) => [number, number];
}): Record<string, YScale> {
  const groups = groupLinesByYAxisId(lines);
  const scales: Record<string, YScale> = {};

  for (const [axisId, axisLines] of groups) {
    const dataKeys = axisLines.map((line) => line.dataKey);
    const domain = resolveDomain(dataKeys);
    scales[axisId] = scaleLinear()
      .domain(domain)
      .nice()
      .range([innerHeight, 0]);
  }

  if (!scales[DEFAULT_Y_AXIS_ID]) {
    scales[DEFAULT_Y_AXIS_ID] = scaleLinear()
      .domain([0, 100])
      .nice()
      .range([innerHeight, 0]);
  }

  return scales;
}

/** Build y-scales from pre-computed (already nice'd) domain endpoints. */
export function buildYScalesFromDomains({
  lines,
  innerHeight,
  domainsByAxis,
}: {
  lines: LineConfig[];
  innerHeight: number;
  domainsByAxis: Record<string, [number, number]>;
}): Record<string, YScale> {
  const groups = groupLinesByYAxisId(lines);
  const scales: Record<string, YScale> = {};

  for (const [axisId] of groups) {
    const domain =
      domainsByAxis[axisId] ??
      domainsByAxis[DEFAULT_Y_AXIS_ID] ??
      ([0, 100] as [number, number]);
    scales[axisId] = scaleLinear().domain(domain).range([innerHeight, 0]);
  }

  if (!scales[DEFAULT_Y_AXIS_ID]) {
    scales[DEFAULT_Y_AXIS_ID] = scaleLinear()
      .domain(domainsByAxis[DEFAULT_Y_AXIS_ID] ?? [0, 100])
      .range([innerHeight, 0]);
  }

  return scales;
}

/** Single-axis charts (bar, scatter, candlestick, live line). */
export function wrapSingleYScale(yScale: YScale): Record<string, YScale> {
  return { [DEFAULT_Y_AXIS_ID]: yScale };
}

// ---- inlined from packages/ui/src/charts/reference-area-config.ts ----
export interface ReferenceAreaConfig {
  yAxisId: string;
  y1?: number;
  y2?: number;
  axisLabelColor?: string;
}

interface ReferenceAreaConfigProps {
  yAxisId?: string | number;
  y1?: number;
  y2?: number;
  axisLabelColor?: string;
}

function getChildComponentName(child: ReactElement) {
  const childType = child.type as { displayName?: string; name?: string };
  return typeof child.type === "function"
    ? childType.displayName || childType.name || ""
    : "";
}

function isReferenceAreaElement(child: ReactElement): boolean {
  return getChildComponentName(child) === "ReferenceArea";
}

/** Collect {@link ReferenceArea} props from chart children for axis label styling. */
export function extractReferenceAreaConfigs(
  children: ReactNode
): ReferenceAreaConfig[] {
  const configs: ReferenceAreaConfig[] = [];

  const visit = (node: ReactNode) => {
    Children.forEach(node, (child) => {
      if (!isValidElement(child)) {
        return;
      }

      if (isReferenceAreaElement(child)) {
        const props = child.props as ReferenceAreaConfigProps | undefined;
        if (props) {
          configs.push({
            yAxisId: normalizeYAxisId(props.yAxisId),
            y1: props.y1,
            y2: props.y2,
            axisLabelColor: props.axisLabelColor,
          });
        }
        return;
      }

      const childProps = child.props as { children?: ReactNode } | undefined;
      if (childProps?.children) {
        visit(childProps.children);
      }
    });
  };

  visit(children);
  return configs;
}

// ---- inlined from packages/ui/src/charts/local-point.ts ----
/**
 * Drop-in replacement for `@visx/event` `localPoint` (v4.0.0), reproducing its
 * semantics exactly:
 *
 * - `localPoint(event)` measures relative to `event.target` (NOT
 *   `currentTarget`). For an SVG child the point is mapped into the root
 *   `<svg>` user space via `ownerSVGElement.getScreenCTM().inverse()`; group
 *   transforms are ignored (callers subtract margins themselves).
 * - `localPoint(node, event)` measures relative to `node` the same way. Pass
 *   the `<svg>` itself for touches; `event` may be a `Touch` (anything with
 *   `clientX` / `clientY`).
 * - When there is no owner SVG with a CTM (outermost `<svg>` as target, HTML
 *   nodes), falls back to `getBoundingClientRect()` minus `clientLeft/Top`.
 * - Touch events read `changedTouches[0]` (0,0 when empty). Events without
 *   client coords (focus) use the centre of the target's bounding rect.
 *
 * Returns a plain `{ x, y }` (visx returned a `Point` instance; bklit only reads
 * `x` / `y`).
 */

export interface LocalPoint {
  x: number;
  y: number;
}

interface ClientPointLike {
  clientX: number;
  clientY: number;
}

interface TouchEventLike {
  changedTouches: ArrayLike<ClientPointLike>;
}

/** Native/React mouse, pointer, touch or focus event, or a `Touch`. */
export type LocalPointEvent =
  | Event
  | ClientPointLike
  | TouchEventLike
  | { nativeEvent: Event; target: EventTarget | null };

function isElement(value: unknown): value is Element {
  return typeof Element !== "undefined" && value instanceof Element;
}

function isEvent(
  value: unknown
): value is Event | { nativeEvent: Event; target: EventTarget | null } {
  if (typeof Event === "undefined" || !value) {
    return false;
  }
  return (
    value instanceof Event ||
    ("nativeEvent" in (value as object) &&
      (value as { nativeEvent: unknown }).nativeEvent instanceof Event)
  );
}

function clientCoords(event: LocalPointEvent): LocalPoint {
  if ("changedTouches" in event) {
    const touch = event.changedTouches[0];
    return touch ? { x: touch.clientX, y: touch.clientY } : { x: 0, y: 0 };
  }
  if ("clientX" in event) {
    return { x: event.clientX, y: event.clientY };
  }
  // Focus (and other coordinate-less) events: centre of the target.
  const target = (event as { target?: unknown }).target;
  if (
    target &&
    typeof target === "object" &&
    "getBoundingClientRect" in target
  ) {
    const rect = (target as Element).getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }
  return { x: 0, y: 0 };
}

function localPointFromNode(node: Element, event: LocalPointEvent): LocalPoint {
  const coords = clientCoords(event);

  // Top-most SVG (null for the outermost <svg> itself -> rect fallback).
  const svg: Element | null =
    (typeof SVGElement !== "undefined" && node instanceof SVGElement) ||
    "ownerSVGElement" in node
      ? (node as SVGElement).ownerSVGElement
      : node;
  const screenCTM =
    svg && "getScreenCTM" in svg
      ? (svg as SVGGraphicsElement).getScreenCTM()
      : null;

  if (svg && "createSVGPoint" in svg && screenCTM) {
    const point = (svg as SVGSVGElement).createSVGPoint();
    point.x = coords.x;
    point.y = coords.y;
    const local = point.matrixTransform(screenCTM.inverse());
    return { x: local.x, y: local.y };
  }

  const rect = node.getBoundingClientRect();
  return {
    x: coords.x - rect.left - node.clientLeft,
    y: coords.y - rect.top - node.clientTop,
  };
}

export function localPoint(event: LocalPointEvent): LocalPoint | null;
export function localPoint(
  node: Element | null | undefined,
  event: LocalPointEvent
): LocalPoint | null;
export function localPoint(
  nodeOrEvent: Element | LocalPointEvent | null | undefined,
  maybeEvent?: LocalPointEvent
): LocalPoint | null {
  if (isElement(nodeOrEvent) && maybeEvent) {
    return localPointFromNode(nodeOrEvent, maybeEvent);
  }
  if (isEvent(nodeOrEvent)) {
    const node = nodeOrEvent.target;
    if (isElement(node)) {
      return localPointFromNode(node, nodeOrEvent);
    }
  }
  return null;
}

// ---- inlined from packages/ui/src/charts/use-scheduled-tooltip.ts ----
export interface ScheduledTooltipControls<T> {
  tooltipData: T | null;
  setTooltipData: React.Dispatch<React.SetStateAction<T | null>>;
  scheduleTooltip: (tooltip: T, dedupeKey?: string) => void;
  clearTooltip: () => void;
  resetTooltipDedupe: () => void;
}

function defaultDedupeKey<T>(tooltip: T): string {
  if (
    typeof tooltip === "object" &&
    tooltip !== null &&
    "index" in tooltip &&
    typeof (tooltip as { index: unknown }).index === "number"
  ) {
    const { index, x, activeDataKey } = tooltip as {
      index: number;
      x?: number;
      activeDataKey?: string;
    };
    // Nearest-point hover: several series can share a row — key on the series too.
    const suffix = activeDataKey === undefined ? "" : `:${activeDataKey}`;
    if (typeof x === "number") {
      return `${index}:${Math.round(x)}${suffix}`;
    }
    return `${index}${suffix}`;
  }
  return JSON.stringify(tooltip);
}

/**
 * rAF-coalesced tooltip updates. Keeps the tooltip in React state, or in the
 * caller's store when `setExternal` is given (then `tooltipData` stays `null`
 * here — read it from the store).
 */
export function useScheduledTooltip<T>(
  setExternal?: React.Dispatch<React.SetStateAction<T | null>>
): ScheduledTooltipControls<T> {
  const [tooltipData, setLocalTooltipData] = useState<T | null>(null);
  const setTooltipData = setExternal ?? setLocalTooltipData;
  const lastKeyRef = useRef<string | null>(null);
  const pendingRef = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingKeyRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const commitTooltip = useCallback(
    (tooltip: T, dedupeKey: string) => {
      if (dedupeKey === lastKeyRef.current) {
        return;
      }
      lastKeyRef.current = dedupeKey;
      setTooltipData(tooltip);
    },
    [setTooltipData]
  );

  const scheduleTooltip = useCallback(
    (tooltip: T, dedupeKey?: string) => {
      const key = dedupeKey ?? defaultDedupeKey(tooltip);
      pendingRef.current = tooltip;
      pendingKeyRef.current = key;
      if (key === lastKeyRef.current) {
        return;
      }
      if (rafRef.current !== null) {
        return;
      }
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const next = pendingRef.current;
        const nextKey = pendingKeyRef.current;
        if (next && nextKey) {
          // Commit inside this frame: a plain setState from rAF is
          // default-priority and would render after the frame paints,
          // showing the tooltip one frame late.
          flushSync(() => commitTooltip(next, nextKey));
        }
      });
    },
    [commitTooltip]
  );

  const clearTooltip = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    pendingKeyRef.current = null;
    lastKeyRef.current = null;
    setTooltipData(null);
  }, [setTooltipData]);

  const resetTooltipDedupe = useCallback(() => {
    lastKeyRef.current = null;
  }, []);

  return {
    tooltipData,
    setTooltipData,
    scheduleTooltip,
    clearTooltip,
    resetTooltipDedupe,
  };
}

// ---- inlined from packages/ui/src/charts/use-chart-interaction.ts ----
type ScaleTime = D3ScaleTime<number, number>;
type ScaleLinear = D3ScaleLinear<number, number>;

export interface ChartSelection {
  startX: number;
  endX: number;
  startIndex: number;
  endIndex: number;
  active: boolean;
}

interface UseChartInteractionParams {
  xScale: ScaleTime;
  yScale: ScaleLinear;
  yScales: Record<string, ScaleLinear>;
  data: Record<string, unknown>[];
  lines: LineConfig[];
  /** `<Band>` configs — edge y-positions for tooltip dots. */
  bands?: BandConfig[];
  margin: Margin;
  xAccessor: (d: Record<string, unknown>) => Date;
  bisectDate: (
    data: Record<string, unknown>[],
    date: Date,
    lo: number
  ) => number;
  canInteract: boolean;
}

interface ChartInteractionResult {
  /**
   * Tooltip + selection state. Lives outside React state so a pointer move
   * re-renders only hover consumers (publish it with `ChartHoverStoreProvider`).
   */
  hoverStore: ChartHoverStore;
  interactionHandlers: {
    onMouseMove?: (event: React.MouseEvent<SVGGElement>) => void;
    onMouseLeave?: () => void;
    onMouseDown?: (event: React.MouseEvent<SVGGElement>) => void;
    onMouseUp?: () => void;
    onTouchStart?: (event: React.TouchEvent<SVGGElement>) => void;
    onTouchMove?: (event: React.TouchEvent<SVGGElement>) => void;
    onTouchEnd?: () => void;
  };
  interactionStyle: React.CSSProperties;
}

/** Pixel y per line dataKey, plus band edge keys (line keys win on collisions). */
function resolveYPositions(
  d: Record<string, unknown>,
  lines: LineConfig[],
  bands: BandConfig[] | undefined,
  yScales: Record<string, ScaleLinear>,
  yScale: ScaleLinear
): Record<string, number> {
  const yPositions: Record<string, number> = {};
  const place = (key: string, yAxisId: string | number | undefined) => {
    const value = d[key];
    if (typeof value === "number") {
      const axisScale = yScales[normalizeYAxisId(yAxisId)] ?? yScale;
      yPositions[key] = axisScale(value) ?? 0;
    }
  };
  for (const band of bands ?? []) {
    if (band.showInTooltip) {
      place(band.upperKey, band.yAxisId);
      place(band.lowerKey, band.yAxisId);
    }
  }
  // Lines last so they win when a band edge shares a line's key.
  for (const line of lines) {
    place(line.dataKey, line.yAxisId);
  }
  return yPositions;
}

export function useChartInteraction({
  xScale,
  yScale,
  yScales,
  data,
  lines,
  bands,
  margin,
  xAccessor,
  bisectDate,
  canInteract,
}: UseChartInteractionParams): ChartInteractionResult {
  const [hoverStore] = useState(createChartHoverStore);
  const { setSelection } = hoverStore;
  const { scheduleTooltip, clearTooltip, resetTooltipDedupe } =
    useScheduledTooltip<TooltipData>(hoverStore.setTooltipData);

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef<number>(0);
  const lastHoveredXRef = useRef<number | null>(null);

  const resolveTooltipFromX = useCallback(
    (pixelX: number): TooltipData | null => {
      const x0 = xScale.invert(pixelX);
      const index = bisectDate(data, x0, 1);
      const d0 = data[index - 1];
      const d1 = data[index];

      if (!d0) {
        return null;
      }

      let d = d0;
      let finalIndex = index - 1;
      if (d1) {
        const d0Time = xAccessor(d0).getTime();
        const d1Time = xAccessor(d1).getTime();
        if (x0.getTime() - d0Time > d1Time - x0.getTime()) {
          d = d1;
          finalIndex = index;
        }
      }

      return {
        point: d,
        index: finalIndex,
        x: xScale(xAccessor(d)) ?? 0,
        yPositions: resolveYPositions(d, lines, bands, yScales, yScale),
      };
    },
    [xScale, yScale, yScales, data, lines, bands, xAccessor, bisectDate]
  );

  const resolveIndexFromX = useCallback(
    (pixelX: number): number => {
      const x0 = xScale.invert(pixelX);
      const index = bisectDate(data, x0, 1);
      const d0 = data[index - 1];
      const d1 = data[index];
      if (!d0) {
        return 0;
      }
      if (d1) {
        const d0Time = xAccessor(d0).getTime();
        const d1Time = xAccessor(d1).getTime();
        if (x0.getTime() - d0Time > d1Time - x0.getTime()) {
          return index;
        }
      }
      return index - 1;
    },
    [xScale, data, xAccessor, bisectDate]
  );

  const getChartX = useCallback(
    (
      event: React.MouseEvent<SVGGElement> | React.TouchEvent<SVGGElement>,
      touchIndex = 0
    ): number | null => {
      let point: { x: number; y: number } | null = null;

      if ("touches" in event) {
        const touch = event.touches[touchIndex];
        if (!touch) {
          return null;
        }
        const svg = event.currentTarget.ownerSVGElement;
        if (!svg) {
          return null;
        }
        point = localPoint(svg, touch);
      } else {
        point = localPoint(event);
      }

      if (!point) {
        return null;
      }
      return point.x - margin.left;
    },
    [margin.left]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<SVGGElement>) => {
      const chartX = getChartX(event);
      if (chartX === null) {
        return;
      }

      if (isDraggingRef.current) {
        const startX = Math.min(dragStartXRef.current, chartX);
        const endX = Math.max(dragStartXRef.current, chartX);
        setSelection({
          startX,
          endX,
          startIndex: resolveIndexFromX(startX),
          endIndex: resolveIndexFromX(endX),
          active: true,
        });
        return;
      }

      lastHoveredXRef.current = chartX;
      const tooltip = resolveTooltipFromX(chartX);
      if (tooltip) {
        scheduleTooltip(tooltip);
      }
    },
    [
      getChartX,
      resolveTooltipFromX,
      resolveIndexFromX,
      scheduleTooltip,
      setSelection,
    ]
  );

  const handleMouseLeave = useCallback(() => {
    lastHoveredXRef.current = null;
    clearTooltip();
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
    }
    setSelection(null);
  }, [clearTooltip, setSelection]);

  const handleMouseDown = useCallback(
    (event: React.MouseEvent<SVGGElement>) => {
      const chartX = getChartX(event);
      if (chartX === null) {
        return;
      }
      // Stop the drag from starting a native text selection across the page
      // (tooltip, labels, nearby copy).
      event.preventDefault();
      isDraggingRef.current = true;
      dragStartXRef.current = chartX;
      clearTooltip();
      setSelection(null);
    },
    [getChartX, clearTooltip, setSelection]
  );

  const handleMouseUp = useCallback(() => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
    }
    setSelection(null);
  }, [setSelection]);

  const handleTouchStart = useCallback(
    (event: React.TouchEvent<SVGGElement>) => {
      if (event.touches.length === 1) {
        event.preventDefault();
        const chartX = getChartX(event, 0);
        if (chartX === null) {
          return;
        }
        lastHoveredXRef.current = chartX;
        const tooltip = resolveTooltipFromX(chartX);
        if (tooltip) {
          scheduleTooltip(tooltip);
        }
      } else if (event.touches.length === 2) {
        event.preventDefault();
        resetTooltipDedupe();
        clearTooltip();
        const x0 = getChartX(event, 0);
        const x1 = getChartX(event, 1);
        if (x0 === null || x1 === null) {
          return;
        }
        const startX = Math.min(x0, x1);
        const endX = Math.max(x0, x1);
        setSelection({
          startX,
          endX,
          startIndex: resolveIndexFromX(startX),
          endIndex: resolveIndexFromX(endX),
          active: true,
        });
      }
    },
    [
      getChartX,
      resolveTooltipFromX,
      resolveIndexFromX,
      scheduleTooltip,
      resetTooltipDedupe,
      clearTooltip,
      setSelection,
    ]
  );

  const handleTouchMove = useCallback(
    (event: React.TouchEvent<SVGGElement>) => {
      if (event.touches.length === 1) {
        event.preventDefault();
        const chartX = getChartX(event, 0);
        if (chartX === null) {
          return;
        }
        lastHoveredXRef.current = chartX;
        const tooltip = resolveTooltipFromX(chartX);
        if (tooltip) {
          scheduleTooltip(tooltip);
        }
      } else if (event.touches.length === 2) {
        event.preventDefault();
        const x0 = getChartX(event, 0);
        const x1 = getChartX(event, 1);
        if (x0 === null || x1 === null) {
          return;
        }
        const startX = Math.min(x0, x1);
        const endX = Math.max(x0, x1);
        setSelection({
          startX,
          endX,
          startIndex: resolveIndexFromX(startX),
          endIndex: resolveIndexFromX(endX),
          active: true,
        });
      }
    },
    [
      getChartX,
      resolveTooltipFromX,
      resolveIndexFromX,
      scheduleTooltip,
      setSelection,
    ]
  );

  const handleTouchEnd = useCallback(() => {
    clearTooltip();
    setSelection(null);
  }, [clearTooltip, setSelection]);

  // Re-anchor tooltip/crosshair when x-scale or visible data changes (e.g. brush zoom commit).
  useEffect(() => {
    if (!canInteract || lastHoveredXRef.current === null) {
      return;
    }
    const tooltip = resolveTooltipFromX(lastHoveredXRef.current);
    if (tooltip) {
      scheduleTooltip(tooltip, `${tooltip.index}:${Math.round(tooltip.x)}`);
      return;
    }
    clearTooltip();
  }, [canInteract, clearTooltip, resolveTooltipFromX, scheduleTooltip]);

  const interactionHandlers = canInteract
    ? {
        onMouseMove: handleMouseMove,
        onMouseLeave: handleMouseLeave,
        onMouseDown: handleMouseDown,
        onMouseUp: handleMouseUp,
        onTouchStart: handleTouchStart,
        onTouchMove: handleTouchMove,
        onTouchEnd: handleTouchEnd,
      }
    : {};

  const interactionStyle: React.CSSProperties = {
    cursor: canInteract ? "crosshair" : "default",
    touchAction: "none",
  };

  return {
    hoverStore,
    interactionHandlers,
    interactionStyle,
  };
}

// ---- inlined from packages/ui/src/charts/y-domain-utils.ts ----
export type YDomain = [number, number];

/**
 * Per-axis y-domain override: a fixed `[min, max]`, or a function that
 * receives the auto domain (before `nice()`) and returns the one to use —
 * e.g. `([, max]) => [0, max * 3]` to push volume bars into the bottom third.
 */
export type YDomainOverride = YDomain | ((auto: YDomain) => YDomain);

export function applyYDomainOverride(
  auto: YDomain,
  override: YDomainOverride | undefined
): YDomain {
  if (!override) {
    return auto;
  }
  return typeof override === "function" ? override(auto) : override;
}

export interface NumericExtents {
  minValue: number;
  maxValue: number;
}

/** Min / max over every numeric `dataKeys` value. `{ 0, 100 }` when none are numeric. */
export function collectNumericExtents(
  data: Record<string, unknown>[],
  dataKeys: string[]
): NumericExtents {
  let minValue = Number.POSITIVE_INFINITY;
  let maxValue = Number.NEGATIVE_INFINITY;

  for (const d of data) {
    for (const key of dataKeys) {
      const value = d[key];
      if (typeof value === "number") {
        if (value < minValue) {
          minValue = value;
        }
        if (value > maxValue) {
          maxValue = value;
        }
      }
    }
  }

  if (minValue === Number.POSITIVE_INFINITY) {
    return { minValue: 0, maxValue: 100 };
  }

  return { minValue, maxValue };
}

/**
 * Line / area y-domain: zero-anchored while every value is >= 0, padded
 * min..max once any value is negative.
 */
export function resolveTimeSeriesYDomain(
  data: Record<string, unknown>[],
  dataKeys: string[],
  yScaleDomainMax: number | undefined
): YDomain {
  if (yScaleDomainMax != null && yScaleDomainMax > 0) {
    return [0, yScaleDomainMax * 1.1];
  }

  const { minValue, maxValue } = collectNumericExtents(data, dataKeys);

  if (minValue >= 0) {
    const top = maxValue <= 0 ? 100 : maxValue * 1.1;
    return [0, top];
  }

  const padding = (maxValue - minValue) * 0.05 || 1;
  return [minValue - padding, maxValue + padding];
}

/**
 * Floating y-domain (no zero anchor): padded min..max. For price-like series
 * such as candlesticks, where a zero baseline would flatten every candle.
 */
export function resolveFloatingYDomain(
  data: Record<string, unknown>[],
  dataKeys: string[]
): YDomain {
  const { minValue, maxValue } = collectNumericExtents(data, dataKeys);
  const padding = (maxValue - minValue) * 0.05 || 1;
  return [minValue - padding, maxValue + padding];
}

/**
 * Value extents for bar series. Stacked bars use the running totals (always
 * including the zero baseline) so the domain reaches every segment end;
 * grouped bars use the individual values.
 */
export function collectBarValueExtents(
  data: Record<string, unknown>[],
  dataKeys: string[],
  stacked: boolean
): NumericExtents {
  if (!stacked) {
    return collectNumericExtents(data, dataKeys);
  }
  let minValue = 0;
  let maxValue = 0;
  for (const d of data) {
    let sum = 0;
    for (const key of dataKeys) {
      const value = d[key];
      if (typeof value === "number") {
        sum += value;
        minValue = Math.min(minValue, sum);
        maxValue = Math.max(maxValue, sum);
      }
    }
  }
  return { minValue, maxValue };
}

/**
 * Bar value-axis domain. Bars grow from zero, so the domain always includes
 * 0: `[0, max * 1.1]` while every value is >= 0 (falls back to `[0, 110]`
 * when there is no positive value), and a padded min..max stretched to
 * include zero once any value is negative.
 */
export function resolveBarValueDomain({
  minValue,
  maxValue,
}: NumericExtents): YDomain {
  if (minValue >= 0) {
    return [0, (maxValue > 0 ? maxValue : 100) * 1.1];
  }

  const padding = (maxValue - minValue) * 0.05 || 1;
  return [Math.min(0, minValue - padding), Math.max(0, maxValue + padding)];
}

/** Apply d3 `nice()` to raw domain endpoints for stable grid ticks. */
export function niceYDomain(domain: YDomain): YDomain {
  const scale = scaleLinear().domain(domain).nice().range([0, 1]);
  const niceDomain = scale.domain();
  return [niceDomain[0] ?? domain[0], niceDomain[1] ?? domain[1]];
}

/**
 * Skip Y tween when both endpoints move less than the threshold relative to span.
 * When in doubt callers should tween — beauty wins over micro-optimization.
 */
export function shouldTweenYDomain(from: YDomain, to: YDomain): boolean {
  const span = Math.max(
    Math.abs(to[1] - to[0]),
    Math.abs(from[1] - from[0]),
    1
  );
  const deltaMin = Math.abs(to[0] - from[0]) / span;
  const deltaMax = Math.abs(to[1] - from[1]) / span;
  return (
    deltaMin >= Y_DOMAIN_TWEEN_SKIP_THRESHOLD ||
    deltaMax >= Y_DOMAIN_TWEEN_SKIP_THRESHOLD
  );
}

/** Phases where the chart shows loading chrome (shimmer, pulse, label). */
export function isLoadingChromePhase(phase: ChartPhase): boolean {
  return phase === "loading" || phase === "revealingLoading";
}

/** Phases where grid lines use loading stroke styling (muted / dashed chrome). */
export function isLoadingGridChromePhase(phase: ChartPhase): boolean {
  return (
    phase === "loading" || phase === "exiting" || phase === "gridTweenLoading"
  );
}

/** Phases where Y-domain tween runs after the series has exited. */
export function isYDomainTweenPhase(phase: ChartPhase): boolean {
  return phase === "gridTweenLoading" || phase === "gridTweenReady";
}

/** Phases where {@link ReferenceArea} bands are shown (fade in/out on transitions). */
export function isReferenceAreaVisiblePhase(phase: ChartPhase): boolean {
  return (
    phase === "ready" || phase === "revealing" || phase === "gridTweenReady"
  );
}

export function resolveAnimatedYDestinationDomains(
  chartPhase: ChartPhase,
  skeletonByAxis: Record<string, YDomain>,
  targetByAxis: Record<string, YDomain>
): Record<string, YDomain> {
  switch (chartPhase) {
    case "loading":
    case "exiting":
    case "gridTweenLoading":
      return skeletonByAxis;
    case "exitingReady":
    case "gridTweenReady":
    case "revealing":
    case "ready":
      return targetByAxis;
    default:
      return targetByAxis;
  }
}

export function computeYDomainsByAxis({
  lines,
  resolveDomain,
  extraKeysByAxis,
}: {
  lines: LineConfig[];
  /** Raw domain for one axis; `axisId` is normalised (`"left"` by default). */
  resolveDomain: (dataKeys: string[], axisId: string) => YDomain;
  /**
   * Additional value keys per axis that extend the domain without being
   * series (e.g. `<Band>` upper/lower keys). Axes with only extra keys still
   * get a domain.
   */
  extraKeysByAxis?: Record<string, string[]>;
}): Record<string, YDomain> {
  const keysByAxis = new Map<string, string[]>();
  for (const [axisId, axisLines] of groupLinesByYAxisId(lines)) {
    keysByAxis.set(
      normalizeYAxisId(axisId),
      axisLines.map((line) => line.dataKey)
    );
  }
  for (const [axisId, extraKeys] of Object.entries(extraKeysByAxis ?? {})) {
    const id = normalizeYAxisId(axisId);
    const keys = keysByAxis.get(id) ?? [];
    keysByAxis.set(id, [
      ...keys,
      ...extraKeys.filter((key) => !keys.includes(key)),
    ]);
  }

  const domains: Record<string, YDomain> = {};
  for (const [axisId, dataKeys] of keysByAxis) {
    domains[axisId] = niceYDomain(resolveDomain(dataKeys, axisId));
  }

  if (!domains.left) {
    domains.left = niceYDomain([0, 100]);
  }

  return domains;
}

/** Merge domain maps, normalizing axis ids to strings. */
export function mergeYDomainRecords(
  ...records: Record<string, YDomain>[]
): Record<string, YDomain> {
  const merged: Record<string, YDomain> = {};
  for (const record of records) {
    for (const [axisId, domain] of Object.entries(record)) {
      merged[normalizeYAxisId(axisId)] = domain;
    }
  }
  return merged;
}

export function domainsEqual(
  left: Record<string, YDomain>,
  right: Record<string, YDomain>
): boolean {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) {
    return false;
  }

  for (const axisId of leftKeys) {
    const from = left[axisId];
    const to = right[axisId];
    if (!(from && to) || from[0] !== to[0] || from[1] !== to[1]) {
      return false;
    }
  }

  return true;
}

// ---- inlined from packages/ui/src/charts/chart-context.tsx ----
type ScaleLinearChartContext<Output, _Input = number> = D3ScaleLinear<Output, Output>;
type ScaleTimeChartContext<Output, _Input = Date | number> = D3ScaleTime<Output, Output>;
type ScaleBand<Domain extends { toString(): string }> = D3ScaleBand<Domain>;

// CSS variable references for theming
export const chartCssVars = {
  background: "var(--chart-background)",
  foreground: "var(--chart-foreground)",
  foregroundMuted: "var(--chart-foreground-muted)",
  label: "var(--chart-label)",
  linePrimary: "var(--chart-line-primary)",
  lineSecondary: "var(--chart-line-secondary)",
  crosshair: "var(--chart-crosshair)",
  grid: "var(--chart-grid)",
  indicatorColor: "var(--chart-indicator-color)",
  indicatorSecondaryColor: "var(--chart-indicator-secondary-color)",
  markerBackground: "var(--chart-marker-background)",
  markerBorder: "var(--chart-marker-border)",
  markerForeground: "var(--chart-marker-foreground)",
  badgeBackground: "var(--chart-marker-badge-background)",
  badgeForeground: "var(--chart-marker-badge-foreground)",
  segmentBackground: "var(--chart-segment-background)",
  segmentLine: "var(--chart-segment-line)",
  brushBorder: "var(--chart-brush-border)",
  tooltipBackground: "var(--chart-tooltip-background)",
};

/** Default scatter series colors from the chart palette (`--chart-1` … `--chart-5`). */
export const defaultScatterColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

/**
 * Above this many x labels, `ChartTooltip` switches to discrete interaction:
 * the crosshair, tooltip box and dots snap between points instead of
 * springing (springs would lag behind a dense series). The hover highlight
 * band follows the same rule.
 */
export const DISCRETE_INTERACTION_LABEL_THRESHOLD = 60;

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface TooltipData {
  /** The data point being hovered */
  point: Record<string, unknown>;
  /** Index in the data array */
  index: number;
  /** X position in pixels (relative to chart area) */
  x: number;
  /** Y positions for each line, keyed by dataKey */
  yPositions: Record<string, number>;
  /** X positions for each series (for grouped bars), keyed by dataKey */
  xPositions?: Record<string, number>;
  /**
   * Series whose point is hovered when hover snaps to the nearest point
   * (`ScatterChart` with `jitter`). The tooltip dot and panel follow this
   * point.
   */
  activeDataKey?: string;
}

export interface LineConfig {
  dataKey: string;
  stroke: string;
  strokeWidth: number;
  /** Scale group id (Recharts `yAxisId`). Default: `"left"`. */
  yAxisId?: string | number;
}

/** Y-domain and tooltip inputs collected from a `<Band>` child. */
export interface BandConfig {
  yAxisId: string;
  upperKey: string;
  lowerKey: string;
  /** Tooltip swatch / edge-dot colour (the band's `fill`). */
  color: string;
  /** Tooltip row label. */
  label: string;
  /** Whether the band adds a range row and edge dots to `ChartTooltip`. */
  showInTooltip: boolean;
}

/**
 * Hover/selection state — every field here changes on mouse movement.
 * Lives in its own context so cold consumers (Grid, YAxis, PatternArea, …)
 * can subscribe to the stable slice and skip re-rendering on every hover.
 */
export interface ChartHoverContextValue {
  // Tooltip state
  tooltipData: TooltipData | null;
  setTooltipData: Dispatch<SetStateAction<TooltipData | null>>;

  // Selection state (optional - only present when useChartInteraction is used)
  /** Current drag/pinch selection range */
  selection?: ChartSelection | null;
  /** Clear the current selection */
  clearSelection?: () => void;

  // Bar chart hover (optional - only present in BarChart)
  /** Index of currently hovered bar */
  hoveredBarIndex?: number | null;
  /** Setter for hovered bar index */
  setHoveredBarIndex?: (index: number | null) => void;

  // Candlestick hover (optional - only present in CandlestickChart)
  /** Index of currently hovered candle */
  hoveredCandleIndex?: number | null;
  /** Setter for hovered candle index */
  setHoveredCandleIndex?: (index: number | null) => void;
}

export interface ChartContextValue extends ChartHoverContextValue {
  // Data
  data: Record<string, unknown>[];
  /** Decimated subset for SVG path rendering; equals `data` when no decimation is needed. */
  renderData: Record<string, unknown>[];

  // Scales
  xScale: ScaleTimeChartContext<number, number>;
  /** Primary (left) y-scale — alias for `yScales[DEFAULT_Y_AXIS_ID]`. */
  yScale: ScaleLinearChartContext<number, number>;
  /** Per-axis y-scales keyed by `yAxisId`. */
  yScales: Record<string, ScaleLinearChartContext<number, number>>;

  // Dimensions
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  margin: Margin;

  // Column width for spacing calculations
  columnWidth: number;

  // Container ref for portals
  containerRef: RefObject<HTMLDivElement | null>;

  // Line configurations (extracted from children)
  lines: LineConfig[];

  /** `<Band>` configs (time-series charts) — tooltip range rows and edge dots. */
  bands?: BandConfig[];

  /** {@link ReferenceArea} bands — drives y-axis label colors in range. */
  referenceAreas: ReferenceAreaConfig[];

  // Loading / lifecycle (LineChart status transitions)
  chartPhase: ChartPhase;
  chartStatus: ChartStatus;
  /** Centered label while `chartPhase` shows loading chrome. */
  loadingLabel?: string;
  /** Y-domain tween duration when transitioning loading ↔ ready (ms). */
  yDomainTweenDuration: number;
  /** Nice’d y-domains per axis from skeleton data (placeholder). */
  yDomainSkeletonByAxis: Record<string, YDomain>;
  /** Nice’d y-domains per axis from the current target data. */
  yDomainTargetByAxis: Record<string, YDomain>;

  // Animation state
  isLoaded: boolean;
  animationDuration: number;
  /** CSS easing for clip-reveal / line draw (cartesian charts). */
  animationEasing?: string;
  /** Motion enter transition (spring or tween) — drives clip reveal when spring. */
  enterTransition?: Transition;
  /** Increments when enter animation should replay. */
  revealEpoch?: number;
  /** Fired when a one-shot loading pulse (exit / enter) completes. */
  notifyLoadingPulseComplete?: () => void;

  // X accessor - how to get the x value from data points
  xAccessor: (d: Record<string, unknown>) => Date;

  // Pre-computed date labels for ticker animation
  dateLabels: string[];

  /** Active brush zoom range — when set, axis ticks align to visible data rows. */
  xDomain?: [Date, Date];
  /** Full dataset length when brush zoom is enabled (for zoom vs full-range detection). */
  xDomainSlotCount?: number;

  // Bar chart specific (optional - only present in BarChart)
  /** Band scale for categorical x-axis (bar charts) */
  barScale?: ScaleBand<string>;
  /** Width of each bar band */
  bandWidth?: number;
  /** X accessor for bar charts (returns string instead of Date) */
  barXAccessor?: (d: Record<string, unknown>) => string;
  /** Bar chart orientation */
  orientation?: "vertical" | "horizontal";
  /** Whether bars are stacked */
  stacked?: boolean;
  /** Stack offsets: Map of data index -> Map of dataKey -> cumulative offset */
  stackOffsets?: Map<number, Map<string, number>>;
  /** Squares variant — snap tooltip to top square and size ring dots. */
  squareSnap?: { squareGap: number; groupGap?: number; fit?: boolean };

  // ComposedChart + SeriesBar (optional)
  /** `SeriesBar` dataKeys in tree order, for grouped columns at each x */
  composedBarDataKeys?: string[];
  /** Target bar width in px (Recharts `barSize` style). */
  composedBarSize?: number;
  /** Max bar width in px (Recharts `maxBarSize`). */
  composedMaxBarSize?: number;
  /** Gap between grouped `SeriesBar` columns in px. */
  composedBarGap?: number;
  /** When true, `SeriesBar` segments stack in child order at each x. */
  composedStacked?: boolean;
  /** Per-row cumulative offsets for stacked `SeriesBar` (data index → dataKey → offset). */
  composedStackOffsets?: Map<number, Map<string, number>>;
  /** Vertical gap in px between stacked `SeriesBar` segments. Default: 0 */
  composedStackGap?: number;

  /**
   * Hover resolves to the nearest point in 2D rather than the nearest x column
   * (e.g. `ScatterChart` with `jitter`). `ChartTooltip` hides its crosshair
   * line by default when set, since the line would not mark a single x value.
   */
  nearestPointHover?: boolean;
}

/**
 * Stable slice of the chart context — everything that doesn't change on hover
 * (data, scales, dimensions, animation state, layout config). Consumers that
 * subscribe via `useChartStable()` skip re-renders on every mouse move.
 */
export type ChartStableContextValue = Omit<
  ChartContextValue,
  keyof ChartHoverContextValue
>;

/** `useLayoutEffect` in the browser, `useEffect` on the server (no SSR warning). */
const useIsomorphicLayoutEffectCtx =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const ChartStableContext = createContext<ChartStableContextValue | null>(null);
const ChartHoverContext = createContext<ChartHoverContextValue | null>(null);

/**
 * Subscribable hover/selection state. Time-series charts keep hover in one of
 * these instead of React state, so a pointer move re-renders only the
 * components that read hover — not the chart shell and its layers.
 */
export interface ChartHoverStore {
  getSnapshot: () => ChartHoverContextValue;
  subscribe: (listener: () => void) => () => void;
}

/** A {@link ChartHoverStore} the owning chart writes to. */
export interface WritableChartHoverStore extends ChartHoverStore {
  setTooltipData: Dispatch<SetStateAction<TooltipData | null>>;
  setSelection: (selection: ChartSelection | null) => void;
}

const ChartHoverStoreContext = createContext<ChartHoverStore | null>(null);

export function createChartHoverStore(): WritableChartHoverStore {
  const listeners = new Set<() => void>();
  let tooltipData: TooltipData | null = null;
  let selection: ChartSelection | null = null;
  const emit = () => {
    snapshot = { ...snapshot, tooltipData, selection };
    for (const listener of listeners) {
      listener();
    }
  };
  const setTooltipData: Dispatch<SetStateAction<TooltipData | null>> = (
    action
  ) => {
    const next = typeof action === "function" ? action(tooltipData) : action;
    if (next === tooltipData) {
      return;
    }
    tooltipData = next;
    emit();
  };
  const setSelection = (next: ChartSelection | null) => {
    if (next === selection) {
      return;
    }
    selection = next;
    emit();
  };
  let snapshot: ChartHoverContextValue = {
    tooltipData,
    setTooltipData,
    selection,
    clearSelection: () => setSelection(null),
  };
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setTooltipData,
    setSelection,
  };
}

const noop = () => undefined;

/** Read-only store over a plain hover value (re-created when it changes). */
function staticChartHoverStore(value: ChartHoverContextValue): ChartHoverStore {
  return {
    getSnapshot: () => value,
    subscribe: () => noop,
  };
}

/**
 * Publishes a hover store to `useChartHover()` (whole slice, re-renders on
 * every change) and `useChartHoverSelector()` (re-renders only when the
 * selected value changes). Only this provider re-renders on a hover change;
 * `children` keeps its identity, so the subtree is skipped apart from hover
 * consumers.
 */
export function ChartHoverStoreProvider({
  children,
  store,
}: {
  children: ReactNode;
  store: ChartHoverStore;
}) {
  const hover = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  );
  return (
    <ChartHoverStoreContext.Provider value={store}>
      <ChartHoverContext.Provider value={hover}>
        {children}
      </ChartHoverContext.Provider>
    </ChartHoverStoreContext.Provider>
  );
}

/**
 * Splits the merged `value` into a stable slice and a volatile hover slice,
 * publishing each to its own context. Each slice is memoized on its own
 * field identities, so changing `tooltipData` does not bust the stable
 * slice — consumers of `useChartStable()` skip re-renders on hover.
 */
export function ChartProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: ChartContextValue;
}) {
  const stable = useMemo<ChartStableContextValue>(
    () => ({
      data: value.data,
      renderData: value.renderData,
      xScale: value.xScale,
      yScale: value.yScale,
      yScales: value.yScales,
      width: value.width,
      height: value.height,
      innerWidth: value.innerWidth,
      innerHeight: value.innerHeight,
      margin: value.margin,
      columnWidth: value.columnWidth,
      containerRef: value.containerRef,
      lines: value.lines,
      bands: value.bands,
      referenceAreas: value.referenceAreas,
      chartPhase: value.chartPhase,
      chartStatus: value.chartStatus,
      loadingLabel: value.loadingLabel,
      yDomainTweenDuration: value.yDomainTweenDuration,
      yDomainSkeletonByAxis: value.yDomainSkeletonByAxis,
      yDomainTargetByAxis: value.yDomainTargetByAxis,
      isLoaded: value.isLoaded,
      animationDuration: value.animationDuration,
      animationEasing: value.animationEasing,
      enterTransition: value.enterTransition,
      revealEpoch: value.revealEpoch,
      notifyLoadingPulseComplete: value.notifyLoadingPulseComplete,
      xAccessor: value.xAccessor,
      dateLabels: value.dateLabels,
      xDomain: value.xDomain,
      xDomainSlotCount: value.xDomainSlotCount,
      barScale: value.barScale,
      bandWidth: value.bandWidth,
      barXAccessor: value.barXAccessor,
      orientation: value.orientation,
      stacked: value.stacked,
      stackOffsets: value.stackOffsets,
      composedBarDataKeys: value.composedBarDataKeys,
      composedBarSize: value.composedBarSize,
      composedMaxBarSize: value.composedMaxBarSize,
      composedBarGap: value.composedBarGap,
      composedStacked: value.composedStacked,
      composedStackOffsets: value.composedStackOffsets,
      composedStackGap: value.composedStackGap,
      nearestPointHover: value.nearestPointHover,
    }),
    [
      value.data,
      value.renderData,
      value.xScale,
      value.yScale,
      value.yScales,
      value.width,
      value.height,
      value.innerWidth,
      value.innerHeight,
      value.margin,
      value.columnWidth,
      value.containerRef,
      value.lines,
      value.bands,
      value.referenceAreas,
      value.chartPhase,
      value.chartStatus,
      value.loadingLabel,
      value.yDomainTweenDuration,
      value.yDomainSkeletonByAxis,
      value.yDomainTargetByAxis,
      value.isLoaded,
      value.animationDuration,
      value.animationEasing,
      value.enterTransition,
      value.revealEpoch,
      value.notifyLoadingPulseComplete,
      value.xAccessor,
      value.dateLabels,
      value.xDomain,
      value.xDomainSlotCount,
      value.barScale,
      value.bandWidth,
      value.barXAccessor,
      value.orientation,
      value.stacked,
      value.stackOffsets,
      value.composedBarDataKeys,
      value.composedBarSize,
      value.composedMaxBarSize,
      value.composedBarGap,
      value.composedStacked,
      value.composedStackOffsets,
      value.composedStackGap,
      value.nearestPointHover,
    ]
  );

  const hover = useMemo<ChartHoverContextValue>(
    () => ({
      tooltipData: value.tooltipData,
      setTooltipData: value.setTooltipData,
      selection: value.selection,
      clearSelection: value.clearSelection,
      hoveredBarIndex: value.hoveredBarIndex,
      setHoveredBarIndex: value.setHoveredBarIndex,
      hoveredCandleIndex: value.hoveredCandleIndex,
      setHoveredCandleIndex: value.setHoveredCandleIndex,
    }),
    [
      value.tooltipData,
      value.setTooltipData,
      value.selection,
      value.clearSelection,
      value.hoveredBarIndex,
      value.setHoveredBarIndex,
      value.hoveredCandleIndex,
      value.setHoveredCandleIndex,
    ]
  );

  const hoverStore = useMemo(() => staticChartHoverStore(hover), [hover]);

  return (
    <ChartStableContext.Provider value={stable}>
      <ChartHoverStoreContext.Provider value={hoverStore}>
        <ChartHoverContext.Provider value={hover}>
          {children}
        </ChartHoverContext.Provider>
      </ChartHoverStoreContext.Provider>
    </ChartStableContext.Provider>
  );
}

/** Stable-slice context, for chart shells that build the slice themselves. */
export const ChartStableContextProvider = ChartStableContext.Provider;

/**
 * Stable slice — data, scales, dimensions, animation state, layout config.
 * Subscribers skip re-renders on hover (the hover slice lives in a separate
 * context). Prefer this in cold consumers like axes, grid, pattern fills.
 */
export function useChartStable(): ChartStableContextValue {
  const context = useContext(ChartStableContext);
  if (!context) {
    throw new Error(
      "useChartStable must be used within a ChartProvider. " +
        "Make sure your component is wrapped in <LineChart>, <AreaChart>, <BarChart>, or <ComposedChart>."
    );
  }
  return context;
}

/**
 * Resolves a chart container element to use as a `createPortal` target.
 *
 * The element is kept in state: it is seeded once from the ref (already
 * attached when the chart renders after its container measured), then
 * re-captured after mount. Returns `null` during SSR and when the ref is not
 * attached on the first render.
 *
 * - Layout effect: when the container is a sibling or ancestor already
 *   attached, the synchronous re-render puts portalled axes and tooltips in
 *   the same painted frame as the plot.
 * - Passive effect: React attaches refs child-first in the layout phase, so a
 *   portal rendered *inside* its container (heatmap, choropleth tooltips) sees
 *   `null` above. By the passive phase every ref is attached; this picks it up.
 */
export function useChartPortalContainer<T extends HTMLElement>(
  containerRef: RefObject<T | null> | undefined
): T | null {
  // Seed from the ref when it is already attached (charts render after their
  // container measured, so it usually is) — saves a mount re-render of every
  // portalled axis / tooltip. The effects below stay as the fallback.
  const [container, setContainer] = useState<T | null>(
    () => containerRef?.current ?? null
  );
  useIsomorphicLayoutEffectCtx(() => {
    setContainer(containerRef?.current ?? null);
  }, [containerRef]);
  useEffect(() => {
    const element = containerRef?.current ?? null;
    setContainer((previous) => (previous === element ? previous : element));
  }, [containerRef]);
  return container;
}

/**
 * Same margin object while its four numbers are unchanged, so an inline
 * `margin={{…}}` (or the default merge) doesn't defeat memoised chart cores.
 */
export function useStableMargin(margin: Margin): Margin {
  const { top, right, bottom, left } = margin;
  return useMemo(
    () => ({ top, right, bottom, left }),
    [top, right, bottom, left]
  );
}

/** Y-scale for a series axis (`yAxisId` on Line / Area / YAxis). */
export function useYScale(
  yAxisId?: string | number
): ScaleLinearChartContext<number, number> {
  const { yScales, yScale } = useChartStable();
  const id =
    yAxisId == null || yAxisId === "" ? DEFAULT_Y_AXIS_ID : String(yAxisId);
  return yScales[id] ?? yScale;
}

/**
 * Y-scale at the end of the y-domain tween (the target domain), for series
 * that animate toward their final pixels rather than the mid-tween scale.
 * Falls back to {@link useYScale} when no target domain is published.
 */
export function useSettledYScale(
  yAxisId?: string | number
): ScaleLinearChartContext<number, number> {
  const { yDomainTargetByAxis, innerHeight } = useChartStable();
  const liveScale = useYScale(yAxisId);
  const id =
    yAxisId == null || yAxisId === "" ? DEFAULT_Y_AXIS_ID : String(yAxisId);
  const domain =
    yDomainTargetByAxis?.[id] ?? yDomainTargetByAxis?.[DEFAULT_Y_AXIS_ID];
  const min = domain?.[0];
  const max = domain?.[1];
  const settled = useMemo(
    () =>
      min == null || max == null
        ? null
        : scaleLinear().domain([min, max]).range([innerHeight, 0]),
    [min, max, innerHeight]
  );
  return settled ?? liveScale;
}

/**
 * Hover slice — tooltipData, selection, hovered bar / candle indices.
 * Subscribers re-render on every mouse move. Use only when the component
 * actually reads hover state.
 */
export function useChartHover(): ChartHoverContextValue {
  const context = useContext(ChartHoverContext);
  if (!context) {
    throw new Error(
      "useChartHover must be used within a ChartProvider. " +
        "Make sure your component is wrapped in <LineChart>, <AreaChart>, <BarChart>, or <ComposedChart>."
    );
  }
  return context;
}

/**
 * One derived value from the hover slice; re-renders only when it changes
 * (by `Object.is`). Return a primitive or a reference taken from the hover
 * state (e.g. `s.tooltipData`), not a fresh object or array. Prefer this over
 * `useChartHover()` for components that only care about part of hover, such
 * as "is the chart hovered" or "which index".
 */
export function useChartHoverSelector<T>(
  selector: (hover: ChartHoverContextValue) => T
): T {
  const store = useContext(ChartHoverStoreContext);
  if (!store) {
    throw new Error(
      "useChartHoverSelector must be used within a ChartProvider. " +
        "Make sure your component is wrapped in <LineChart>, <AreaChart>, <BarChart>, or <ComposedChart>."
    );
  }
  const getSelected = () => selector(store.getSnapshot());
  return useSyncExternalStore(store.subscribe, getSelected, getSelected);
}

/**
 * The hover store itself, for components that drive motion values straight
 * from hover changes without re-rendering. `null` outside a chart.
 */
export function useChartHoverStore(): ChartHoverStore | null {
  return useContext(ChartHoverStoreContext);
}

export function selectTooltipData(
  hover: ChartHoverContextValue
): TooltipData | null {
  return hover.tooltipData;
}

/** Whether the chart is hovered or a drag-selection is active. */
export function selectIsChartHovering(hover: ChartHoverContextValue): boolean {
  return hover.tooltipData !== null || hover.selection?.active === true;
}

/**
 * Merged stable + hover context. Convenient for components that need both,
 * but re-renders on every hover (because hover changes). Prefer
 * `useChartStable()` or `useChartHover()` for hot consumers that only need
 * one slice.
 */
export function useChart(): ChartContextValue {
  const stable = useChartStable();
  const hover = useChartHover();
  // Identity changes on every hover (hover is the volatile slice) — that's
  // fine for consumers using this merged hook; they explicitly opted in to
  // re-rendering on hover.
  return { ...stable, ...hover };
}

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

// ---- inlined from packages/ui/src/charts/sparkline-geometry.ts ----
export type SparklineCurve = "linear" | "monotone" | "natural" | "step";

export type SparklineDataKey<T> =
  | keyof T
  | ((datum: T, index: number) => number);

export interface SparklinePadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SparklinePoint {
  x: number;
  y: number;
  /** NaN when the source value is missing. */
  value: number;
}

export interface SparklineLayout {
  points: SparklinePoint[];
  /** Pixel y of the baseline (0, clamped into the domain). */
  baselineY: number;
  /** Pixel width of one bar slot (bars only; 0 for line/area). */
  band: number;
  domain: [number, number];
}

const curves: Record<SparklineCurve, CurveFactory> = {
  linear: curveLinear,
  monotone: curveMonotoneX,
  natural: curveNatural,
  step: curveStep,
};

export function resolveSparklinePadding(
  padding: number | Partial<SparklinePadding> | undefined,
  fallback: number
): SparklinePadding {
  if (typeof padding === "number" || padding === undefined) {
    const p = padding ?? fallback;
    return { top: p, right: p, bottom: p, left: p };
  }
  return {
    top: padding.top ?? fallback,
    right: padding.right ?? fallback,
    bottom: padding.bottom ?? fallback,
    left: padding.left ?? fallback,
  };
}

export function resolveSparklineValues<T>(
  data: readonly T[],
  dataKey: SparklineDataKey<T>
): number[] {
  return data.map((datum, index) => {
    const raw =
      typeof dataKey === "function"
        ? dataKey(datum, index)
        : (datum as Record<PropertyKey, unknown>)[dataKey as PropertyKey];
    const value = typeof raw === "number" ? raw : Number(raw);
    return raw === null || raw === undefined ? Number.NaN : value;
  });
}

/**
 * Value domain for the sparkline. Bars always include zero so heights read
 * honestly; line/area hug the data unless `includeZero` is set.
 */
export function computeSparklineDomain(
  values: readonly number[],
  options: { yDomain?: [number?, number?]; includeZero?: boolean } = {}
): [number, number] {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    if (Number.isFinite(value)) {
      if (value < min) {
        min = value;
      }
      if (value > max) {
        max = value;
      }
    }
  }
  if (min === Number.POSITIVE_INFINITY) {
    min = 0;
    max = 0;
  }
  if (options.includeZero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  min = options.yDomain?.[0] ?? min;
  max = options.yDomain?.[1] ?? max;
  if (min === max) {
    // Flat series: centre the line instead of pinning it to an edge.
    return [min - 1, max + 1];
  }
  return [min, max];
}

export function computeSparklineLayout(
  values: readonly number[],
  options: {
    width: number;
    height: number;
    padding: SparklinePadding;
    domain: [number, number];
    kind: "point" | "band";
  }
): SparklineLayout {
  const { width, height, padding, domain, kind } = options;
  const innerWidth = Math.max(0, width - padding.left - padding.right);
  const innerHeight = Math.max(0, height - padding.top - padding.bottom);
  const [d0, d1] = domain;
  const yOf = (value: number) =>
    padding.top + innerHeight - ((value - d0) / (d1 - d0)) * innerHeight;

  const n = values.length;
  const band = kind === "band" && n > 0 ? innerWidth / n : 0;
  const step = n > 1 ? innerWidth / (n - 1) : 0;

  const points = values.map((value, i) => ({
    x:
      kind === "band"
        ? padding.left + band * (i + 0.5)
        : padding.left + (n > 1 ? step * i : innerWidth / 2),
    y: Number.isFinite(value) ? yOf(value) : Number.NaN,
    value,
  }));

  const baseline = Math.min(Math.max(0, d0), d1);
  return { points, baselineY: yOf(baseline), band, domain };
}

const isDefined = (point: SparklinePoint) => Number.isFinite(point.y);

export function buildSparklineLinePath(
  points: readonly SparklinePoint[],
  curve: SparklineCurve
): string {
  return (
    d3Line<SparklinePoint>()
      .defined(isDefined)
      .x((p) => p.x)
      .y((p) => p.y)
      .curve(curves[curve])(points as SparklinePoint[]) ?? ""
  );
}

export function buildSparklineAreaPath(
  points: readonly SparklinePoint[],
  curve: SparklineCurve,
  baselineY: number
): string {
  return (
    d3Area<SparklinePoint>()
      .defined(isDefined)
      .x((p) => p.x)
      .y0(baselineY)
      .y1((p) => p.y)
      .curve(curves[curve])(points as SparklinePoint[]) ?? ""
  );
}

const round = (value: number) => Math.round(value * 100) / 100;

/** One bar as a path segment, rounding the corners away from the baseline. */
export function buildSparklineBarSegment(
  cx: number,
  barWidth: number,
  y: number,
  baselineY: number,
  radius: number
): string {
  const height = Math.abs(baselineY - y);
  if (height === 0 || barWidth <= 0) {
    return "";
  }
  const x0 = round(cx - barWidth / 2);
  const x1 = round(cx + barWidth / 2);
  const r = Math.min(radius, barWidth / 2, height);
  const up = y < baselineY;
  const tip = round(y);
  const base = round(baselineY);
  if (r <= 0) {
    return `M${x0},${base}V${tip}H${x1}V${base}Z`;
  }
  const dir = up ? 1 : -1;
  const rr = round(r);
  const sweep = up ? 1 : 0;
  return (
    `M${x0},${base}V${round(tip + dir * r)}` +
    `A${rr},${rr} 0 0 ${sweep} ${round(x0 + r)},${tip}` +
    `H${round(x1 - r)}` +
    `A${rr},${rr} 0 0 ${sweep} ${x1},${round(tip + dir * r)}` +
    `V${base}Z`
  );
}

export function sparklineBarWidth(band: number, gap: number): number {
  return Math.max(1, band - gap);
}

/** All bars as a single path — one DOM node regardless of point count. */
export function buildSparklineBarsPath(
  layout: SparklineLayout,
  options: { gap: number; radius: number }
): string {
  const barWidth = sparklineBarWidth(layout.band, options.gap);
  let d = "";
  for (const point of layout.points) {
    if (Number.isFinite(point.y)) {
      d += buildSparklineBarSegment(
        point.x,
        barWidth,
        point.y,
        layout.baselineY,
        options.radius
      );
    }
  }
  return d;
}

/** Nearest data index for a pointer x position (in chart pixels). */
export function sparklineIndexAtX(
  x: number,
  options: {
    count: number;
    width: number;
    padding: SparklinePadding;
    kind: "point" | "band";
  }
): number | null {
  const { count, width, padding, kind } = options;
  if (count === 0) {
    return null;
  }
  const innerWidth = width - padding.left - padding.right;
  if (innerWidth <= 0) {
    return 0;
  }
  const t = (x - padding.left) / innerWidth;
  const raw =
    kind === "band" ? Math.floor(t * count) : Math.round(t * (count - 1));
  return Math.min(count - 1, Math.max(0, raw));
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Screen-reader summary, e.g. "12 points, from 3.1K to 4.2K, up 35%". */
export function describeSparkline(values: readonly number[]): string {
  const finite = values.filter(Number.isFinite);
  if (finite.length === 0) {
    return "No data";
  }
  const first = finite[0] as number;
  const last = finite.at(-1) as number;
  let summary = `${finite.length} points, from ${formatCompact(first)} to ${formatCompact(last)}`;
  if (first !== 0) {
    const change = ((last - first) / Math.abs(first)) * 100;
    const direction = change >= 0 ? "up" : "down";
    summary += `, ${direction} ${Math.abs(Math.round(change))}%`;
  }
  return summary;
}

/**
 * Tween frame between two layouts. Points take the target x; the previous
 * shape is resampled onto the target grid so series of different lengths
 * rise and fall into place. Missing values snap.
 */
export function interpolateSparklineLayout(
  from: SparklineLayout,
  to: SparklineLayout,
  t: number
): SparklineLayout {
  const m = from.points.length;
  const n = to.points.length;
  const fromYAt = (i: number): number => {
    if (m === 0) {
      return Number.NaN;
    }
    if (m === n) {
      return from.points[i]?.y ?? Number.NaN;
    }
    const position = n > 1 ? (i / (n - 1)) * (m - 1) : 0;
    const lo = Math.floor(position);
    const a = from.points[lo]?.y ?? Number.NaN;
    const b = from.points[Math.min(m - 1, lo + 1)]?.y ?? Number.NaN;
    return a + (b - a) * (position - lo);
  };
  return {
    ...to,
    baselineY: from.baselineY + (to.baselineY - from.baselineY) * t,
    points: to.points.map((point, i) => {
      const fromY = fromYAt(i);
      return Number.isFinite(fromY) && Number.isFinite(point.y)
        ? { ...point, y: fromY + (point.y - fromY) * t }
        : point;
    }),
  };
}

// ---- inlined from packages/ui/src/charts/sparkline.tsx ----
export const DEFAULT_SPARKLINE_ANIMATION_DURATION_MS = 900;
/** Matches the main charts' data-change tween (`DEFAULT_Y_DOMAIN_TWEEN_MS`). */
export const DEFAULT_SPARKLINE_DATA_TRANSITION_MS = 500;
const DATA_TRANSITION_EASE = [0.85, 0, 0.15, 1] as const;
/** Same as the main charts' `SeriesHoverDim` / `HighlightSegment`. */
const HOVER_FADE = "opacity 400ms ease-in-out";
const HIGHLIGHT_SPRING: SparklineSpringConfig = { stiffness: 180, damping: 28 };
const DEFAULT_SPARKLINE_HEIGHT = 32;
const REDUCED_MOTION_FADE_MS = 200;

export type SparklineCrosshair = "dashed" | "solid" | "gradient" | false;

export interface SparklineSpringConfig {
  stiffness: number;
  damping: number;
}

/**
 * Same feel as the main charts' tooltip crosshair (`tooltipSpring`). Inlined
 * so the sparkline install doesn't pull in the tooltip.
 */
export const DEFAULT_SPARKLINE_HOVER_SPRING: SparklineSpringConfig = {
  stiffness: 300,
  damping: 30,
};

export interface SparklineBaseProps<T> {
  data: readonly T[];
  /** Field (or accessor) holding the numeric value. */
  dataKey: SparklineDataKey<T>;
  /** Fixed width in px. Omit to fill the parent width. */
  width?: number;
  /** Height in px. Defaults to 32. */
  height?: number;
  /** Series colour. Defaults to `var(--chart-line-primary)`. */
  color?: string;
  /** Inner padding so strokes and the hover dot are not clipped. */
  padding?: number | Partial<SparklinePadding>;
  /** Override the value domain; `undefined` entries fall back to the data. */
  yDomain?: [number?, number?];
  /** Play the enter animation on mount. Respects `prefers-reduced-motion`. */
  animate?: boolean;
  animationDuration?: number;
  /** Any CSS easing string. */
  animationEasing?: string;
  /**
   * Morph to new data instead of snapping, in ms. `0` snaps. Requires
   * `animate`; snaps under `prefers-reduced-motion`.
   */
  dataTransitionDuration?: number;
  /** Hover guide line. Set `false` to hide. */
  crosshair?: SparklineCrosshair;
  /** Show a dot on the hovered point. */
  dot?: boolean;
  /**
   * Spring the crosshair and dot between points, like the main charts'
   * tooltip. Snaps under `prefers-reduced-motion`.
   */
  hoverTransition?: boolean;
  /**
   * Hover spring for the crosshair and dot. Defaults to the main charts'
   * tooltip spring (300 / 30); pass only what you want to change, e.g.
   * `{ damping: 40 }`. Higher stiffness = snappier; lower damping = bouncier.
   */
  springConfig?: Partial<SparklineSpringConfig>;
  /** Disable pointer tracking entirely (no hover state, no listeners). */
  interactive?: boolean;
  /** Controlled hovered index. Pass `null` for "not hovering". */
  hoverIndex?: number | null;
  onHoverChange?: (index: number | null, datum: T | null) => void;
  /** Accessible summary. Generated from the data when omitted. */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

export interface LineSparklineProps<T> extends SparklineBaseProps<T> {
  curve?: SparklineCurve;
  strokeWidth?: number;
  /** Keep a dot on the last point when not hovering. */
  endDot?: boolean;
  /**
   * On hover, fade the series and re-stroke the segment around the hovered
   * point at full strength — the main charts' highlight. Default `true`.
   */
  showHighlight?: boolean;
  /** Series opacity while hovering (with `showHighlight`). Default `0.5`. */
  inactiveOpacity?: number;
}

export interface AreaSparklineProps<T> extends LineSparklineProps<T> {
  fill?: "gradient" | "solid";
  /** Opacity of the fill at its strongest point. */
  fillOpacity?: number;
}

export interface BarSparklineProps<T> extends SparklineBaseProps<T> {
  /** Gap between bars in px. */
  barGap?: number;
  barRadius?: number;
  /** Opacity of non-hovered bars while hovering. */
  inactiveOpacity?: number;
}

// One ResizeObserver for every sparkline on the page.
type SizeListener = (width: number) => void;
let sharedObserver: ResizeObserver | null = null;
const sizeListeners = new WeakMap<Element, SizeListener>();

function observeWidth(element: Element, listener: SizeListener) {
  if (typeof ResizeObserver === "undefined") {
    listener(element.getBoundingClientRect().width);
    return () => undefined;
  }
  sharedObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      sizeListeners.get(entry.target)?.(entry.contentRect.width);
    }
  });
  sizeListeners.set(element, listener);
  sharedObserver.observe(element);
  return () => {
    sizeListeners.delete(element);
    sharedObserver?.unobserve(element);
  };
}

function useSparklineWidth(
  ref: RefObject<HTMLDivElement | null>,
  fixedWidth: number | undefined
): number {
  const [measured, setMeasured] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (fixedWidth !== undefined || !element) {
      return;
    }
    return observeWidth(element, (width) =>
      setMeasured(Math.round(width * 2) / 2)
    );
  }, [ref, fixedWidth]);
  return fixedWidth ?? measured;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

/**
 * Plays the enter animation once, when the sparkline first has a size.
 * Uses WAAPI so there is no per-instance animation runtime; under reduced
 * motion the reveal becomes a short opacity fade.
 */
function useEnterAnimation(
  ref: RefObject<SVGGElement | null>,
  ready: boolean,
  options: {
    animate: boolean;
    duration: number;
    easing: string;
    keyframes: Keyframe[];
  }
) {
  const played = useRef(false);
  const { animate, duration, easing, keyframes } = options;
  useLayoutEffect(() => {
    const element = ref.current;
    if (!(ready && element) || played.current) {
      return;
    }
    played.current = true;
    if (!animate || duration <= 0 || typeof element.animate !== "function") {
      return;
    }
    if (prefersReducedMotion()) {
      element.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: REDUCED_MOTION_FADE_MS,
        easing: "ease-out",
      });
      return;
    }
    element.animate(keyframes, { duration, easing });
  }, [ref, ready, animate, duration, easing, keyframes]);
}

/** True when two layouts draw the same shape (e.g. a re-created `data` array). */
function sameShape(a: SparklineLayout, b: SparklineLayout): boolean {
  if (a === b) {
    return true;
  }
  if (a.points.length !== b.points.length || a.baselineY !== b.baselineY) {
    return false;
  }
  return a.points.every((point, i) => {
    const other = b.points[i];
    return (
      other !== undefined && Object.is(point.y, other.y) && point.x === other.x
    );
  });
}

/**
 * Morphs the path(s) when the data changes, writing `d` straight to the DOM
 * each frame so React doesn't re-render. First paint and resizes snap.
 */
function useDataTransition(
  layout: SparklineLayout,
  width: number,
  duration: number,
  draw: (frame: SparklineLayout) => void
) {
  const displayed = useRef<SparklineLayout | null>(null);
  const prevWidth = useRef(width);
  const running = useRef(false);
  const drawRef = useRef(draw);
  useLayoutEffect(() => {
    drawRef.current = draw;
  });

  useLayoutEffect(() => {
    const from = displayed.current;
    const resized = prevWidth.current !== width;
    prevWidth.current = width;
    displayed.current = layout;
    if (
      !from ||
      sameShape(from, layout) ||
      resized ||
      duration <= 0 ||
      prefersReducedMotion()
    ) {
      // An interrupted tween may have left the DOM mid-frame.
      if (running.current) {
        running.current = false;
        drawRef.current(layout);
      }
      return;
    }
    const frame = (t: number) => {
      displayed.current = interpolateSparklineLayout(from, layout, t);
      drawRef.current(displayed.current);
    };
    running.current = true;
    frame(0);
    const control = animateValue(0, 1, {
      duration: duration / 1000,
      ease: [...DATA_TRANSITION_EASE],
      onUpdate: frame,
      onComplete: () => {
        running.current = false;
        displayed.current = layout;
        drawRef.current(layout);
      },
    });
    return () => control.stop();
  }, [layout, width, duration]);
}

const wipeKeyframes: Keyframe[] = [
  { clipPath: "inset(0 100% 0 0)" },
  { clipPath: "inset(0 0% 0 0)" },
];

const drawKeyframes: Keyframe[] = [
  { strokeDashoffset: 1 },
  { strokeDashoffset: 0 },
];

function useHoverState<T>(
  data: readonly T[],
  hoverIndexProp: number | null | undefined,
  onHoverChange: SparklineBaseProps<T>["onHoverChange"]
) {
  const [internal, setInternal] = useState<number | null>(null);
  const controlled = hoverIndexProp !== undefined;
  const hoverIndex = controlled ? hoverIndexProp : internal;
  const current = useRef(hoverIndex);
  current.current = hoverIndex;

  const setHoverIndex = useCallback(
    (index: number | null) => {
      // Pointer moves inside one slot are free: no state, no callback.
      if (index === current.current) {
        return;
      }
      current.current = index;
      if (!controlled) {
        setInternal(index);
      }
      onHoverChange?.(index, index === null ? null : (data[index] ?? null));
    },
    [controlled, data, onHoverChange]
  );

  return [hoverIndex, setHoverIndex] as const;
}

interface FrameProps<T> {
  config: SparklineBaseProps<T>;
  kind: "point" | "band";
  includeZero: boolean;
  defaultPadding: number;
  children: (frame: {
    width: number;
    height: number;
    layout: SparklineLayout;
    values: number[];
    hoverIndex: number | null;
    color: string;
    gradientId: string;
  }) => ReactNode;
}

function SparklineFrame<T>({
  config,
  kind,
  includeZero,
  defaultPadding,
  children,
}: FrameProps<T>) {
  const {
    data,
    dataKey,
    width: widthProp,
    height = DEFAULT_SPARKLINE_HEIGHT,
    color = chartCssVars.linePrimary,
    padding: paddingProp,
    yDomain,
    interactive = true,
    hoverIndex: hoverIndexProp,
    onHoverChange,
    className,
    style,
  } = config;
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useSparklineWidth(containerRef, widthProp);
  const gradientId = useId();

  const values = useMemo(
    () => resolveSparklineValues(data, dataKey),
    [data, dataKey]
  );
  const resolvedPadding = resolveSparklinePadding(paddingProp, defaultPadding);
  const { top, right, bottom, left } = resolvedPadding;
  // Keyed on the four numbers so inline `padding={{ … }}` literals stay cheap.
  const padding = useMemo(
    () => ({ top, right, bottom, left }),
    [top, right, bottom, left]
  );
  const yMin = yDomain?.[0];
  const yMax = yDomain?.[1];
  const layout = useMemo(
    () =>
      computeSparklineLayout(values, {
        width,
        height,
        padding,
        kind,
        domain: computeSparklineDomain(values, {
          yDomain: [yMin, yMax],
          includeZero,
        }),
      }),
    [values, width, height, padding, kind, yMin, yMax, includeZero]
  );

  const [hoverIndex, setHoverIndex] = useHoverState(
    data,
    hoverIndexProp,
    onHoverChange
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      setHoverIndex(
        sparklineIndexAtX(event.clientX - rect.left, {
          count: values.length,
          width,
          padding,
          kind,
        })
      );
    },
    [setHoverIndex, values.length, width, padding, kind]
  );
  const handlePointerLeave = useCallback(
    () => setHoverIndex(null),
    [setHoverIndex]
  );

  const label = config["aria-label"] ?? describeSparkline(values);

  return (
    <div
      className={cn(
        "relative min-w-0",
        widthProp === undefined && "w-full",
        className
      )}
      ref={containerRef}
      style={{ width: widthProp, height, ...style }}
    >
      {width > 0 ? (
        <svg
          aria-label={label}
          className="block overflow-visible"
          height={height}
          onPointerLeave={interactive ? handlePointerLeave : undefined}
          onPointerMove={interactive ? handlePointerMove : undefined}
          role="img"
          style={interactive ? { touchAction: "pan-y" } : undefined}
          width={width}
        >
          {children({
            width,
            height,
            layout,
            values,
            hoverIndex,
            color,
            gradientId,
          })}
        </svg>
      ) : null}
    </div>
  );
}

type AnimatedNumber = number | MotionValue<number>;

function SparklineCrosshairLine({
  x,
  height,
  padding,
  variant,
  gradientId,
}: {
  x: AnimatedNumber;
  height: number;
  padding: SparklinePadding;
  variant: Exclude<SparklineCrosshair, false>;
  gradientId: string;
}) {
  const id = `${gradientId}-crosshair`;
  return (
    <m.g aria-hidden pointerEvents="none" style={{ x }}>
      {variant === "gradient" ? (
        <>
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0"
                stopColor={chartCssVars.crosshair}
                stopOpacity="0"
              />
              <stop
                offset="0.5"
                stopColor={chartCssVars.crosshair}
                stopOpacity="1"
              />
              <stop
                offset="1"
                stopColor={chartCssVars.crosshair}
                stopOpacity="0"
              />
            </linearGradient>
          </defs>
          {/* Gradient strokes need a non-zero bbox width, so draw a 1px rect. */}
          <rect fill={`url(#${id})`} height={height} width={1} x={-0.5} y={0} />
        </>
      ) : (
        <line
          stroke={chartCssVars.crosshair}
          strokeDasharray={variant === "dashed" ? "2 2" : undefined}
          strokeWidth={1}
          x1={0}
          x2={0}
          y1={padding.top / 2}
          y2={height - padding.bottom / 2}
        />
      )}
    </m.g>
  );
}

function SparklineDot({
  x,
  y,
  color,
}: {
  x: AnimatedNumber;
  y: AnimatedNumber;
  color: string;
}) {
  return (
    <m.circle
      aria-hidden
      cx={x}
      cy={y}
      fill={color}
      pointerEvents="none"
      r={3}
      stroke={chartCssVars.background}
      strokeWidth={1.5}
    />
  );
}

interface HoverMarksProps {
  point: SparklineLayout["points"][number];
  /** Where the dot rests when the hovered value is missing. */
  fallbackY: number;
  height: number;
  padding: SparklinePadding;
  crosshair: SparklineCrosshair;
  dot: boolean;
  color: string;
  gradientId: string;
}

function HoverMarksView({
  x,
  y,
  showDot,
  height,
  padding,
  crosshair,
  dot,
  color,
  gradientId,
}: Omit<HoverMarksProps, "point" | "fallbackY"> & {
  x: AnimatedNumber;
  y: AnimatedNumber;
  showDot: boolean;
}) {
  return (
    <>
      {crosshair ? (
        <SparklineCrosshairLine
          gradientId={gradientId}
          height={height}
          padding={padding}
          variant={crosshair}
          x={x}
        />
      ) : null}
      {dot && showDot ? <SparklineDot color={color} x={x} y={y} /> : null}
    </>
  );
}

/**
 * Crosshair + dot follow the pointer on the same spring as the main charts'
 * tooltip. Only mounted while hovering, so idle sparklines create no springs;
 * the springs start at the first hovered point rather than sliding in.
 */
function SpringHoverMarks({
  point,
  fallbackY,
  spring,
  ...rest
}: HoverMarksProps & { spring: SparklineSpringConfig }) {
  const targetY = Number.isFinite(point.y) ? point.y : fallbackY;
  const x = useSpring(point.x, spring);
  const y = useSpring(targetY, spring);
  useLayoutEffect(() => {
    x.set(point.x);
    y.set(targetY);
  }, [x, y, point.x, targetY]);
  return (
    <HoverMarksView showDot={Number.isFinite(point.y)} x={x} y={y} {...rest} />
  );
}

function HoverMarks({
  spring,
  point,
  fallbackY,
  ...rest
}: HoverMarksProps & { spring: SparklineSpringConfig | null }) {
  const reducedMotion = useReducedMotion();
  if (spring && !reducedMotion) {
    return (
      <SpringHoverMarks
        fallbackY={fallbackY}
        point={point}
        spring={spring}
        {...rest}
      />
    );
  }
  return (
    <HoverMarksView
      showDot={Number.isFinite(point.y)}
      x={point.x}
      y={point.y}
      {...rest}
    />
  );
}

/**
 * Re-strokes the series path clipped to a band from the previous to the next
 * point; the band springs as the hovered index moves. Only mounted while
 * hovering, so idle sparklines carry no springs.
 */
function SparklineHighlight({
  layout,
  hoverIndex,
  height,
  lineRef,
  stroke,
  strokeWidth,
}: {
  layout: SparklineLayout;
  hoverIndex: number;
  height: number;
  lineRef: RefObject<SVGPathElement | null>;
  stroke: string;
  strokeWidth: number;
}) {
  const clipId = useId();
  const highlightRef = useRef<SVGPathElement>(null);
  const { points } = layout;
  const start = points[Math.max(0, hoverIndex - 1)]?.x ?? 0;
  const end = points[Math.min(points.length - 1, hoverIndex + 1)]?.x ?? 0;
  const x = useSpring(start, HIGHLIGHT_SPRING);
  const width = useSpring(end - start, HIGHLIGHT_SPRING);

  useLayoutEffect(() => {
    // Reuse the base stroke's `d` — it may be mid data-transition.
    highlightRef.current?.setAttribute(
      "d",
      lineRef.current?.getAttribute("d") ?? ""
    );
    if (prefersReducedMotion()) {
      x.jump(start);
      width.jump(end - start);
    } else {
      x.set(start);
      width.set(end - start);
    }
  });

  return (
    <g aria-hidden pointerEvents="none">
      <defs>
        <clipPath id={clipId}>
          {/* Bleed by strokeWidth so strokes at the min/max keep full width. */}
          <m.rect
            height={height + strokeWidth * 2}
            width={width}
            x={x}
            y={-strokeWidth}
          />
        </clipPath>
      </defs>
      <m.path
        animate={{ opacity: 1 }}
        clipPath={`url(#${clipId})`}
        fill="none"
        initial={{ opacity: 0 }}
        ref={highlightRef}
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      />
    </g>
  );
}

function HoverOverlay({
  layout,
  hoverIndex,
  spring,
  ...rest
}: Omit<HoverMarksProps, "point" | "fallbackY"> & {
  layout: SparklineLayout;
  hoverIndex: number | null;
  spring: SparklineSpringConfig | null;
}) {
  const point = hoverIndex === null ? undefined : layout.points[hoverIndex];
  if (!point) {
    return null;
  }
  return (
    <HoverMarks
      fallbackY={layout.baselineY}
      point={point}
      spring={spring}
      {...rest}
    />
  );
}

/** Resolves the hover spring: `null` means snap. */
function resolveHoverSpring(
  hoverTransition: boolean,
  springConfig: Partial<SparklineSpringConfig> | undefined
): SparklineSpringConfig | null {
  return hoverTransition
    ? { ...DEFAULT_SPARKLINE_HOVER_SPRING, ...springConfig }
    : null;
}

function LineOrArea<T>({
  config,
  variant,
}: {
  config: AreaSparklineProps<T>;
  variant: "line" | "area";
}) {
  const {
    curve = "monotone",
    strokeWidth = 1.5,
    endDot = false,
    fill = "gradient",
    fillOpacity = variant === "area" ? 0.3 : 0,
    animate = true,
    animationDuration = DEFAULT_SPARKLINE_ANIMATION_DURATION_MS,
    animationEasing = DEFAULT_ANIMATION_EASING,
    dataTransitionDuration = DEFAULT_SPARKLINE_DATA_TRANSITION_MS,
    crosshair = "dashed",
    dot = true,
    hoverTransition = true,
    springConfig,
    showHighlight = true,
    inactiveOpacity = 0.5,
  } = config;
  const spring = resolveHoverSpring(hoverTransition, springConfig);
  const padding = resolveSparklinePadding(config.padding, 4);
  const groupRef = useRef<SVGGElement>(null);
  const lineRef = useRef<SVGPathElement>(null);

  return (
    <SparklineFrame
      config={config}
      defaultPadding={4}
      includeZero={false}
      kind="point"
    >
      {({ width, height, layout, hoverIndex, color, gradientId }) => (
        <LineOrAreaPaths
          animate={animate}
          animationDuration={animationDuration}
          animationEasing={animationEasing}
          color={color}
          crosshair={crosshair}
          curve={curve}
          dataTransitionDuration={animate ? dataTransitionDuration : 0}
          dot={dot}
          endDot={endDot}
          fill={fill}
          fillOpacity={fillOpacity}
          gradientId={gradientId}
          groupRef={groupRef}
          height={height}
          hoverIndex={hoverIndex}
          inactiveOpacity={showHighlight ? inactiveOpacity : 1}
          layout={layout}
          lineRef={lineRef}
          padding={padding}
          showHighlight={showHighlight}
          spring={spring}
          strokeWidth={strokeWidth}
          variant={variant}
          width={width}
        />
      )}
    </SparklineFrame>
  );
}

function LineOrAreaPaths({
  variant,
  layout,
  width,
  height,
  padding,
  curve,
  strokeWidth,
  color,
  fill,
  fillOpacity,
  endDot,
  hoverIndex,
  crosshair,
  dot,
  gradientId,
  animate,
  animationDuration,
  animationEasing,
  dataTransitionDuration,
  groupRef,
  lineRef,
  spring,
  showHighlight,
  inactiveOpacity,
}: {
  variant: "line" | "area";
  layout: SparklineLayout;
  width: number;
  height: number;
  padding: SparklinePadding;
  curve: SparklineCurve;
  strokeWidth: number;
  color: string;
  fill: "gradient" | "solid";
  fillOpacity: number;
  endDot: boolean;
  hoverIndex: number | null;
  crosshair: SparklineCrosshair;
  dot: boolean;
  gradientId: string;
  animate: boolean;
  animationDuration: number;
  animationEasing: string;
  dataTransitionDuration: number;
  groupRef: RefObject<SVGGElement | null>;
  lineRef: RefObject<SVGPathElement | null>;
  spring: SparklineSpringConfig | null;
  showHighlight: boolean;
  inactiveOpacity: number;
}) {
  const linePath = useMemo(
    () => buildSparklineLinePath(layout.points, curve),
    [layout, curve]
  );
  const areaPath = useMemo(
    () =>
      variant === "area"
        ? buildSparklineAreaPath(layout.points, curve, layout.baselineY)
        : "",
    [variant, layout, curve]
  );

  const areaRef = useRef<SVGPathElement>(null);
  useDataTransition(layout, width, dataTransitionDuration, (frame) => {
    lineRef.current?.setAttribute(
      "d",
      buildSparklineLinePath(frame.points, curve)
    );
    areaRef.current?.setAttribute(
      "d",
      buildSparklineAreaPath(frame.points, curve, frame.baselineY)
    );
  });

  // Line draws in along its stroke; area wipes in left → right.
  useEnterAnimation(variant === "line" ? lineRef : groupRef, width > 0, {
    animate,
    duration: animationDuration,
    easing: animationEasing,
    keyframes: variant === "line" ? drawKeyframes : wipeKeyframes,
  });

  const fillId = `${gradientId}-fill`;
  let last: SparklineLayout["points"][number] | undefined;
  for (let i = layout.points.length - 1; i >= 0 && !last; i--) {
    const point = layout.points[i];
    if (point && Number.isFinite(point.y)) {
      last = point;
    }
  }

  return (
    <>
      <g
        aria-hidden
        ref={groupRef}
        style={{
          opacity: hoverIndex === null ? 1 : inactiveOpacity,
          transition: HOVER_FADE,
        }}
      >
        {variant === "area" ? (
          <>
            {fill === "gradient" ? (
              <defs>
                <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                  <stop
                    offset="0"
                    stopColor={color}
                    stopOpacity={fillOpacity}
                  />
                  <stop offset="1" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
            ) : null}
            <path
              d={areaPath}
              fill={fill === "gradient" ? `url(#${fillId})` : color}
              fillOpacity={fill === "gradient" ? 1 : fillOpacity}
              ref={areaRef}
            />
          </>
        ) : null}
        <path
          d={linePath}
          fill="none"
          pathLength={1}
          ref={lineRef}
          stroke={color}
          strokeDasharray={variant === "line" ? 1 : undefined}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
      </g>
      {showHighlight && hoverIndex !== null ? (
        <SparklineHighlight
          height={height}
          hoverIndex={hoverIndex}
          layout={layout}
          lineRef={lineRef}
          stroke={color}
          strokeWidth={strokeWidth}
        />
      ) : null}
      {endDot && hoverIndex === null && last ? (
        <SparklineDot color={color} x={last.x} y={last.y} />
      ) : null}
      <HoverOverlay
        color={color}
        crosshair={crosshair}
        dot={dot}
        gradientId={gradientId}
        height={height}
        hoverIndex={hoverIndex}
        layout={layout}
        padding={padding}
        spring={spring}
      />
    </>
  );
}

function LineSparklineImpl<T>({
  data: dataProp,
  ...rest
}: LineSparklineProps<T>) {
  const { data } = useChartDataOverride("LineSparkline", { data: dataProp });
  const props = { ...rest, data };
  return (
    <LazyMotion features={domAnimation}>
      <LineOrArea config={props} variant="line" />
    </LazyMotion>
  );
}

function AreaSparklineImpl<T>({
  data: dataProp,
  ...rest
}: AreaSparklineProps<T>) {
  const { data } = useChartDataOverride("AreaSparkline", { data: dataProp });
  const props = { ...rest, data };
  return (
    <LazyMotion features={domAnimation}>
      <LineOrArea config={props} variant="area" />
    </LazyMotion>
  );
}

function BarSparklineImpl<T>({
  data: dataProp,
  ...rest
}: BarSparklineProps<T>) {
  const { data } = useChartDataOverride("BarSparkline", { data: dataProp });
  const props = { ...rest, data };
  const {
    barGap = 2,
    barRadius = 1,
    inactiveOpacity = 0.4,
    animate = true,
    animationDuration = DEFAULT_SPARKLINE_ANIMATION_DURATION_MS,
    animationEasing = DEFAULT_ANIMATION_EASING,
    dataTransitionDuration = DEFAULT_SPARKLINE_DATA_TRANSITION_MS,
    crosshair = "dashed",
    dot = true,
    hoverTransition = true,
    springConfig,
  } = props;
  const spring = resolveHoverSpring(hoverTransition, springConfig);
  const padding = resolveSparklinePadding(props.padding, 2);
  const groupRef = useRef<SVGGElement>(null);

  return (
    <LazyMotion features={domAnimation}>
      <SparklineFrame config={props} defaultPadding={2} includeZero kind="band">
        {({ width, height, layout, hoverIndex, color, gradientId }) => (
          <BarPaths
            animate={animate}
            animationDuration={animationDuration}
            animationEasing={animationEasing}
            barGap={barGap}
            barRadius={barRadius}
            color={color}
            crosshair={crosshair}
            dataTransitionDuration={animate ? dataTransitionDuration : 0}
            dot={dot}
            gradientId={gradientId}
            groupRef={groupRef}
            height={height}
            hoverIndex={hoverIndex}
            inactiveOpacity={inactiveOpacity}
            layout={layout}
            padding={padding}
            spring={spring}
            width={width}
          />
        )}
      </SparklineFrame>
    </LazyMotion>
  );
}

function BarPaths({
  layout,
  width,
  height,
  padding,
  barGap,
  barRadius,
  inactiveOpacity,
  color,
  hoverIndex,
  crosshair,
  dot,
  gradientId,
  animate,
  animationDuration,
  animationEasing,
  dataTransitionDuration,
  groupRef,
  spring,
}: {
  layout: SparklineLayout;
  width: number;
  height: number;
  padding: SparklinePadding;
  barGap: number;
  barRadius: number;
  inactiveOpacity: number;
  color: string;
  hoverIndex: number | null;
  crosshair: SparklineCrosshair;
  dot: boolean;
  gradientId: string;
  animate: boolean;
  animationDuration: number;
  animationEasing: string;
  dataTransitionDuration: number;
  groupRef: RefObject<SVGGElement | null>;
  spring: SparklineSpringConfig | null;
}) {
  const barsRef = useRef<SVGPathElement>(null);
  useDataTransition(layout, width, dataTransitionDuration, (frame) => {
    barsRef.current?.setAttribute(
      "d",
      buildSparklineBarsPath(frame, { gap: barGap, radius: barRadius })
    );
  });
  const barsPath = useMemo(
    () => buildSparklineBarsPath(layout, { gap: barGap, radius: barRadius }),
    [layout, barGap, barRadius]
  );

  // Bars grow from the baseline while a left → right wipe staggers them.
  const keyframes = useMemo<Keyframe[]>(
    () => [
      {
        clipPath: "inset(0 100% 0 0)",
        transform: "scaleY(0)",
        transformOrigin: `0 ${layout.baselineY}px`,
      },
      {
        clipPath: "inset(0 0% 0 0)",
        transform: "scaleY(1)",
        transformOrigin: `0 ${layout.baselineY}px`,
      },
    ],
    [layout.baselineY]
  );
  useEnterAnimation(groupRef, width > 0, {
    animate,
    duration: animationDuration,
    easing: animationEasing,
    keyframes,
  });

  const hovered = hoverIndex === null ? undefined : layout.points[hoverIndex];

  return (
    <>
      <g aria-hidden ref={groupRef}>
        <path
          d={barsPath}
          fill={color}
          ref={barsRef}
          style={{
            opacity: hovered ? inactiveOpacity : 1,
            transition: HOVER_FADE,
          }}
        />
        {/* The focused bar sits on top at full strength; moving between bars
            cross-fades it, and the rest fade with the base path above. */}
        <AnimatePresence>
          {hovered && hoverIndex !== null && Number.isFinite(hovered.y) ? (
            <m.path
              animate={{ opacity: 1 }}
              d={buildSparklineBarSegment(
                hovered.x,
                sparklineBarWidth(layout.band, barGap),
                hovered.y,
                layout.baselineY,
                barRadius
              )}
              exit={{ opacity: 0 }}
              fill={color}
              initial={{ opacity: inactiveOpacity }}
              key={hoverIndex}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            />
          ) : null}
        </AnimatePresence>
      </g>
      <HoverOverlay
        color={color}
        crosshair={crosshair}
        dot={dot}
        gradientId={gradientId}
        height={height}
        hoverIndex={hoverIndex}
        layout={layout}
        padding={padding}
        spring={spring}
      />
    </>
  );
}

/** Tiny line chart — one path, no axes, minimal hover crosshair + dot. */
export const LineSparkline = memo(
  LineSparklineImpl
) as typeof LineSparklineImpl;
/** Tiny area chart — line over a gradient or solid fill. */
export const AreaSparkline = memo(
  AreaSparklineImpl
) as typeof AreaSparklineImpl;
/** Tiny bar chart — all bars drawn as a single path. */
export const BarSparkline = memo(BarSparklineImpl) as typeof BarSparklineImpl;

/**
 * Lift a sparkline's hover state so you can display the hovered value.
 * Spread `sparklineProps` onto one sparkline — or several to sync their
 * crosshairs.
 *
 * ```tsx
 * const hover = useSparklineHover<Row>();
 * <span>{hover.datum?.value ?? latest}</span>
 * <LineSparkline data={rows} dataKey="value" {...hover.sparklineProps} />
 * ```
 */
export function useSparklineHover<T>() {
  const [state, setState] = useState<{ index: number | null; datum: T | null }>(
    { index: null, datum: null }
  );
  const onHoverChange = useCallback(
    (index: number | null, datum: T | null) => setState({ index, datum }),
    []
  );
  const sparklineProps = useMemo(
    () => ({ hoverIndex: state.index, onHoverChange }),
    [state.index, onHoverChange]
  );
  return {
    index: state.index,
    datum: state.datum,
    isHovering: state.index !== null,
    sparklineProps,
  };
}

export default ChartHoverStoreProvider
