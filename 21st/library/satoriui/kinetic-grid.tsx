"use client";

import { MotionConfigContext } from "motion/react";
import {
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
  useContext,
  type ComponentProps,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/**
 * "user" (the default) follows a surrounding <MotionConfig reducedMotion>,
 * then the visitor's "reduce motion" device setting. "always" and "never"
 * force the calm or the full version.
 */
export type ReducedMotion = "user" | "always" | "never";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// The prop wins, then MotionConfig, then the device setting. The device is
// read as "no" while server rendering, so hydration always matches.
function useShouldReduceMotion(mode: ReducedMotion = "user") {
  const device = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const config = useContext(MotionConfigContext).reducedMotion;
  if (mode !== "user") return mode === "always";
  if (config === "always" || config === "never") return config === "always";
  return device;
}


/**
 * Calls onChange(true) while `element` is on screen (or within 200px of it)
 * and the tab is showing, and onChange(false) otherwise, so an animation
 * loop can sleep while nobody can see it. Returns a function that stops
 * watching.
 */
function watchVisibility(element: Element, onChange: (visible: boolean) => void) {
  let onScreen = true;
  let last: boolean | null = null;
  const update = () => {
    const visible = onScreen && document.visibilityState === "visible";
    if (visible !== last) onChange((last = visible));
  };
  const observer =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          ([entry]) => {
            onScreen = entry.isIntersecting;
            update();
          },
          { rootMargin: "200px" },
        )
      : null;
  observer?.observe(element);
  document.addEventListener("visibilitychange", update);
  update();
  return () => {
    observer?.disconnect();
    document.removeEventListener("visibilitychange", update);
  };
}

interface Point {
  x: number;
  y: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  born: number;
}

// Sizes are tuned for a full-screen background. Smaller containers scale them
// down (see getMetrics) so a card shows the same grid, not a zoomed-in corner.
const CELL_SIZE = 55;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const DOT_SPACING = 28;
const RIPPLE_SPEED = 400; // px per second
const RIPPLE_WIDTH = 55;
const LERP_SPEED = 0.08;

const NODE_BASE_RADIUS   = 1.8;
const NODE_ACTIVE_RADIUS = 3.2;

/** Containers at least this tall (or wide) get the full-size grid. */
const REFERENCE_SIZE = 720;
const MIN_SCALE = 0.45;

interface Metrics {
  scale: number;
  cell: number;
  influence: number;
  warp: number;
  dotSpacing: number;
  rippleSpeed: number;
  rippleWidth: number;
  /** Node and glow sizes shrink more gently than distances. */
  nodeScale: number;
}

function getMetrics(w: number, h: number): Metrics {
  const scale = Math.min(1, Math.max(MIN_SCALE, Math.min(w, h) / REFERENCE_SIZE));
  return {
    scale,
    cell: CELL_SIZE * scale,
    influence: INFLUENCE_RADIUS * scale,
    warp: MAX_WARP * scale,
    dotSpacing: Math.max(14, DOT_SPACING * scale),
    rippleSpeed: RIPPLE_SPEED * scale,
    rippleWidth: RIPPLE_WIDTH * scale,
    nodeScale: 0.6 + 0.4 * scale,
  };
}

