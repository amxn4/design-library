"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Liro System · SignalGrid. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const AMBIENT = {
  /** Never draw a canvas denser than this, whatever the screen reports. */
  maxDpr: 2,
  /** Frame-time ceiling in ms; a slower tab is clamped rather than jumping. */
  maxStep: 50,
  /** How much of the effect a coarse pointer (phone, tablet) gets, 0 to 1. */
  touchScale: 0.6,
} as const;

/* ==========================================================================
   useAmbientMotion — the gate every Creative component runs behind.

     const { active, reduced, coarse } = useAmbientMotion(ref);

   An effect that animates on its own should only spend frames when someone
   can see it. This answers that once, so no component re-derives it:

     active   on screen, tab visible, and motion allowed — run the loop
     reduced  the reader asked for less motion — draw the calm version
     coarse   the main pointer is a finger — no hover, scale the effect down

   The three are separate on purpose. Reduced motion is not "off": the
   component still draws, it just holds still. Coarse is not "mobile": a
   touchscreen laptop with a mouse is fine.
   ========================================================================== */

interface AmbientMotion {
  /** On screen, tab visible, and motion allowed. */
  active: boolean;
  /** prefers-reduced-motion: reduce. */
  reduced: boolean;
  /** The primary pointer is coarse (a finger). */
  coarse: boolean;
}

function useMedia(query: string): boolean {
  const [match, setMatch] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

function useAmbientMotion(ref: React.RefObject<Element | null>): AmbientMotion {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const coarse = useMedia("(pointer: coarse)");
  const [visible, setVisible] = React.useState(true);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const on = () => setVisible(document.visibilityState !== "hidden");
    on();
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return { active: inView && visible && !reduced, reduced, coarse };
}

/* ======================================================= signal-grid == */

/* ==========================================================================
   Signal Grid

   A dot grid that carries signals. Move across it and pulses leave the
   nearest point and travel the grid lines, lighting each dot they pass;
   tap and four go out at once. Left alone, a few drift in from the edges.

     <SignalGrid className="h-[520px]">
       <YourHero />
     </SignalGrid>

   The decisions inside it:

     Signals travel, they don't follow. A glow pinned under the cursor is
     the first thing every grid background does. Here movement *sends*
     something, which keeps going after the pointer stops — the grid looks
     like it is doing work, not tracking a mouse.

     It only spends frames when it can be seen. Off screen or in a hidden
     tab the loop stops; it picks up where it left off on return.

     Reduced motion gets a still grid, drawn once, not a blank box. A
     finger gets taps instead of hover and a lighter ambient load.

     Colour comes from the page. Dots use the text colour, signals use a
     class you pass, and both are re-read when the theme changes, so it is
     right in light and dark with no props.
   ========================================================================== */

export interface SignalGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Distance between dots, in px. Default 28. */
  spacing?: number;
  /** Signals that drift in on their own, per second. 0 for none. Default 0.8. */
  ambient?: number;
  /** Most signals on the grid at once. Default 28. */
  maxPulses?: number;
  /** Grid points a signal crosses per second. Default 11. */
  speed?: number;
  /** Colour class for the signals, read as `color`. Default blue. */
  signalClassName?: string;
  /** Fade the grid out toward the edges. Default true. */
  fade?: boolean;
  /** Send signals from pointer movement and taps. Default true. */
  interactive?: boolean;
}

type Pulse = {
  /** The grid point it left, and where it is heading. */
  i: number;
  j: number;
  di: number;
  dj: number;
  /** 0 to 1 along the current segment. */
  p: number;
  /** Segments still to travel. */
  hops: number;
  /** The last few points it passed, oldest first. */
  trail: Array<[number, number]>;
};

