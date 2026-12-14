"use client";

import * as React from "react";
import { Check } from "lucide-react";

type SectionProps = React.ComponentProps<"section">;

export type FeatureFlowIconMotion = "pulse" | "shift" | "spin" | "nudge";
export type FeatureFlowTone = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";
export type FeatureFlowDirection = "auto" | "row" | "column";
export type FeatureFlowLayout = "row" | "grid" | "column";

export type FeatureFlowItem = {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  metric?: { value: number; label: string };
  href?: string;
  iconMotion?: FeatureFlowIconMotion;
};

type SectionBase = { [key in keyof SectionProps as key extends "onSelect" ? never : key]: SectionProps[key] };

export type FeatureFlowSectionProps = SectionBase & {
  features: FeatureFlowItem[];
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveChange?: (index: number) => void;
  onSelect?: (index: number, feature: FeatureFlowItem) => void;
  /** Runs the flow by itself. Off by default; hosts usually prefer `playOnView`. */
  autoplay?: boolean;
  /** Runs the flow once when the section scrolls into view. */
  playOnView?: boolean;
  /** After the last card, show the delivered check and start again from the first card. */
  loop?: boolean;
  /** Time between two cards lighting up, in ms (travel + rest). */
  interval?: number;
  /** How long the particle travels along a connector, in ms. */
  travelDuration?: number;
  /** How long a hover or keyboard jump takes, in ms. */
  jumpDuration?: number;
  /** Delay before the first card lights up when the flow starts, in ms. */
  startDelay?: number;
  /** How long after the pointer leaves the section the flow resumes, in ms. */
  resumeDelay?: number;
  /** Amount a card's metric grows by on every arrival. Use 0 for fixed numbers. */
  metricStep?: number;
  eyebrow?: React.ReactNode;
  heading?: React.ReactNode;
  lead?: React.ReactNode;
  direction?: FeatureFlowDirection;
  tone?: FeatureFlowTone;
};

type Pt = { x: number; y: number };
type Rect = { left: number; top: number; right: number; bottom: number };
type Segment = { full: string; visible: string; start: Pt; lead: number; visibleLength: number };
type Geometry = { rects: Rect[]; ports: Pt[]; reaches: number[]; segments: Segment[] };

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const HEAD = { x: 21, y: 3 };
const ROW_MIN = 920;
const GRID_MIN = 560;
const CORNER = 12;

const GRID: { [layout in FeatureFlowLayout]: string } = {
  row: "grid-cols-4 gap-12",
  grid: "grid-cols-2 gap-x-12 gap-y-8",
  column: "grid-cols-1 gap-4",
};

const TONE: { [tone in FeatureFlowTone]: { ring: string; tile: string; badge: string; vars: string } } = {
  "chart-1": {
    ring: "data-[state=active]:ring-chart-1/60",
    tile: "group-data-[state=active]:bg-chart-1/15 group-data-[state=active]:text-chart-1",
    badge: "bg-chart-1",
    vars: "[--flow:var(--color-chart-1)] [--flow-glow:color-mix(in_oklch,var(--color-chart-1)_45%,transparent)]",
  },
  "chart-2": {
    ring: "data-[state=active]:ring-chart-2/60",
    tile: "group-data-[state=active]:bg-chart-2/15 group-data-[state=active]:text-chart-2",
    badge: "bg-chart-2",
    vars: "[--flow:var(--color-chart-2)] [--flow-glow:color-mix(in_oklch,var(--color-chart-2)_45%,transparent)]",
  },
  "chart-3": {
    ring: "data-[state=active]:ring-chart-3/60",
    tile: "group-data-[state=active]:bg-chart-3/15 group-data-[state=active]:text-chart-3",
    badge: "bg-chart-3",
    vars: "[--flow:var(--color-chart-3)] [--flow-glow:color-mix(in_oklch,var(--color-chart-3)_45%,transparent)]",
  },
  "chart-4": {
    ring: "data-[state=active]:ring-chart-4/60",
    tile: "group-data-[state=active]:bg-chart-4/15 group-data-[state=active]:text-chart-4",
    badge: "bg-chart-4",
    vars: "[--flow:var(--color-chart-4)] [--flow-glow:color-mix(in_oklch,var(--color-chart-4)_45%,transparent)]",
  },
  "chart-5": {
    ring: "data-[state=active]:ring-chart-5/60",
    tile: "group-data-[state=active]:bg-chart-5/15 group-data-[state=active]:text-chart-5",
    badge: "bg-chart-5",
    vars: "[--flow:var(--color-chart-5)] [--flow-glow:color-mix(in_oklch,var(--color-chart-5)_45%,transparent)]",
  },
};