function lerpN(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpColor(
  base: { r: number; g: number; b: number; a: number },
  active: { r: number; g: number; b: number; a: number },
  t: number
): string {
  const r = Math.round(lerpN(base.r, active.r, t));
  const g = Math.round(lerpN(base.g, active.g, t));
  const b = Math.round(lerpN(base.b, active.b, t));
  const a = lerpN(base.a, active.a, t);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

type RGB = { r: number; g: number; b: number };

let colorProbe: CanvasRenderingContext2D | null | undefined;

/**
 * Any CSS colour the browser understands (rgb, hex, oklch, color-mix …) as
 * RGB, by painting one pixel and reading it back. Theme tokens are often
 * oklch, which canvas gradients and lerps cannot use directly.
 */
function toRgb(css: string): RGB {
  if (colorProbe === undefined) {
    colorProbe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  }
  if (!colorProbe || !css) return { r: 128, g: 128, b: 128 };
  colorProbe.clearRect(0, 0, 1, 1);
  colorProbe.fillStyle = "#808080";
  colorProbe.fillStyle = css;
  colorProbe.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorProbe.getImageData(0, 0, 1, 1).data;
  return { r, g, b };
}

/**
 * The grid invites rapid clicking (each click is a ripple), which the browser
 * reads as a double or triple click and answers by selecting text. Cancel
 * that, but leave drag-selection and form fields alone.
 */
function preventMultiClickSelect(e: ReactMouseEvent) {
  if (e.detail < 2) return;
  const target = e.target as HTMLElement;
  if (target.closest("input, textarea, select, [contenteditable='true']")) return;
  e.preventDefault();
}

interface KineticGridProps extends Omit<ComponentProps<"div">, "color"> {
  /**
   * Content shown over the grid. It fills the grid, so lay it out yourself, for example
   * with flex centring.
   */
  children?: ReactNode;
  /**
   * Classes for the wrapper. The grid fills it, so give it a height. Its background shows
   * through the grid.
   */
  className?: string;
  /**
   * Colour of the lines and dots, as any CSS colour, including a theme variable. They are
   * drawn faintly, so pick the colour you would use for text on this background.
   * @default "currentColor"
   */
  color?: string;
  /**
   * Colour of the glow under the pointer and of the click ripples, as any CSS colour.
   * @default "var(--primary)"
   */
  accentColor?: string;
  /**
   * "user" follows a surrounding MotionConfig, then the visitor's reduce-motion setting.
   * "always" and "never" force the calm or the full version.
   */
  reducedMotion?: ReducedMotion;
}

export default function KineticGrid({
  children,
  className,
  color = "currentColor",
  accentColor = "var(--primary)",
  reducedMotion = "user",
  ref,
  onMouseDown,
  ...props
}: KineticGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef   = useRef<HTMLDivElement>(null);
  const baseRef   = useRef<HTMLSpanElement>(null);
  const accentRef = useRef<HTMLSpanElement>(null);
  const paletteRef = useRef<{ key: string; base: RGB; accent: RGB } | null>(null);

  const mouseRef       = useRef<Point>({ x: -9999, y: -9999 });
  const targetMouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const ripplesRef     = useRef<Ripple[]>([]);
  const rafRef         = useRef<number>(0);
  const sizeRef        = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const dprRef         = useRef(1);
  const slotRef        = useRef<HTMLDivElement>(null);
  // Reduced motion: the grid still bends under the pointer, but it tracks it
  // directly instead of easing after it, and clicks send out no ripples.
  const reduce = useShouldReduceMotion(reducedMotion);

  const getWarpedPoint = useCallback(
    (
      gx: number,
      gy: number,
      col: number,
      row: number,
      mouse: Point,
      ripples: Ripple[],
      cols: number,
      rows: number,
      m: Metrics
    ): { pt: Point; proximity: number } => {
      // Edge pin — smoothly locks boundary rows/cols in place
      const edgeMargin = 1.5;
      const colPin = Math.min(col / edgeMargin, (cols - 1 - col) / edgeMargin, 1);
      const rowPin = Math.min(row / edgeMargin, (rows - 1 - row) / edgeMargin, 1);
      const pinFactor = colPin * colPin * rowPin * rowPin;

      const dx   = gx - mouse.x;
      const dy   = gy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const proximity = Math.max(0, 1 - dist / m.influence) * pinFactor;

      // Ripple displacement
      let rx = 0, ry = 0;
      for (const r of ripples) {
        const rdx   = gx - r.x;
        const rdy   = gy - r.y;
        const rdist = Math.sqrt(rdx * rdx + rdy * rdy);
        const waveWidth = m.rippleWidth;
        const diff = rdist - r.radius;
        if (Math.abs(diff) < waveWidth) {
          const strength = (1 - Math.abs(diff) / waveWidth) * r.opacity * 18 * m.scale * pinFactor;
          const angle    = Math.atan2(rdy, rdx);
          const sign     = diff < 0 ? -1 : 1;
          rx += Math.cos(angle) * strength * sign * -1;
          ry += Math.sin(angle) * strength * sign * -1;
        }
      }

      // Cursor warp with bell falloff
      if (dist < m.influence && dist > 0 && pinFactor > 0) {
        const t     = dist / m.influence;
        const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / (60 * m.scale));
        const warpAmt = eased * m.warp * pinFactor;
        const angle   = Math.atan2(dy, dx);
        return {
          pt: {
            x: gx - Math.cos(angle) * warpAmt + rx,
            y: gy - Math.sin(angle) * warpAmt + ry,
          },
          proximity,
        };
      }

      return { pt: { x: gx + rx, y: gy + ry }, proximity };
    },
    []
  );

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w: W, h: H } = sizeRef.current;
      const mouse   = mouseRef.current;
      const ripples = ripplesRef.current;

      // Both colours may be CSS variables or currentColor, so they are read
      // back from two hidden spans every frame. getComputedStyle is cheap when
      // nothing changed, and the colours are only re-parsed when they did (a
      // dark-mode toggle, a different design system around the grid).
      const baseCss = baseRef.current ? getComputedStyle(baseRef.current).color : "";
      const accentCss = accentRef.current ? getComputedStyle(accentRef.current).color : baseCss;
      const key = `${baseCss}|${accentCss}`;
      if (paletteRef.current?.key !== key) {
        paletteRef.current = { key, base: toRgb(baseCss), accent: toRgb(accentCss) };
      }
      const { base, accent } = paletteRef.current;

      // The canvas stays transparent: the wrapper's background shows through.
      const theme = {
        dot: `rgba(${base.r},${base.g},${base.b},0.07)`,
        lineBase: { ...base, a: 0.1 },
        nodeBase: { ...base, a: 0.2 },
        lineActive: { ...accent, a: 0.85 },
        nodeActive: { ...accent, a: 1 },
        glow: `${accent.r},${accent.g},${accent.b}`,
        ripple: `${accent.r},${accent.g},${accent.b}`,
      };

      const m = getMetrics(W, H);

      // Draw in CSS pixels; the backing store is scaled for sharp lines.
      ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Static background dot texture
      ctx.fillStyle = theme.dot;
      for (let x = m.dotSpacing / 2; x < W; x += m.dotSpacing) {
        for (let y = m.dotSpacing / 2; y < H; y += m.dotSpacing) {
          ctx.beginPath();
          ctx.arc(x, y, 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r   = ripples[i];
        const age = (now - r.born) / 1000;
        r.radius = Math.max(0, age * m.rippleSpeed);
        r.opacity = Math.max(0, 1 - age * 1.2);
        if (r.opacity <= 0) ripples.splice(i, 1);
      }

      // Build warped grid
      const cols = Math.max(2, Math.ceil(W / m.cell)) + 1;
      const rows = Math.max(2, Math.ceil(H / m.cell)) + 1;
      const cellW = W / (cols - 1);
      const cellH = H / (rows - 1);
      
      const pts: Point[][]   = [];
      const prox: number[][] = [];

      for (let row = 0; row < rows; row++) {
        pts[row]  = [];
        prox[row] = [];
        for (let col = 0; col < cols; col++) {
          const { pt, proximity } = getWarpedPoint(
            col * cellW, row * cellH, col, row, mouse, ripples, cols, rows, m
          );
          pts[row][col]  = pt;
          prox[row][col] = proximity;
        }
      }

      // Grid lines
      const drawSeg = (p1: Point, p2: Point, pr1: number, pr2: number) => {
        const avg = (pr1 + pr2) / 2;
        const t   = avg * avg * (3 - 2 * avg); // smoothstep
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = lerpColor(theme.lineBase, theme.lineActive, t);
        ctx.lineWidth   = lerpN(0.8, 1.5, t);
        ctx.stroke();
      };

      ctx.lineCap = "butt";

      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols - 1; col++)
          drawSeg(pts[row][col], pts[row][col + 1], prox[row][col], prox[row][col + 1]);

      for (let col = 0; col < cols; col++)
        for (let row = 0; row < rows - 1; row++)
          drawSeg(pts[row][col], pts[row + 1][col], prox[row][col], prox[row + 1][col]);

      // Intersection nodes
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const p  = pts[row][col];
          const pr = prox[row][col];
          const t  = pr * pr * (3 - 2 * pr); // smoothstep
          const r  = lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t) * m.nodeScale;

          // Outer glow ring for active nodes
          if (t > 0.3) {
            const glowR = r + lerpN(0, 6, (t - 0.3) / 0.7) * m.nodeScale;
            const grd = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, glowR);
            grd.addColorStop(0, `rgba(${theme.glow},${(t * 0.30).toFixed(3)})`);
            grd.addColorStop(1, `rgba(${theme.glow},0)`);
            ctx.beginPath();
            ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();
          }

          // Node fill
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = lerpColor(theme.nodeBase, theme.nodeActive, t);
          ctx.fill();
        }
      }

      // Ripple rings
      for (const r of ripples) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${theme.ripple},${(r.opacity * 0.28).toFixed(3)})`;
        ctx.lineWidth   = 1.5;
        ctx.stroke();
      }
    },
    [getWarpedPoint]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap   = wrapRef.current;
    if (!canvas || !wrap) return;

    function animate(now: number) {
      const m = mouseRef.current;
      const t = targetMouseRef.current;

      const speed = reduce ? 1 : LERP_SPEED;
      m.x = lerpN(m.x, t.x, speed);
      m.y = lerpN(m.y, t.y, speed);

      draw(now);
      rafRef.current = requestAnimationFrame(animate);
    }

    // A wrapper taller than the screen (a page background) gets a canvas one
    // screen tall that sticks to the viewport while the wrapper scrolls. A
    // shorter one (a hero, a card) gets a canvas exactly its size, pinned to
    // it, so the grid never slides around inside the box. Layout size, not
    // the on-screen rect, so a scaled-down parent (a thumbnail) still gets a
    // canvas that fills it.
    const setSize = () => {
      const tall = wrap.offsetHeight > window.innerHeight;
      const w = Math.max(1, wrap.offsetWidth);
      const h = Math.max(1, tall ? window.innerHeight : wrap.offsetHeight);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (slotRef.current) slotRef.current.style.position = tall ? "sticky" : "absolute";
      canvas.width  = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width  = `${w}px`;
      canvas.style.height = `${h}px`;
      sizeRef.current = { w, h };
      dprRef.current = dpr;
    };

    setSize();
    window.addEventListener("resize", setSize);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(setSize) : null;
    observer?.observe(wrap);

    // Pointer coordinates are converted to canvas space so the grid works as a
    // contained section background as well as a full-page one, including
    // inside a CSS-scaled parent.
    const toLocal = (e: MouseEvent): Point => {
      const r = canvas.getBoundingClientRect();
      const sx = r.width / sizeRef.current.w || 1;
      const sy = r.height / sizeRef.current.h || 1;
      return { x: (e.clientX - r.left) / sx, y: (e.clientY - r.top) / sy };
    };

    const onMouseMove = (e: MouseEvent) => {
      targetMouseRef.current = toLocal(e);
    };

    const onClick = (e: MouseEvent) => {
      if (reduce) return;
      const { x, y } = toLocal(e);
      // Only clicks on the grid itself, not anywhere else on the page.
      const { w, h } = sizeRef.current;
      if (x < 0 || y < 0 || x > w || y > h) return;
      ripplesRef.current.push({
        x, y,
        radius: 0, opacity: 1,
        born: performance.now(),
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("click", onClick);

    // The loop runs only while the grid can be seen: scrolled away or in a
    // hidden tab it stops drawing, and picks up again where it was.
    const stopWatching = watchVisibility(wrap, (visible) => {
      if (visible && !rafRef.current) {
        rafRef.current = requestAnimationFrame(animate);
      } else if (!visible && rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    });

    return () => {
      stopWatching();
      window.removeEventListener("resize", setSize);
      observer?.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [draw, reduce]);

  return (
    <div
      ref={(node) => {
        wrapRef.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      onMouseDown={(e) => {
        preventMultiClickSelect(e);
        onMouseDown?.(e);
      }}
      className={cn("relative w-full overflow-clip", className)}
      {...props}
    >
      {/* Resolve color and accentColor, which may be variables, for the canvas. */}
      <span ref={baseRef} hidden style={{ color }} />
      <span ref={accentRef} hidden style={{ color: accentColor }} />
      {/* Zero-height slot: sticky (pinned to the viewport) when the wrapper is
          taller than the screen, absolute (pinned to the wrapper) otherwise;
          setSize decides. overflow-clip (not hidden) keeps sticky working. */}
      <div ref={slotRef} className="sticky inset-x-0 top-0 z-0 h-0 pointer-events-none">
        <canvas ref={canvasRef} aria-hidden="true" className="block" />
      </div>

      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}