const TRAIL = 3;
const DIRS: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export const SignalGrid = React.forwardRef<HTMLDivElement, SignalGridProps>(function SignalGrid(
  {
    spacing = 28,
    ambient = 0.8,
    maxPulses = 28,
    speed = 11,
    signalClassName = "text-blue-500 dark:text-blue-400",
    fade = true,
    interactive = true,
    className,
    style,
    children,
    ...rest
  },
  forwarded,
) {
  const root = React.useRef<HTMLDivElement | null>(null);
  const canvas = React.useRef<HTMLCanvasElement | null>(null);
  const swatch = React.useRef<HTMLSpanElement | null>(null);
  const { active, reduced, coarse } = useAmbientMotion(root);

  const setRoot = React.useCallback(
    (el: HTMLDivElement | null) => {
      root.current = el;
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );

  /* Everything the loop reads lives here, so effects never restart it to
     pass a new value. */
  const s = React.useRef({
    w: 0, h: 0, dpr: 1, cols: 0, rows: 0, ox: 0, oy: 0,
    energy: new Float32Array(0),
    pulses: [] as Pulse[],
    pointer: null as null | { x: number; y: number },
    travel: 0,
    last: null as null | { x: number; y: number },
    spawnDebt: 0,
    dot: "#888",
    signal: "#3b82f6",
    draw: () => {},
  });

  const opts = React.useRef({ spacing, ambient, maxPulses, speed, coarse, reduced });
  opts.current = { spacing, ambient, maxPulses, speed, coarse, reduced };

  /* ---------------------------------------------------------- colours -- */
  React.useEffect(() => {
    const read = () => {
      if (root.current) s.current.dot = getComputedStyle(root.current).color;
      if (swatch.current) s.current.signal = getComputedStyle(swatch.current).color;
      s.current.draw();
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener("change", read);
    return () => {
      mo.disconnect();
      mq?.removeEventListener("change", read);
    };
  }, [signalClassName]);

  /* ------------------------------------------------------------- size -- */
  React.useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const fit = () => {
      const st = s.current;
      const sp = opts.current.spacing;
      st.w = el.clientWidth;
      st.h = el.clientHeight;
      st.dpr = Math.min(window.devicePixelRatio || 1, AMBIENT.maxDpr);
      cv.width = Math.max(1, Math.round(st.w * st.dpr));
      cv.height = Math.max(1, Math.round(st.h * st.dpr));
      st.cols = Math.floor(st.w / sp) + 1;
      st.rows = Math.floor(st.h / sp) + 1;
      st.ox = (st.w - (st.cols - 1) * sp) / 2;
      st.oy = (st.h - (st.rows - 1) * sp) / 2;
      st.energy = new Float32Array(st.cols * st.rows);
      st.pulses = [];
      st.draw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spacing]);

  /* ----------------------------------------------------------- render -- */
  React.useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const st = s.current;

    const at = (i: number, j: number): [number, number] => {
      const sp = opts.current.spacing;
      return [st.ox + i * sp, st.oy + j * sp];
    };

    st.draw = () => {
      const { w, h, cols, rows, energy, pulses, pointer } = st;
      const sp = opts.current.spacing;
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* The resting grid, one path. */
      ctx.fillStyle = st.dot;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = st.ox + i * sp;
          const y = st.oy + j * sp;
          ctx.moveTo(x + 1.1, y);
          ctx.arc(x, y, 1.1, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      /* Dots near the pointer lift a little — the grid noticing you. */
      if (pointer && !opts.current.reduced) {
        const R = sp * 4;
        const i0 = Math.max(0, Math.floor((pointer.x - st.ox - R) / sp));
        const i1 = Math.min(cols - 1, Math.ceil((pointer.x - st.ox + R) / sp));
        const j0 = Math.max(0, Math.floor((pointer.y - st.oy - R) / sp));
        const j1 = Math.min(rows - 1, Math.ceil((pointer.y - st.oy + R) / sp));
        for (let j = j0; j <= j1; j++) {
          for (let i = i0; i <= i1; i++) {
            const [x, y] = at(i, j);
            const d = Math.hypot(x - pointer.x, y - pointer.y);
            if (d >= R) continue;
            const k = 1 - d / R;
            ctx.globalAlpha = 0.2 + k * k * 0.45;
            ctx.beginPath();
            ctx.arc(x, y, 1.1 + k * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      /* Points a signal has crossed, cooling off. */
      ctx.fillStyle = st.signal;
      for (let n = 0; n < energy.length; n++) {
        const e = energy[n];
        if (e < 0.02) continue;
        const [x, y] = at(n % cols, Math.floor(n / cols));
        ctx.globalAlpha = e * 0.18;
        ctx.beginPath();
        ctx.arc(x, y, 3 + e * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, 0.25 + e);
        ctx.beginPath();
        ctx.arc(x, y, 1.2 + e * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      /* The signals: a fading tail along the points they passed, a head. */
      ctx.strokeStyle = st.signal;
      ctx.lineCap = "round";
      ctx.lineWidth = 1.5;
      for (const pl of pulses) {
        const [fx, fy] = at(pl.i, pl.j);
        const [tx, ty] = at(pl.i + pl.di, pl.j + pl.dj);
        const hx = fx + (tx - fx) * pl.p;
        const hy = fy + (ty - fy) * pl.p;
        const pts = [...pl.trail.map(([a, b]) => at(a, b)), [fx, fy] as [number, number], [hx, hy] as [number, number]];
        for (let k = 1; k < pts.length; k++) {
          ctx.globalAlpha = (k / (pts.length - 1)) ** 1.6 * 0.95;
          ctx.beginPath();
          ctx.moveTo(pts[k - 1][0], pts[k - 1][1]);
          ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = st.signal;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(hx, hy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    st.draw();
  }, []);

  /* ------------------------------------------------------------- loop -- */
  React.useEffect(() => {
    if (!active) {
      s.current.draw();
      return;
    }
    const st = s.current;
    let raf = 0;
    let then = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - then, AMBIENT.maxStep) / 1000;
      then = now;
      const o = opts.current;
      const scale = o.coarse ? AMBIENT.touchScale : 1;

      /* Ambient signals come in from an edge, heading inward. */
      if (o.ambient > 0) {
        st.spawnDebt += dt * o.ambient * scale;
        while (st.spawnDebt >= 1) {
          st.spawnDebt -= 1;
          spawnFromEdge(st, o.maxPulses * scale);
        }
      }

      /* Advance. */
      const keep: Pulse[] = [];
      for (const pl of st.pulses) {
        pl.p += dt * o.speed;
        while (pl.p >= 1 && pl.hops > 0) {
          pl.p -= 1;
          pl.trail.push([pl.i, pl.j]);
          if (pl.trail.length > TRAIL) pl.trail.shift();
          pl.i += pl.di;
          pl.j += pl.dj;
          const n = pl.j * st.cols + pl.i;
          st.energy[n] = Math.min(1, st.energy[n] + 0.85);
          pl.hops -= 1;
          turn(pl);
          if (!inside(st, pl.i + pl.di, pl.j + pl.dj)) pl.hops = 0;
        }
        if (pl.hops > 0) keep.push(pl);
      }
      st.pulses = keep;

      /* Cool every crossed point. */
      const cool = Math.exp(-dt * 2.4);
      for (let n = 0; n < st.energy.length; n++) st.energy[n] *= cool;

      st.draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  /* ---------------------------------------------------------- pointer -- */
  React.useEffect(() => {
    const el = root.current;
    if (!el || !interactive) return;
    const st = s.current;

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const nearest = (x: number, y: number): [number, number] => {
      const sp = opts.current.spacing;
      return [
        clamp(Math.round((x - st.ox) / sp), 0, st.cols - 1),
        clamp(Math.round((y - st.oy) / sp), 0, st.rows - 1),
      ];
    };

    const move = (e: PointerEvent) => {
      if (opts.current.reduced) return;
      const pt = local(e);
      if (e.pointerType !== "touch") st.pointer = pt;
      if (st.last) {
        const dx = pt.x - st.last.x;
        const dy = pt.y - st.last.y;
        st.travel += Math.hypot(dx, dy);
        const every = opts.current.spacing * 2.2;
        if (st.travel >= every) {
          st.travel = 0;
          const [i, j] = nearest(pt.x, pt.y);
          const along: [number, number] = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dy) || 1];
          const cap = opts.current.maxPulses * (opts.current.coarse ? AMBIENT.touchScale : 1);
          send(st, i, j, along, 6 + rand(8), cap);
          if (Math.random() < 0.4) {
            const side: [number, number] = along[0] ? [0, Math.random() < 0.5 ? 1 : -1] : [Math.random() < 0.5 ? 1 : -1, 0];
            send(st, i, j, side, 4 + rand(6), cap);
          }
        }
      }
      st.last = pt;
    };
    const leave = () => {
      st.pointer = null;
      st.last = null;
      st.travel = 0;
      if (opts.current.reduced) return;
      st.draw();
    };
    const down = (e: PointerEvent) => {
      if (opts.current.reduced) return;
      const pt = local(e);
      const [i, j] = nearest(pt.x, pt.y);
      st.energy[j * st.cols + i] = 1;
      for (const d of DIRS) send(st, i, j, d, 7 + rand(6), Infinity);
      st.last = pt;
    };

    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave, { passive: true });
    el.addEventListener("pointerdown", down, { passive: true });
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
    };
  }, [interactive]);

  const mask = fade ? "radial-gradient(ellipse 75% 70% at 50% 50%, #000 35%, transparent 100%)" : undefined;

  return (
    <div
      ref={setRoot}
      data-signal-grid=""
      className={cn("relative isolate overflow-hidden text-foreground", className)}
      style={style}
      {...rest}
    >
      <span ref={swatch} aria-hidden className={cn("hidden", signalClassName)} />
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
      {children}
    </div>
  );
});

/* ---------------------------------------------------------------- helpers -- */

type State = { cols: number; rows: number; pulses: Pulse[]; energy: Float32Array };

const rand = (n: number) => Math.floor(Math.random() * n);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const inside = (st: State, i: number, j: number) => i >= 0 && j >= 0 && i < st.cols && j < st.rows;

function send(st: State, i: number, j: number, [di, dj]: [number, number], hops: number, cap: number) {
  if (st.pulses.length >= cap) return;
  if (!inside(st, i + di, j + dj)) return;
  st.pulses.push({ i, j, di, dj, p: 0, hops, trail: [] });
}

/** Mostly straight on, sometimes a right angle, never back the way it came. */
function turn(pl: Pulse) {
  if (Math.random() > 0.28) return;
  const side = Math.random() < 0.5 ? 1 : -1;
  [pl.di, pl.dj] = pl.di ? [0, side] : [side, 0];
}

function spawnFromEdge(st: State, cap: number) {
  if (st.cols < 2 || st.rows < 2) return;
  const edge = rand(4);
  const [i, j, d]: [number, number, [number, number]] =
    edge === 0 ? [rand(st.cols), 0, [0, 1]]
    : edge === 1 ? [rand(st.cols), st.rows - 1, [0, -1]]
    : edge === 2 ? [0, rand(st.rows), [1, 0]]
    : [st.cols - 1, rand(st.rows), [-1, 0]];
  send(st, i, j, d, 10 + rand(18), cap);
}

export { SignalGrid as Component };
export default SignalGrid;
