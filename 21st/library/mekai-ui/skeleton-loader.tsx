"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

type Shimmer = {
  root: RefObject<HTMLElement | null>;
  /** Seconds for one sweep. */
  duration: number;
  base: string;
  highlight: string;
  angle: number;
};

const DEFAULT_DURATION = 1.6;
const DEFAULT_BASE = "#211d1a";
const DEFAULT_HIGHLIGHT = "#4a3b32";
const DEFAULT_ANGLE = 105;
/** The gradient image is never smaller than this, so its soft edges stay out of small shapes. */
const MIN_IMAGE = 520;

const ShimmerContext = createContext<Shimmer | null>(null);

/**
 * Runs the sweep on one shape. Every shape paints a slice of the same gradient, aligned to the group's
 * top left corner, and every animation starts at time zero of the document clock. The result reads as a
 * single band of light passing over all of them, even for shapes that mount later.
 */
function useSweep(ref: RefObject<HTMLElement | null>) {
  const shimmer = useContext(ShimmerContext);
  const root = shimmer?.root;
  const duration = shimmer?.duration ?? DEFAULT_DURATION;
  const highlight = shimmer?.highlight ?? DEFAULT_HIGHLIGHT;
  const angle = shimmer?.angle ?? DEFAULT_ANGLE;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    const shape = el;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sweep: Animation | null = null;
    let visible = true;
    let placed = "";

    function stop() {
      sweep?.cancel();
      sweep = null;
      placed = "";
      shape.style.backgroundImage = "none";
    }

    function start() {
      if (!visible || reduced.matches) {
        stop();
        return;
      }
      const box = (root?.current ?? shape).getBoundingClientRect();
      const own = shape.getBoundingClientRect();
      if (own.width === 0 || own.height === 0) {
        stop();
        return;
      }
      const left = own.left - box.left;
      const top = own.top - box.top;
      const key = `${box.width}|${box.height}|${left}|${top}`;
      if (sweep && key === placed) return;
      sweep?.cancel();
      placed = key;

      const width = Math.max(box.width, MIN_IMAGE);
      const height = Math.max(box.height, MIN_IMAGE);
      const band = Math.min(width * 0.3, 240);
      shape.style.backgroundImage = `linear-gradient(${angle}deg, transparent calc(50% - ${band}px), ${highlight} 50%, transparent calc(50% + ${band}px))`;
      shape.style.backgroundSize = `${width}px ${height}px`;
      sweep = shape.animate(
        [{ backgroundPosition: `${-width - left}px ${-top}px` }, { backgroundPosition: `${box.width - left}px ${-top}px` }],
        { duration: duration * 1000, iterations: Infinity, easing: "linear" },
      );
      sweep.startTime = 0;
    }

    const resize = new ResizeObserver(start);
    resize.observe(shape);
    if (root?.current) resize.observe(root.current);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    view.observe(shape);
    reduced.addEventListener("change", start);

    return () => {
      resize.disconnect();
      view.disconnect();
      reduced.removeEventListener("change", start);
      sweep?.cancel();
    };
  }, [ref, root, duration, highlight, angle]);
}

export type SkeletonShape = "rect" | "text" | "circle" | "pill";

export type SkeletonProps = {
  /** Sets the default size and corners. */
  shape?: SkeletonShape;
  width?: number | string;
  height?: number | string;
  /** Width and height together, handy for circles. */
  size?: number | string;
  /** Corner radius. */
  radius?: number | string;
  className?: string;
  style?: CSSProperties;
};

const SHAPES: Record<SkeletonShape, { width: number | string; height: number | string; borderRadius: number | string }> = {
  rect: { width: "100%", height: 96, borderRadius: 14 },
  text: { width: "100%", height: 12, borderRadius: 6 },
  circle: { width: 40, height: 40, borderRadius: "50%" },
  pill: { width: 96, height: 28, borderRadius: 999 },
};