const ICON_MOTION: { [motion in FeatureFlowIconMotion]: { frames: Keyframe[]; duration: number } } = {
  pulse: { frames: [{ transform: "scale(1)" }, { transform: "scale(0.72)", offset: 0.35 }, { transform: "scale(1.12)", offset: 0.7 }, { transform: "scale(1)" }], duration: 620 },
  shift: { frames: [{ transform: "translateX(-20px)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], duration: 520 },
  spin: { frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(90deg)" }], duration: 640 },
  nudge: { frames: [{ transform: "translate(0, 0)" }, { transform: "translate(6px, -6px)", offset: 0.45 }, { transform: "translate(0, 0)" }], duration: 620 },
};

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(true);
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

const round = (n: number) => Math.round(n * 100) / 100;
const pt = (p: Pt) => `${round(p.x)} ${round(p.y)}`;
const distance = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
const towards = (from: Pt, to: Pt, length: number): Pt => {
  const total = distance(from, to) || 1;
  return { x: from.x + ((to.x - from.x) * length) / total, y: from.y + ((to.y - from.y) * length) / total };
};
const easeInOut = (p: number) => -(Math.cos(Math.PI * p) - 1) / 2;
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const inside = (p: Pt, r: Rect) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;

/** Polyline with rounded corners (quadratic joins), as an SVG path. */
function roundedPath(points: Pt[], radius: number) {
  const first = points[0];
  if (!first) return "";
  let d = `M ${pt(first)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1]!;
    const corner = points[i]!;
    const next = points[i + 1]!;
    const r = Math.min(radius, distance(prev, corner) / 2, distance(corner, next) / 2);
    d += ` L ${pt(towards(corner, prev, r))} Q ${pt(corner)} ${pt(towards(corner, next, r))}`;
  }
  const last = points[points.length - 1]!;
  d += ` L ${pt(last)}`;
  return d;
}

/** Points from the icon of card A to the icon of card B: straight across a row, straight down a column, or a serpentine through the aisle when the grid wraps. */
function routePoints(a: Rect, from: Pt, b: Rect, to: Pt, aisle: number | null): Pt[] {
  if (Math.abs(from.y - to.y) < 1 && b.left >= a.right) return [from, { x: a.right, y: from.y }, { x: b.left, y: to.y }, to];
  if (Math.abs(from.x - to.x) < 1 && b.top >= a.bottom) return [from, { x: from.x, y: a.bottom }, { x: to.x, y: b.top }, to];
  if (b.top >= a.bottom) {
    const midY = (a.bottom + b.top) / 2;
    const left = to.x < from.x;
    const exitX = left ? a.left : a.right;
    const aisleX = aisle ?? (left ? a.left - 12 : a.right + 12);
    return [from, { x: exitX, y: from.y }, { x: aisleX, y: from.y }, { x: aisleX, y: midY }, { x: to.x, y: midY }, { x: to.x, y: b.top }, to];
  }
  return [from, to];
}

function directPath(a: Pt, b: Pt) {
  const dx = b.x - a.x;
  return `M ${pt(a)} C ${pt({ x: a.x + dx / 2, y: a.y })} ${pt({ x: b.x - dx / 2, y: b.y })} ${pt(b)}`;
}

function MetricRoll({ value, reduced, className = "" }: { value: number; reduced: boolean; className?: string }) {
  const currentRef = React.useRef(null as HTMLSpanElement | null);
  const ghostRef = React.useRef(null as HTMLSpanElement | null);
  const previous = React.useRef(value);
  const [ghost, setGhost] = React.useState(null as number | null);

  React.useLayoutEffect(() => {
    const from = previous.current;
    previous.current = value;
    const node = currentRef.current;
    if (from === value || reduced || !node || typeof node.animate !== "function") return;
    setGhost(from);
    node.animate([{ transform: "translateY(90%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 460, easing: EASE });
  }, [value, reduced]);

  React.useLayoutEffect(() => {
    const node = ghostRef.current;
    if (ghost === null || !node || typeof node.animate !== "function") { if (ghost !== null) setGhost(null); return; }
    const out = node.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-90%)", opacity: 0 }], { duration: 460, easing: EASE, fill: "forwards" });
    out.onfinish = () => setGhost(null);
    return () => out.cancel();
  }, [ghost]);

  return (
    <span data-metric data-value={value} className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <span ref={currentRef} className="block">{value.toLocaleString("en-US")}</span>
      {ghost !== null && <span ref={ghostRef} aria-hidden="true" className="absolute inset-0 block">{ghost.toLocaleString("en-US")}</span>}
    </span>
  );
}

function DeliveredBadge({ className, reduced }: { className: string; reduced: boolean }) {
  const ref = React.useRef(null as HTMLSpanElement | null);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node || reduced || typeof node.animate !== "function") return;
    node.animate([
      { transform: "scale(0.4)", opacity: 0 },
      { transform: "scale(1.15)", opacity: 1, offset: 0.4 },
      { transform: "scale(1)", opacity: 1, offset: 0.55 },
      { transform: "scale(1)", opacity: 0.35, offset: 0.75 },
      { transform: "scale(1)", opacity: 1 },
    ], { duration: 700, easing: EASE });
  }, [reduced]);
  return (
    <span ref={ref} data-delivered aria-hidden="true" className={`absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full text-background ring-2 ring-card ${className}`}>
      <Check className="size-2.5" strokeWidth={3.5} />
    </span>
  );
}

export function FeatureFlowSection({
  features,
  activeIndex,
  defaultActiveIndex = 0,
  onActiveChange,
  onSelect,
  autoplay = false,
  playOnView = false,
  loop = false,
  interval = 1500,
  travelDuration = 1200,
  jumpDuration = 600,
  startDelay = 300,
  resumeDelay = 3000,
  metricStep = 1,
  eyebrow,
  heading,
  lead,
  direction = "auto",
  tone = "chart-2",
  className = "",
  ref,
  ...rest
}: FeatureFlowSectionProps) {
  const reduced = useReducedMotion();
  const headingId = React.useId();
  const count = features.length;
  const last = count - 1;
  const clamp = (index: number) => (count ? Math.min(last, Math.max(0, index)) : 0);
  const controlled = activeIndex !== undefined;
  const [localTarget, setLocalTarget] = React.useState(() => clamp(defaultActiveIndex));
  const target = clamp(activeIndex ?? localTarget);
  const [lit, setLit] = React.useState(() => (autoplay || playOnView ? -1 : clamp(activeIndex ?? defaultActiveIndex)));
  const [layout, setLayout] = React.useState("row" as FeatureFlowLayout);
  const [geometry, setGeometry] = React.useState(null as Geometry | null);
  const [arrivals, setArrivals] = React.useState([] as number[]);
  const [litSegments, setLitSegments] = React.useState([] as boolean[]);
  const [traveling, setTraveling] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [hovering, setHovering] = React.useState(false);
  const [inView, setInView] = React.useState(false);
  const [delivered, setDelivered] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");

  const sectionRef = React.useRef(null as HTMLElement | null);
  const gridRef = React.useRef(null as HTMLDivElement | null);
  const samplerRef = React.useRef(null as SVGPathElement | null);
  const particleRef = React.useRef(null as HTMLSpanElement | null);
  const cardRefs = React.useRef([] as (HTMLElement | null)[]);
  const tileRefs = React.useRef([] as (HTMLElement | null)[]);
  const iconRefs = React.useRef([] as (HTMLElement | null)[]);
  const trailRefs = React.useRef([] as (SVGPathElement | null)[]);
  const geometryRef = React.useRef(null as Geometry | null);
  const positionRef = React.useRef(null as Pt | null);
  const userRef = React.useRef(false);
  const teleportRef = React.useRef(false);
  const restedRef = React.useRef(false);
  const travelingRef = React.useRef(false);
  const travelRef = React.useRef(travelDuration);
  const litRef = React.useRef(lit);
  const featuresRef = React.useRef(features);
  const reducedRef = React.useRef(reduced);
  const resumeTimer = React.useRef(0);
  const frameRef = React.useRef(0);
  litRef.current = lit;
  featuresRef.current = features;
  reducedRef.current = reduced;

  const running = (autoplay || (playOnView && inView)) && !stopped && !hovering && count > 1;
  const toneClasses = TONE[tone];

  const setSection = (node: HTMLElement | null) => {
    sectionRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const go = React.useCallback((next: number, user: boolean) => {
    if (!count) return;
    const wrapped = Math.min(count - 1, Math.max(0, next));
    userRef.current = user;
    if (!controlled) setLocalTarget(wrapped);
    onActiveChange?.(wrapped);
  }, [count, controlled, onActiveChange]);

  const park = (index: number) => {
    const particle = particleRef.current;
    const port = geometryRef.current?.ports[index];
    if (!particle || !port) return;
    positionRef.current = port;
    particle.style.transform = `translate(${round(port.x - HEAD.x)}px, ${round(port.y - HEAD.y)}px) rotate(0deg)`;
    particle.style.opacity = "0";
    particle.dataset.depth = "back";
    particle.dataset.visible = "false";
  };

  const light = (index: number, rested: boolean) => {
    const feature = featuresRef.current[index];
    restedRef.current = rested;
    setLit(index);
    setArrivals((previous) => { const next = [...previous]; next[index] = (next[index] ?? 0) + 1; return next; });
    if (feature) setAnnounce(`${feature.title} active`);
    const icon = iconRefs.current[index];
    const motion = ICON_MOTION[feature?.iconMotion ?? "pulse"];
    if (icon && !reducedRef.current && typeof icon.animate === "function") icon.animate(motion.frames, { duration: motion.duration, easing: EASE });
  };

  const measure = React.useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const rects: Rect[] = [];
    const ports: Pt[] = [];
    const reaches: number[] = [];
    for (let i = 0; i < featuresRef.current.length; i++) {
      const card = cardRefs.current[i];
      const tile = tileRefs.current[i];
      if (!card || !tile) return;
      rects.push({ left: card.offsetLeft, top: card.offsetTop, right: card.offsetLeft + card.offsetWidth, bottom: card.offsetTop + card.offsetHeight });
      ports.push({ x: card.offsetLeft + tile.offsetLeft + tile.offsetWidth / 2, y: card.offsetTop + tile.offsetTop + tile.offsetHeight / 2 });
      reaches.push(tile.offsetWidth / 2);
    }
    const sampler = samplerRef.current;
    const segments: Segment[] = [];
    for (let i = 0; i < rects.length - 1; i++) {
      const a = rects[i]!;
      const b = rects[i + 1]!;
      const from = ports[i]!;
      const to = ports[i + 1]!;
      const leftNeighbour = rects.filter((r, k) => k !== i && Math.abs(r.top - a.top) < 2 && r.right <= a.left + 1).sort((p, q) => q.right - p.right)[0];
      const aisle = leftNeighbour ? (leftNeighbour.right + a.left) / 2 : null;
      const points = routePoints(a, from, b, to, aisle);
      const routed = points.length > 2;
      const exit = points[1] ?? to;
      const start = routed ? towards(from, exit, reaches[i] ?? 0) : from;
      const visible = roundedPath(routed ? points.slice(1, -1) : points, CORNER);
      let visibleLength = 0;
      if (sampler && typeof sampler.getTotalLength === "function") { sampler.setAttribute("d", visible); visibleLength = sampler.getTotalLength(); }
      segments.push({ full: roundedPath(routed ? [start, ...points.slice(1)] : [start, to], CORNER), visible, start, lead: routed ? distance(start, exit) : 0, visibleLength });
    }
    const next = { rects, ports, reaches, segments };
    geometryRef.current = next;
    setGeometry(next);
    if (!travelingRef.current && litRef.current >= 0) park(litRef.current);
  }, []);

  React.useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const apply = (width: number) => setLayout(direction === "row" ? "row" : direction === "column" ? "column" : width >= ROW_MIN ? "row" : width >= GRID_MIN ? "grid" : "column");
    apply(section.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => { for (const entry of entries) apply(entry.contentRect.width); });
    observer.observe(section);
    return () => observer.disconnect();
  }, [direction]);

  React.useLayoutEffect(() => {
    measure();
    const grid = gridRef.current;
    if (!grid || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(grid);
    for (const card of cardRefs.current) if (card) observer.observe(card);
    return () => observer.disconnect();
  }, [layout, count, measure]);

  React.useEffect(() => {
    if (!playOnView) return;
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting && entry.intersectionRatio >= 0.3) { setInView(true); observer.disconnect(); }
    }, { threshold: [0.3] });
    observer.observe(section);
    return () => observer.disconnect();
  }, [playOnView]);

  React.useLayoutEffect(() => {
    if (!count || lit === target) return;
    const user = userRef.current;
    userRef.current = false;
    if (lit < 0) { if (user) { park(target); light(target, false); } return; }
    if (teleportRef.current) { teleportRef.current = false; setLitSegments([]); setDelivered(false); park(target); light(target, false); return; }
    const geometry = geometryRef.current;
    const sampler = samplerRef.current;
    const particle = particleRef.current;
    const origin = geometry?.ports[lit];
    const to = geometry?.ports[target];
    const targetRect = geometry?.rects[target];
    if (reduced || !geometry || !sampler || !particle || !origin || !to || !targetRect || typeof sampler.getPointAtLength !== "function") { travelRef.current = 0; park(target); light(target, true); return; }
    const segment = !user && target === lit + 1 ? geometry.segments[lit] ?? null : null;
    const trail = segment ? trailRefs.current[lit] ?? null : null;
    const startedAtRest = particle.dataset.visible !== "true";
    const from = !startedAtRest && positionRef.current ? positionRef.current : segment ? segment.start : towards(origin, to, geometry.reaches[lit] ?? 0);
    sampler.setAttribute("d", segment ? segment.full : directPath(from, to));
    const length = sampler.getTotalLength();
    const duration = Math.max(1, segment ? travelDuration * Math.min(1.5, Math.max(0.55, length / 280)) : jumpDuration);
    travelRef.current = duration;
    travelingRef.current = true;
    setTraveling(true);
    particle.style.opacity = "1";
    particle.dataset.visible = "true";
    particle.dataset.depth = "front";
    if (startedAtRest && typeof particle.animate === "function") particle.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    const started = performance.now();
    const frame = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const at = (segment ? easeInOut(progress) : easeOut(progress)) * length;
      const point = sampler.getPointAtLength(at);
      const behind = sampler.getPointAtLength(Math.max(0, at - 3));
      const angle = at < 3 && length > 3 ? Math.atan2(sampler.getPointAtLength(3).y - point.y, sampler.getPointAtLength(3).x - point.x) : Math.atan2(point.y - behind.y, point.x - behind.x);
      particle.style.transform = `translate(${round(point.x - HEAD.x)}px, ${round(point.y - HEAD.y)}px) rotate(${round((angle * 180) / Math.PI)}deg)`;
      particle.dataset.depth = inside(point, targetRect) ? "back" : "front";
      positionRef.current = { x: point.x, y: point.y };
      if (trail && segment) trail.style.strokeDashoffset = String(round(segment.visibleLength - Math.min(segment.visibleLength, Math.max(0, at - segment.lead))));
      if (progress < 1) { frameRef.current = requestAnimationFrame(frame); return; }
      frameRef.current = 0;
      travelingRef.current = false;
      if (segment) setLitSegments((previous) => { const next = [...previous]; next[lit] = true; return next; });
      particle.style.opacity = "0";
      particle.dataset.visible = "false";
      setTraveling(false);
      light(target, true);
    };
    frameRef.current = requestAnimationFrame(frame);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); frameRef.current = 0; };
  }, [target, lit, reduced, count]);

  React.useEffect(() => {
    if (!running || traveling || (lit >= 0 && lit !== target)) return;
    let timer = 0;
    if (lit < 0) {
      timer = window.setTimeout(() => { park(target); light(target, false); }, startDelay);
    } else if (lit >= last) {
      if (!loop) return;
      timer = window.setTimeout(() => {
        setDelivered(true);
        timer = window.setTimeout(() => { teleportRef.current = true; go(0, false); }, 300);
      }, interval);
    } else {
      timer = window.setTimeout(() => go(lit + 1, false), reducedRef.current ? interval : restedRef.current ? Math.max(240, interval - travelRef.current) : 0);
    }
    return () => window.clearTimeout(timer);
  }, [running, traveling, lit, target, last, loop, interval, startDelay, go]);

  React.useEffect(() => () => { window.clearTimeout(resumeTimer.current); if (frameRef.current) cancelAnimationFrame(frameRef.current); }, []);

  const pause = () => { window.clearTimeout(resumeTimer.current); setHovering(true); };
  const scheduleResume = () => { window.clearTimeout(resumeTimer.current); resumeTimer.current = window.setTimeout(() => setHovering(false), resumeDelay); };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!count) return;
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (target + 1) % count;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (target - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next < 0) return;
    event.preventDefault();
    setStopped(true);
    go(next, true);
    cardRefs.current[next]?.focus();
  };

  const vertical = layout !== "column";

  return (
    <section
      ref={setSection}
      {...rest}
      data-slot="feature-flow-section"
      data-layout={layout}
      data-active={lit}
      data-target={target}
      data-playing={running ? "true" : "false"}
      data-traveling={traveling ? "true" : "false"}
      data-tone={tone}
      aria-labelledby={heading ? headingId : undefined}
      onPointerLeave={(event) => { rest.onPointerLeave?.(event); scheduleResume(); }}
      className={`w-full ${toneClasses.vars} ${className}`}
    >
      {(eyebrow || heading || lead) && (
        <div className="mb-8 max-w-[640px]">
          {eyebrow && <p data-eyebrow className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>}
          {heading && <h2 id={headingId} className="text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">{heading}</h2>}
          {lead && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-[16px]">{lead}</p>}
        </div>
      )}
      <div
        ref={gridRef}
        data-flow-grid
        onKeyDown={onKeyDown}
        onFocusCapture={pause}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleResume(); }}
        className={`relative grid ${GRID[layout]}`}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible">
          {geometry?.segments.map((segment, index) => (
            <g key={index} data-connector data-segment={index}>
              <path d={segment.visible} fill="none" strokeWidth={1.5} strokeLinecap="round" className="stroke-border" />
              <path
                ref={(node) => { trailRefs.current[index] = node; }}
                d={segment.visible}
                data-trail
                data-lit={litSegments[index] ? "true" : "false"}
                fill="none"
                strokeWidth={1.5}
                strokeLinecap="round"
                style={{ stroke: "var(--flow)", strokeDasharray: segment.visibleLength, strokeDashoffset: litSegments[index] ? 0 : segment.visibleLength }}
              />
            </g>
          ))}
          <path ref={samplerRef} data-sampler d="" fill="none" stroke="none" />
        </svg>
        <span
          ref={particleRef}
          data-particle
          data-depth="back"
          data-visible="false"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-1.5 w-6 rounded-full will-change-transform data-[depth=back]:z-0 data-[depth=front]:z-20"
          style={{ opacity: 0, transformOrigin: `${HEAD.x}px ${HEAD.y}px`, background: "linear-gradient(to right, transparent, var(--flow))" }}
        >
          <span className="absolute right-0 top-0 size-1.5 rounded-full" style={{ background: "var(--flow)", boxShadow: "0 0 6px var(--flow-glow)" }} />
        </span>
        {features.map((feature, index) => {
          const active = index === lit;
          const metricValue = feature.metric ? feature.metric.value + (arrivals[index] ?? 0) * metricStep : null;
          const shared = {
            "data-card": "",
            "data-index": index,
            "data-state": active ? "active" : "idle",
            "aria-current": active ? ("step" as const) : undefined,
            tabIndex: index === target ? 0 : -1,
            onPointerEnter: () => { pause(); if (index !== target) go(index, true); },
            onClick: () => { setStopped(true); if (index !== target) go(index, true); onSelect?.(index, feature); },
            className: `group relative z-10 w-full rounded-2xl bg-card text-left text-card-foreground shadow-sm ring-1 ring-border outline-none transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:-translate-y-1 data-[state=active]:shadow-xl data-[state=active]:shadow-foreground/10 ${toneClasses.ring} ${vertical ? `flex h-full flex-col items-start ${layout === "row" ? "p-6" : "p-5"}` : "flex items-center gap-4 p-4"}`,
          };
          const body = (
            <>
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent opacity-0 transition-opacity duration-500 group-data-[state=active]:opacity-100" />
              <span ref={(node) => { tileRefs.current[index] = node; }} data-tile className="relative size-9 shrink-0">
                <span className={`flex size-9 items-center justify-center overflow-hidden rounded-xl bg-muted text-foreground transition-colors duration-500 motion-reduce:transition-none ${toneClasses.tile}`}>
                  <span ref={(node) => { iconRefs.current[index] = node; }} data-icon className="flex [&>svg]:size-[18px]">{feature.icon}</span>
                </span>
                {delivered && index === last && <DeliveredBadge className={toneClasses.badge} reduced={reduced} />}
              </span>
              {vertical ? (
                <>
                  <span className="mt-4 block text-[15px] font-semibold leading-tight tracking-tight">{feature.title}</span>
                  <span className="mt-1.5 block text-[13px] leading-snug text-muted-foreground">{feature.description}</span>
                  {metricValue !== null && feature.metric && (
                    <span className="mt-auto flex items-baseline gap-1.5 pt-4">
                      <MetricRoll value={metricValue} reduced={reduced} className="text-[22px] font-semibold leading-none tabular-nums tracking-tight" />
                      <span className="text-xs text-muted-foreground">{feature.metric.label}</span>
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold leading-tight tracking-tight">{feature.title}</span>
                    <span className="mt-1 block text-[12px] leading-snug text-muted-foreground">{feature.description}</span>
                  </span>
                  {metricValue !== null && feature.metric && (
                    <span className="flex shrink-0 flex-col items-end">
                      <MetricRoll value={metricValue} reduced={reduced} className="text-[18px] font-semibold leading-none tabular-nums tracking-tight" />
                      <span className="mt-1 text-[10px] text-muted-foreground">{feature.metric.label}</span>
                    </span>
                  )}
                </>
              )}
            </>
          );
          return feature.href ? (
            <a key={feature.id} ref={(node) => { cardRefs.current[index] = node; }} href={feature.href} {...shared}>{body}</a>
          ) : (
            <button key={feature.id} ref={(node) => { cardRefs.current[index] = node; }} type="button" {...shared}>{body}</button>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>
    </section>
  );
}

export default FeatureFlowSection;
