"use client";

import * as React from "react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/* ------------------------------------------ types ------------------------------------------ */

export interface FoldLogoTheme {
  /** Tile fill: any CSS color or gradient */
  background: string;
  /** Logo color. Your logo picks it up through `currentColor` */
  color: string;
}

export interface FoldLogoProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Your logo. An inline SVG that uses `currentColor` is recolored by every look */
  logo?: React.ReactNode;
  /** Or just a file: an SVG or PNG used as a mask, so it is tinted with each look's color */
  logoSrc?: string;
  /** The looks the tile folds through */
  themes?: FoldLogoTheme[];
  /** Edge of the tile in px */
  size?: number;
  /** Corner radius as a share of the size (0 – 0.5) */
  radius?: number;
  /** How much of the tile the logo fills (0 – 1) */
  logoScale?: number;
  /** Fold to the next look by itself */
  autoPlay?: boolean;
  /** Rest between two folds, in ms */
  interval?: number;
  /** Every n-th change the tile folds shut and opens again. 0 turns that off. Defaults to once per round */
  shutEvery?: number;
  /** Lean toward the pointer */
  tilt?: boolean;
  /** Fires with the index of the look that is coming in */
  onChange?: (index: number) => void;
}

/* ----------------------------------------- defaults ---------------------------------------- */

export const FOLD_LOGO_THEMES: FoldLogoTheme[] = [
  { background: "#0b0b0d", color: "#ffffff" },
  { background: "#ffffff", color: "#0b0b0d" },
  { background: "#17153b", color: "#9384ff" },
];

// Two leaves around a hinge. Replace it with your own mark.
const DefaultMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden style={{ width: "100%", height: "100%", display: "block" }}>
    <path d="M3.6 7.9 10.5 5v12.1L3.6 20z" />
    <path d="M13.5 5l6.9 2.9V20l-6.9-2.9z" opacity=".55" />
  </svg>
);

const STYLES = `
.fl-root{position:relative;display:inline-grid;place-items:center;flex:none;outline:none;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.fl-ring{position:absolute;inset:-9px;border:2px solid currentColor;opacity:0;pointer-events:none;transition:opacity .2s ease}
.fl-root:focus-visible .fl-ring{opacity:.9}
.fl-book,.fl-panel,.fl-slot{position:absolute;transform-style:preserve-3d}
.fl-book,.fl-slot{inset:0}
.fl-book,.fl-panel{will-change:transform}
.fl-panel{top:0;bottom:0;width:50%}
.fl-slice,.fl-face{position:absolute;inset:0;box-sizing:border-box}
.fl-slice{box-shadow:inset 0 0 0 999px rgba(128,128,128,.3)}
.fl-face{overflow:hidden;border:1px solid color-mix(in srgb,currentColor 14%,transparent)}
.fl-logo{position:absolute;top:0;bottom:0;display:grid;place-items:center}
.fl-logo>div>svg,.fl-logo>div>img{display:block;width:100%;height:100%;object-fit:contain}
.fl-mask{width:100%;height:100%;background:currentColor;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center}
.fl-gloss,.fl-cast,.fl-shade{position:absolute;inset:0;pointer-events:none}
.fl-gloss{background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,0) 38%,rgba(0,0,0,.07))}
.fl-cast,.fl-shade{opacity:0}
.fl-shade{background:#000}
.fl-shadow{position:absolute;left:6%;right:6%;top:100%;height:15%;margin-top:7%;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,rgba(0,0,0,.3),rgba(0,0,0,0))}
`;

/* ------------------------------------------ engine ----------------------------------------- */

const SLICES = 4; // layers that give the two halves their thickness
const BLUR = [1.2, 2.6, 4.4, 6.6, 9.2, 12.5]; // motion blur steps, px at size 220
const SEAM = 0.6; // the two faces overlap by a hair so no line shows at the hinge
const LEFT = 0;
const RIGHT = 1;

type Phase = "rest" | "up" | "thin" | "gone" | "in" | "down";

interface Leaf {
  a: number; // how far the half is lifted toward you: 0 flat, 90 edge-on
  v: number;
  k: number; // thickness, 1 … 0 while it vanishes on its edge
  phase: Phase;
  t: number;
  dur: number;
  wind: boolean; // dip back a little before lifting
  hide: boolean; // vanish at the top instead of coming back
  shown: number; // which of its two faces is up
}

const leaf = (): Leaf => ({ a: 0, v: 0, k: 1, phase: "rest", t: 0, dur: 0.19, wind: true, hide: false, shown: 0 });

/* ------------------------------------------ component -------------------------------------- */