/** One placeholder shape. Inside a SkeletonLoader it shares the shimmer with every other shape. */
export function Skeleton({ shape = "rect", width, height, size, radius, className = "", style }: SkeletonProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shimmer = useContext(ShimmerContext);
  useSweep(ref);
  const preset = SHAPES[shape];
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
      style={{
        width: width ?? size ?? preset.width,
        height: height ?? size ?? preset.height,
        borderRadius: radius ?? preset.borderRadius,
        backgroundColor: shimmer?.base ?? DEFAULT_BASE,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
    />
  );
}

export type SkeletonTextProps = {
  lines?: number;
  /** Width of the last line, so the block reads as a paragraph. */
  lastLineWidth?: number | string;
  /** Height of each line in pixels. */
  lineHeight?: number;
  /** Space between lines in pixels. */
  gap?: number;
  className?: string;
};

const LINE_WIDTHS = ["100%", "94%", "98%", "91%"];

/** A paragraph of text lines with slightly uneven widths. */
export function SkeletonText({ lines = 3, lastLineWidth = "62%", lineHeight = 12, gap = 10, className = "" }: SkeletonTextProps) {
  return (
    <span className={`flex w-full flex-col ${className}`} style={{ gap }}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          shape="text"
          height={lineHeight}
          width={i === lines - 1 && lines > 1 ? lastLineWidth : LINE_WIDTHS[i % LINE_WIDTHS.length]}
        />
      ))}
    </span>
  );
}

export type SkeletonLoaderProps = {
  /** True shows the skeleton, false cross-fades into the children. */
  loading: boolean;
  /** Skeleton shapes laid out like the content that replaces them. */
  fallback: ReactNode;
  /** The real content. Rendered only once loading is false. */
  children?: ReactNode;
  /** Seconds for one sweep of the shimmer. */
  duration?: number;
  /** Fill of the shapes. */
  baseColor?: string;
  /** Color of the band of light. */
  highlightColor?: string;
  /** Direction of the band, in degrees. */
  angle?: number;
  /** Seconds for the cross-fade into the content. */
  fade?: number;
  /** Announced to screen readers while loading. */
  label?: string;
  className?: string;
};

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Holds a group of skeleton shapes on one shimmer and cross-fades them into the real content when it arrives. */
export function SkeletonLoader({
  loading,
  fallback,
  children,
  duration = DEFAULT_DURATION,
  baseColor = DEFAULT_BASE,
  highlightColor = DEFAULT_HIGHLIGHT,
  angle = DEFAULT_ANGLE,
  fade = 0.45,
  label = "Loading",
  className = "",
}: SkeletonLoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skeletonRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  // The skeleton stays on top for the length of the fade after loading ends.
  const [leaving, setLeaving] = useState(false);
  const [wasLoading, setWasLoading] = useState(loading);
  if (wasLoading !== loading) {
    setWasLoading(loading);
    setLeaving(!loading);
  }

  const shimmer = useMemo<Shimmer>(
    () => ({ root: rootRef, duration, base: baseColor, highlight: highlightColor, angle }),
    [duration, baseColor, highlightColor, angle],
  );

  // Cross-fade, and ease the height from the skeleton's to the content's so nothing below jumps.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const skeleton = skeletonRef.current;
    const content = contentRef.current;
    if (!leaving || !root || !skeleton || !content) return;
    const ms = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : fade * 1000;
    const from = skeleton.offsetHeight;
    const to = content.offsetHeight;
    const running = [
      skeleton.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * 0.8, easing: "ease-out", fill: "forwards" }),
      content.animate(
        [
          { opacity: 0, filter: "blur(6px)", transform: "translateY(6px)" },
          { opacity: 1, filter: "blur(0)", transform: "none" },
        ],
        { duration: ms, easing: EASE_OUT },
      ),
    ];
    if (from !== to) {
      root.style.overflow = "hidden";
      running.push(root.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: ms, easing: EASE_OUT }));
    }
    let active = true;
    Promise.all(running.map((a) => a.finished)).then(
      () => {
        if (active) setLeaving(false);
      },
      () => {},
    );
    return () => {
      active = false;
      running.forEach((a) => a.cancel());
      root.style.overflow = "";
    };
  }, [leaving, fade]);

  // Loading again: the skeleton fades back in.
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (loading && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      skeletonRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fade * 500, easing: "ease-out" });
    }
  }, [loading, fade]);

  return (
    <div ref={rootRef} aria-busy={loading} className={`relative ${className}`}>
      <ShimmerContext.Provider value={shimmer}>
        {loading || leaving ? (
          <div ref={skeletonRef} aria-hidden="true" className={loading ? undefined : "pointer-events-none absolute inset-x-0 top-0"}>
            {fallback}
          </div>
        ) : null}
      </ShimmerContext.Provider>
      {loading ? (
        <span role="status" className="sr-only">
          {label}
        </span>
      ) : (
        <div ref={contentRef}>{children}</div>
      )}
    </div>
  );
}