export function FoldLogo({
  logo,
  logoSrc,
  themes = FOLD_LOGO_THEMES,
  size = 220,
  radius = 0.235,
  logoScale = 0.5,
  autoPlay = true,
  interval = 700,
  shutEvery,
  tilt = true,
  onChange,
  className,
  style,
  ...props
}: FoldLogoProps) {
  const count = Math.max(1, themes.length);
  // each half carries two faces; the hidden one is dressed in the next look before it comes up
  const [view, setView] = React.useState({ faces: [0, count > 1 ? 1 : 0], index: 0 });
  const [calm, setCalm] = React.useState(false);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  const book = React.useRef<HTMLDivElement>(null);
  const shadow = React.useRef<HTMLDivElement>(null);
  const panels = React.useRef<Array<HTMLDivElement | null>>([]);
  const slots = React.useRef<Array<HTMLDivElement | null>>([]); // [half * 2 + face]
  const logos = React.useRef<Array<HTMLDivElement | null>>([]);
  const shades = React.useRef<Array<HTMLSpanElement | null>>([]);
  const casts = React.useRef<Array<HTMLSpanElement | null>>([]);

  const live = React.useRef({ count, interval, autoPlay, shutEvery, onChange, size, calm });
  live.current = { count, interval, autoPlay, shutEvery, onChange, size, calm };

  const engine = React.useMemo(() => {
    const s = {
      leaves: [leaf(), leaf()],
      queue: [] as Array<{ at: number; run: () => void }>,
      clock: 0,
      busy: false,
      again: false,
      face: 0,
      index: 0,
      changes: 0,
      yaw: 0,
      zoom: 1,
      tx: 0,
      ty: 0,
      hx: 0,
      hy: 0,
      raf: 0,
      last: 0,
      timer: 0,
    };

    const paint = () => {
      const b = book.current;
      if (!b) return;
      const yaw = s.yaw + s.hx * 11;
      b.style.transform = `rotateX(${(-s.hy * 9).toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) scale(${s.zoom.toFixed(4)})`;
      let width = 0;
      s.leaves.forEach((p, i) => {
        const el = panels.current[i];
        if (!el) return;
        // cancel the lean of the whole tile as the half comes up, so that it is exactly edge-on when its face changes
        const share = Math.max(0, Math.min(1, p.a / 90));
        const local = i === LEFT ? p.a - yaw * share : -(p.a + yaw * share);
        el.style.transform = `rotateY(${local.toFixed(2)}deg) scaleZ(${Math.max(0.001, p.k).toFixed(3)})`;
        const gone = p.phase === "gone";
        for (let f = 0; f < 2; f++) {
          const slot = slots.current[i * 2 + f];
          const vis = !gone && p.shown === f ? "visible" : "hidden";
          if (slot && slot.style.visibility !== vis) slot.style.visibility = vis;
        }
        // motion blur along the swing: pick the closest of a few fixed strengths
        const amount = Math.abs(p.v) * 0.0165;
        let level = 0;
        while (level < BLUR.length && amount > (BLUR[level] + (BLUR[level - 1] ?? 0)) / 2) level++;
        const filter = level ? `url(#${uid}b${level})` : "";
        // light: a lifted half turns away from the light and throws a shadow across the hinge
        const rad = (Math.max(0, p.a) * Math.PI) / 180;
        const other = s.leaves[1 - i];
        const thrown = other.phase === "gone" ? 0 : Math.sin((Math.max(0, Math.min(90, other.a)) * Math.PI) / 180) * other.k;
        for (let f = 0; f < 2; f++) {
          const n = i * 2 + f;
          const l = logos.current[n];
          if (l && l.style.filter !== filter) l.style.filter = filter;
          const sh = shades.current[n];
          if (sh) sh.style.opacity = (0.26 * (1 - Math.cos(rad))).toFixed(3);
          const c = casts.current[n];
          if (c) c.style.opacity = (0.5 * thrown).toFixed(3);
        }
        width += gone ? 0 : Math.max(0.05, Math.cos(rad)) * 0.5;
      });
      if (shadow.current) {
        shadow.current.style.transform = `scaleX(${Math.max(0.04, width).toFixed(3)})`;
        shadow.current.style.opacity = Math.min(1, 0.15 + width).toFixed(3);
      }
    };

    const schedule = () => {
      window.clearTimeout(s.timer);
      if (!live.current.autoPlay || live.current.count < 2) return;
      s.timer = window.setTimeout(() => api.next(), Math.max(60, live.current.interval));
    };

    const lift = (i: number, dur: number, wind: boolean, hide: boolean) => {
      const p = s.leaves[i];
      p.phase = "up";
      p.t = 0;
      p.dur = dur;
      p.wind = wind;
      p.hide = hide;
    };
    const drop = (p: Leaf) => {
      p.phase = "down";
      p.a = 90;
      p.v = -430;
    };

    const step = (dt: number) => {
      s.clock += dt * 1000;
      while (s.queue.length && s.queue[0].at <= s.clock) s.queue.shift()!.run();

      let moving = s.queue.length > 0;
      let ready = !moving;
      for (const p of s.leaves) {
        if (p.phase === "up") {
          p.t += dt;
          const u = Math.min(1, p.t / p.dur);
          // a short wind-up backwards, then it whips up
          const e = p.wind ? u * u * (1.7 * u - 0.7) : u * u * (3 - 2 * u);
          const next = 90 * e;
          p.v = (next - p.a) / dt;
          p.a = next;
          if (u >= 1) {
            p.a = 90;
            if (p.hide) p.phase = "thin";
            else {
              p.shown = s.face; // edge-on: nothing of the face shows, so it can change
              drop(p);
            }
          }
        } else if (p.phase === "thin") {
          p.v = 0;
          p.k -= dt / 0.085;
          if (p.k <= 0) {
            p.k = 0;
            p.phase = "gone";
          }
        } else if (p.phase === "in") {
          p.k += dt / 0.06;
          if (p.k >= 1) {
            p.k = 1;
            drop(p);
          }
        } else if (p.phase === "down") {
          // a slightly loose spring: the half lands, bends a touch too far and settles
          p.v += (235 * (0 - p.a) - 19.5 * p.v) * dt;
          p.a += p.v * dt;
          if (Math.abs(p.a) < 0.12 && Math.abs(p.v) < 2.5) {
            p.a = 0;
            p.v = 0;
            p.phase = "rest";
          }
        }
        if (p.phase !== "rest" && p.phase !== "gone") moving = true;
        // landed is enough to take the next fold; the last of the settling is too small to see
        if (!(p.phase === "rest" || (p.phase === "down" && Math.abs(p.a) < 1.5 && Math.abs(p.v) < 30))) ready = false;
      }

      const [l, r] = s.leaves;
      const up = (p: Leaf) => (p.phase === "gone" ? 0 : Math.max(0, Math.min(90, p.a)) * p.k);
      const yawTo = 0.075 * (up(l) - up(r));
      const zoomTo = 1 - 0.07 * (Math.max(up(l), up(r)) / 90) - (l.phase === "gone" && r.phase === "gone" ? 0.05 : 0);
      const ease = Math.min(1, dt * 13);
      s.yaw += (yawTo - s.yaw) * ease;
      s.zoom += (zoomTo - s.zoom) * ease;
      s.hx += (s.tx - s.hx) * Math.min(1, dt * 9);
      s.hy += (s.ty - s.hy) * Math.min(1, dt * 9);

      if (s.busy && ready) {
        s.busy = false;
        if (s.again) {
          s.again = false;
          api.next();
          return true;
        }
        schedule();
      }
      const settling = Math.abs(s.yaw) > 0.02 || Math.abs(s.zoom - 1) > 0.0005 || Math.abs(s.tx - s.hx) > 0.002 || Math.abs(s.ty - s.hy) > 0.002;
      return moving || settling;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (now - s.last) / 1000));
      s.last = now;
      const more = step(dt);
      paint();
      s.raf = more ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (s.raf) return;
      s.last = performance.now();
      s.raf = requestAnimationFrame(frame);
    };

    const api = {
      s,
      paint,
      run,
      schedule,
      next() {
        const { count: n, shutEvery: every, onChange: notify, calm: still } = live.current;
        if (n < 2) return;
        if (s.busy) {
          s.again = true; // a press during a fold is kept and played right after it
          return;
        }
        window.clearTimeout(s.timer);
        const index = (s.index + 1) % n;
        const face = 1 - s.face;
        s.index = index;
        s.face = face;
        s.changes += 1;
        setView((prev) => {
          const faces = prev.faces.slice();
          faces[face] = index;
          return { faces, index };
        });
        notify?.(index);
        if (still) {
          s.leaves.forEach((p) => (p.shown = face));
          paint();
          schedule();
          return;
        }
        const period = every ?? n;
        s.clock = 0;
        s.busy = true;
        if (period > 0 && s.changes % period === 0) {
          // fold shut: both halves leave on their edge, then the tile opens again in the next look
          s.queue = [
            { at: 0, run: () => lift(LEFT, 0.21, true, true) },
            { at: 215, run: () => lift(RIGHT, 0.3, false, true) },
            {
              at: 790,
              run: () => {
                s.leaves.forEach((p) => {
                  p.shown = face;
                  p.a = 90;
                  p.v = 0;
                });
                s.leaves[LEFT].phase = "in";
              },
            },
            { at: 1030, run: () => (s.leaves[RIGHT].phase = "in") },
          ];
        } else {
          // fold through: one half after the other swings up on the hinge and lands in the next look
          s.queue = [
            { at: 0, run: () => lift(LEFT, 0.21, true, false) },
            { at: 285, run: () => lift(RIGHT, 0.2, true, false) },
          ];
        }
        run();
      },
    };
    return api;
  }, [uid]);

  React.useEffect(() => {
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCalm(quiet.matches);
    sync();
    quiet.addEventListener?.("change", sync);
    engine.paint();
    return () => {
      quiet.removeEventListener?.("change", sync);
      cancelAnimationFrame(engine.s.raf);
      engine.s.raf = 0;
      window.clearTimeout(engine.s.timer);
    };
  }, [engine]);

  React.useEffect(() => {
    if (!engine.s.busy) engine.schedule();
    return () => window.clearTimeout(engine.s.timer);
  }, [engine, autoPlay, interval, count]);

  React.useEffect(() => {
    engine.paint();
  }, [engine, size]);

  const lean = (e: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerMove?.(e);
    if (!tilt || calm || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    engine.s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    engine.s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    engine.run();
  };
  const straighten = (e: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerLeave?.(e);
    engine.s.tx = 0;
    engine.s.ty = 0;
    engine.run();
  };

  const R = `${(Math.max(0, Math.min(0.5, radius)) * size).toFixed(1)}px`;
  const depth = Math.max(2, size * 0.032);
  const mark = logoSrc ? <div className="fl-mask" style={{ WebkitMaskImage: `url("${logoSrc}")`, maskImage: `url("${logoSrc}")` }} /> : (logo ?? <DefaultMark />);
  const box: React.CSSProperties = { width: size * logoScale, height: size * logoScale };

  // a gradient runs across the whole tile, not once per half
  const fill = (x: number): React.CSSProperties => ({ backgroundSize: `${size}px 100%`, backgroundPosition: `${x}px 0`, backgroundRepeat: "no-repeat", backgroundOrigin: "border-box" });

  const half = (side: number) => {
    const isLeft = side === LEFT;
    const corners = isLeft ? `${R} 0 0 ${R}` : `0 ${R} ${R} 0`;
    return (
      <div
        ref={(el) => {
          panels.current[side] = el;
        }}
        className="fl-panel"
        style={isLeft ? { left: 0, transformOrigin: "100% 50%" } : { right: 0, transformOrigin: "0% 50%" }}
      >
        {[0, 1].map((f) => {
          const theme = themes[view.faces[f] % count] ?? FOLD_LOGO_THEMES[0];
          const n = side * 2 + f;
          return (
            <div
              key={f}
              ref={(el) => {
                slots.current[n] = el;
              }}
              className="fl-slot"
              style={{ visibility: f === 0 ? "visible" : "hidden" }}
            >
              {Array.from({ length: SLICES }, (_, i) => (
                <span key={i} className="fl-slice" style={{ background: theme.background, ...fill(isLeft ? 0 : -size / 2), borderRadius: corners, transform: `translateZ(${(-((SLICES - i) * depth) / SLICES).toFixed(2)}px)` }} />
              ))}
              <div className="fl-face" style={{ background: theme.background, ...fill(isLeft ? 0 : SEAM - size / 2), color: theme.color, borderRadius: corners, [isLeft ? "right" : "left"]: -SEAM, [isLeft ? "borderRightWidth" : "borderLeftWidth"]: 0 }}>
                <div
                  ref={(el) => {
                    logos.current[n] = el;
                  }}
                  className="fl-logo"
                  style={{ width: size, left: isLeft ? 0 : SEAM - size / 2 }}
                >
                  <div style={box}>{mark}</div>
                </div>
                <span className="fl-gloss" />
                <span
                  ref={(el) => {
                    casts.current[n] = el;
                  }}
                  className="fl-cast"
                  style={{ background: `linear-gradient(to ${isLeft ? "left" : "right"}, rgba(0,0,0,.5), rgba(0,0,0,0) 62%)` }}
                />
                <span
                  ref={(el) => {
                    shades.current[n] = el;
                  }}
                  className="fl-shade"
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Logo, look ${view.index + 1} of ${count}. Press to fold to the next one`}
      {...props}
      className={cn("fl-root", className)}
      style={{ width: size, height: size, perspective: size * 2.5, ...style }}
      onClick={(e) => {
        props.onClick?.(e);
        engine.next();
      }}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          engine.next();
        }
      }}
      onPointerMove={lean}
      onPointerLeave={straighten}
    >
      <style>{STYLES}</style>
      <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
        {BLUR.map((px, i) => (
          <filter key={i} id={`${uid}b${i + 1}`} x="-45%" y="-10%" width="190%" height="120%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={`${((px * size) / 220).toFixed(2)} 0`} />
          </filter>
        ))}
      </svg>
      <div ref={shadow} className="fl-shadow" />
      <div ref={book} className="fl-book">
        {half(LEFT)}
        {half(RIGHT)}
      </div>
      <span className="fl-ring" style={{ borderRadius: `calc(${R} + 9px)` }} />
    </div>
  );
}

export default FoldLogo;
