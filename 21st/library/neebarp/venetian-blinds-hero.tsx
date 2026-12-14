"use client";
import * as React from "react";

/**
 * VenetianBlindsHero: a hero built around a window with real venetian blinds.
 *
 * - The slats tilt in 3D. On load they swing from closed to half open.
 * - Point at the window and the slats nearest the pointer part, like peeking
 *   through blinds with two fingers. Touch-drag does the same.
 * - The wand on the side sets the tilt for the whole blind: drag it, or focus it
 *   and use the arrow keys (it is a real slider).
 * - Scrolling the hero away opens the blinds the rest of the way.
 * - Light through the slats falls across the wall and the headline as bands
 *   that widen and narrow with the tilt.
 *
 * Light theme shows `src`; dark theme (a `.dark` ancestor) shows `darkSrc` when given.
 * Colours come from the Tailwind v4 theme variables (--color-background, --color-card,
 * --color-foreground, --color-muted-foreground, --color-border, --color-primary).
 * Reduced motion: no swing on load, no springs; the tilt simply follows the input.
 * Pure CSS 3D and one requestAnimationFrame loop that stops when the slats settle.
 */
export type VenetianBlindsHeroProps = Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  /** View through the window in the light theme. */
  src: string;
  /** View in the dark theme. Falls back to `src`. */
  darkSrc?: string;
  alt: string;
  /** Small line above the headline. */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons or links under the description. */
  actions?: React.ReactNode;
  /** Floating card pinned to the window's lower corner (price, rating, proof). */
  badge?: React.ReactNode;
  /** Number of slats. Default 20. */
  slats?: number;
  /** Tilt the blind settles at after loading: 0 open, 1 closed. Default 0.3. */
  defaultTilt?: number;
  /** Open the blind further as the hero scrolls out of view. Default true. */
  openOnScroll?: boolean;
  /** Accessible name for the tilt wand. */
  wandLabel?: string;
};

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const MAX = 86; // degrees of an "open" slat, almost edge-on

export default function VenetianBlindsHero({
  src,
  darkSrc,
  alt,
  eyebrow,
  title,
  description,
  actions,
  badge,
  slats = 20,
  defaultTilt = 0.3,
  openOnScroll = true,
  wandLabel = "Blind tilt",
  className,
  ...rest
}: VenetianBlindsHeroProps) {
  const rootRef = React.useRef(null as HTMLElement | null);
  const windowRef = React.useRef(null as HTMLDivElement | null);
  const slatRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const shadeRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const bandsRef = React.useRef(null as HTMLDivElement | null);
  const wandRef = React.useRef(null as HTMLDivElement | null);

  // Physics state lives in refs so pointer moves never re-render React.
  const state = React.useRef({
    tilt: 1, // user/load tilt target, 0 open .. 1 closed
    scroll: 0, // 0 .. 1 extra opening from scrolling
    peekY: -1, // pointer position over the window, 0..1, -1 = none
    peek: 0, // eased peek strength
    angles: [] as number[],
    vel: [] as number[],
    raf: 0,
    reduce: false,
    visible: true,
  });
  const [tiltLabel, setTiltLabel] = React.useState(Math.round((1 - defaultTilt) * 100));

  const n = Math.max(6, Math.round(slats));

  // One animation step; returns true while anything is still moving.
  const frame = React.useCallback((): boolean => {
    const s = state.current;
    const open = clamp(1 - s.tilt + s.scroll * (s.tilt), 0, 1); // scroll pushes toward fully open
    const peekTarget = s.peekY >= 0 ? 1 : 0;
    s.peek += (peekTarget - s.peek) * (s.reduce ? 1 : 0.16);
    let moving = Math.abs(peekTarget - s.peek) > 0.002;
    for (let i = 0; i < n; i++) {
      const y = (i + 0.5) / n;
      const d = s.peekY >= 0 ? (y - s.peekY) / 0.16 : 9;
      const part = Math.exp(-d * d) * s.peek; // gaussian "fingers"
      const target = clamp(open + part * 1.1, 0, 1) * MAX;
      // Slats lower in the blind lag a little behind the ones above, like the ladder cord.
      if (s.reduce) {
        s.angles[i] = target;
        s.vel[i] = 0;
      } else {
        const a = s.angles[i] ?? 0;
        const v = s.vel[i] ?? 0;
        const k = 0.09 - i * 0.0012;
        const nv = (v + (target - a) * k) * 0.76;
        s.angles[i] = a + nv;
        s.vel[i] = nv;
        if (Math.abs(target - s.angles[i]) > 0.05 || Math.abs(nv) > 0.05) moving = true;
      }
      const a = s.angles[i];
      const el = slatRefs.current[i];
      if (el) el.style.transform = `rotateX(${a.toFixed(2)}deg)`;
      const sh = shadeRefs.current[i];
      if (sh) sh.style.opacity = (0.04 + (a / MAX) * 0.5).toFixed(3);
    }
    // Average openness drives the light bands on the wall.
    let sum = 0;
    for (let i = 0; i < n; i++) sum += s.angles[i] ?? 0;
    const avg = sum / n / MAX;
    const bands = bandsRef.current;
    if (bands) {
      bands.style.setProperty("--nbvb-open", avg.toFixed(3));
    }
    return moving && s.visible;
  }, [n]);

  const kick = React.useCallback(() => {
    const s = state.current;
    if (s.raf || !s.visible) return;
    const step = () => {
      s.raf = 0;
      if (frame()) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, [frame]);

  const setTilt = React.useCallback(
    (t: number) => {
      const s = state.current;
      s.tilt = clamp(t, 0, 1);
      const w = wandRef.current;
      if (w) w.style.setProperty("--nbvb-wand", s.tilt.toFixed(3));
      setTiltLabel(Math.round((1 - s.tilt) * 100));
      kick();
    },
    [kick],
  );

  // Load: start closed, swing to the default tilt.
  React.useEffect(() => {
    const s = state.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    s.angles = Array.from({ length: n }, () => 0);
    s.vel = Array.from({ length: n }, () => 0);
    if (s.reduce) {
      s.tilt = defaultTilt;
      const w = wandRef.current;
      if (w) w.style.setProperty("--nbvb-wand", defaultTilt.toFixed(3));
      kick();
      return;
    }
    s.tilt = 1;
    kick();
    const t = window.setTimeout(() => setTilt(defaultTilt), 220);
    return () => window.clearTimeout(t);
  }, [n, defaultTilt, kick, setTilt]);

  // Pause when off screen; open further while scrolling away.
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const s = state.current;
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      if (s.visible) kick();
    });
    io.observe(root);
    const onScroll = () => {
      if (!openOnScroll) return;
      const r = root.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height * 0.6), 0, 1);
      if (Math.abs(p - s.scroll) > 0.001) {
        s.scroll = p;
        kick();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [kick, openOnScroll]);

  // Peek: pointer over the window parts the nearest slats.
  const onWindowMove = (e: React.PointerEvent) => {
    const r = windowRef.current?.getBoundingClientRect();
    if (!r) return;
    state.current.peekY = clamp((e.clientY - r.top) / r.height, 0, 1);
    kick();
  };
  const onWindowLeave = () => {
    state.current.peekY = -1;
    kick();
  };

  // Wand: drag vertically (down closes), or keyboard.
  const drag = React.useRef({ on: false, y: 0, t: 0 });
  const onWandDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { on: true, y: e.clientY, t: state.current.tilt };
  };
  const onWandMove = (e: React.PointerEvent) => {
    if (!drag.current.on) return;
    const h = windowRef.current?.getBoundingClientRect().height ?? 400;
    setTilt(drag.current.t + (e.clientY - drag.current.y) / (h * 0.55));
  };
  const onWandUp = () => {
    drag.current.on = false;
  };
  const onWandKey = (e: React.KeyboardEvent) => {
    const t = state.current.tilt;
    const step = e.shiftKey ? 0.25 : 0.08;
    const map: { [key: string]: number } = {
      ArrowUp: t - step,
      ArrowRight: t - step,
      ArrowDown: t + step,
      ArrowLeft: t + step,
      Home: 0,
      End: 1,
      PageUp: t - 0.25,
      PageDown: t + 0.25,
    };
    if (e.key in map) {
      e.preventDefault();
      setTilt(map[e.key]);
    }
  };

  const slatH = 100 / n;

  return (
    <section
      ref={rootRef}
      className={cx(
        "nbvb relative isolate w-full overflow-hidden bg-background text-foreground",
        "min-h-[640px] lg:h-[100svh] lg:max-h-[980px]",
        className,
      )}
      {...rest}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="relative z-10 mx-auto grid h-full w-full max-w-[1500px] grid-cols-1 gap-8 px-5 pb-8 pt-10 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:px-12 lg:py-12">
        {/* Copy */}
        <div className="relative z-20 flex flex-col justify-center gap-6 lg:pr-4">
          {eyebrow ? (
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>
          ) : null}
          <h1 className="text-balance text-[clamp(2.9rem,7.2vw,7.4rem)] font-semibold leading-[0.92] tracking-[-0.045em]">
            {title}
          </h1>
          {description ? (
            <p className="max-w-[34rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {description}
            </p>
          ) : null}
          {actions ? <div className="flex flex-wrap items-center gap-3 pt-1">{actions}</div> : null}
        </div>

        {/* Window */}
        <div className="relative min-h-[460px] sm:min-h-[560px] lg:min-h-0">
          <div className="nbvb-frame absolute inset-0 rounded-[22px] p-[10px] sm:p-[14px]">
            <div
              ref={windowRef}
              className="nbvb-glass relative h-full w-full overflow-hidden rounded-[12px]"
              onPointerMove={onWindowMove}
              onPointerDown={onWindowMove}
              onPointerLeave={onWindowLeave}
              onPointerCancel={onWindowLeave}
              style={{ touchAction: "pan-y" }}
            >
              {/* The view */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                draggable={false}
                className={cx("nbvb-view absolute inset-0 h-full w-full object-cover", darkSrc && "dark:hidden")}
              />
              {darkSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={darkSrc}
                  alt={alt}
                  draggable={false}
                  className="nbvb-view absolute inset-0 hidden h-full w-full object-cover dark:block"
                />
              ) : null}

              {/* Slats */}
              <div className="nbvb-blind absolute inset-x-0 top-[14px] bottom-[10px]" aria-hidden>
                {Array.from({ length: n }, (_, i) => (
                  <div
                    key={i}
                    className="absolute inset-x-0"
                    style={{ top: `${i * slatH}%`, height: `${slatH * 1.12}%`, perspective: "900px" }}
                  >
                    <div
                      ref={(el) => {
                        slatRefs.current[i] = el;
                      }}
                      className="nbvb-slat absolute inset-0"
                      style={{ transform: "rotateX(0deg)" }}
                    >
                      <div
                        ref={(el) => {
                          shadeRefs.current[i] = el;
                        }}
                        className="nbvb-slat-shade absolute inset-0"
                      />
                    </div>
                  </div>
                ))}
                {/* Ladder cords */}
                <span className="nbvb-cord absolute bottom-0 top-0 left-[18%] w-px" />
                <span className="nbvb-cord absolute bottom-0 top-0 right-[18%] w-px" />
              </div>
              {/* Head rail and bottom rail */}
              <div className="nbvb-rail absolute inset-x-0 top-0 h-[16px]" aria-hidden />
              <div className="nbvb-rail absolute inset-x-0 bottom-0 h-[10px]" aria-hidden />
            </div>

            {/* Wand */}
            <div
              ref={wandRef}
              role="slider"
              tabIndex={0}
              aria-label={wandLabel}
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={tiltLabel}
              aria-valuetext={`${tiltLabel}% open`}
              onPointerDown={onWandDown}
              onPointerMove={onWandMove}
              onPointerUp={onWandUp}
              onPointerCancel={onWandUp}
              onKeyDown={onWandKey}
              className="nbvb-wand absolute right-[28px] top-[18px] z-20 flex h-[46%] w-11 cursor-grab touch-none select-none justify-center rounded-full outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[var(--color-ring,var(--color-primary))]"
              style={{ ["--nbvb-wand" as string]: "1" }}
            >
              <span className="nbvb-wand-rod absolute top-0 h-full w-[5px] rounded-full" />
              <span className="nbvb-wand-tip absolute h-6 w-[11px] rounded-full" />
            </div>
          </div>

          {badge ? <div className="absolute -bottom-3 left-4 z-30 sm:bottom-6 sm:left-[-28px]">{badge}</div> : null}
        </div>
      </div>

      {/* Light falling through the slats onto the wall */}
      <div ref={bandsRef} className="nbvb-bands pointer-events-none absolute inset-0 z-[15]" aria-hidden />
    </section>
  );
}

export { VenetianBlindsHero };

const CSS = `
.nbvb{--nbvb-paint:var(--color-card,#fbfaf7);--nbvb-ink:var(--color-foreground,#16171a);--nbvb-line:var(--color-border,#ddd8cc)}
.nbvb-frame{background:linear-gradient(180deg,color-mix(in oklab,var(--nbvb-paint) 96%,var(--nbvb-ink)),color-mix(in oklab,var(--nbvb-paint) 88%,var(--nbvb-ink)));box-shadow:0 1px 0 rgb(255 255 255/.5) inset,0 0 0 1px var(--nbvb-line),0 40px 80px -40px rgb(0 0 0/.35),0 18px 30px -18px rgb(0 0 0/.25)}
.nbvb-glass{background:#9fb6c8;box-shadow:inset 0 0 0 1px rgb(0 0 0/.18),inset 0 18px 30px -18px rgb(0 0 0/.45)}
.nbvb-view{transform:scale(1.04)}
.nbvb-blind{transform-style:preserve-3d}
.nbvb-slat{transform-origin:50% 50%;backface-visibility:hidden;background:linear-gradient(180deg,color-mix(in oklab,var(--nbvb-paint) 100%,white) 0%,var(--nbvb-paint) 38%,color-mix(in oklab,var(--nbvb-paint) 86%,var(--nbvb-ink)) 100%);box-shadow:0 1px 0 rgb(255 255 255/.55) inset,0 -1px 0 rgb(0 0 0/.08) inset,0 2px 3px -1px rgb(0 0 0/.18);will-change:transform}
.nbvb-slat-shade{background:linear-gradient(180deg,rgb(0 0 0/.0),rgb(0 0 0/.55));opacity:.05}
.nbvb-cord{background:color-mix(in oklab,var(--nbvb-paint) 70%,var(--nbvb-ink));opacity:.55;transform:translateZ(2px)}
.nbvb-rail{background:linear-gradient(180deg,color-mix(in oklab,var(--nbvb-paint) 100%,white),color-mix(in oklab,var(--nbvb-paint) 82%,var(--nbvb-ink)));box-shadow:0 3px 6px -2px rgb(0 0 0/.3)}
.nbvb-wand-rod{background:linear-gradient(90deg,rgb(255 255 255/.7),color-mix(in oklab,var(--nbvb-paint) 70%,var(--nbvb-ink)));box-shadow:0 2px 4px rgb(0 0 0/.25)}
.nbvb-wand-tip{top:calc(100% - 12px);background:color-mix(in oklab,var(--nbvb-paint) 80%,var(--nbvb-ink));box-shadow:0 2px 5px rgb(0 0 0/.3);transform:translateY(calc((var(--nbvb-wand) - .5) * 18px))}
.nbvb-wand:hover .nbvb-wand-rod{filter:brightness(1.05)}
.nbvb-bands{--nbvb-open:0;--p:46px;
  background:repeating-linear-gradient(172deg,var(--nbvb-lit) 0 calc(var(--p) * var(--nbvb-open) * .82),transparent calc(var(--p) * var(--nbvb-open) * .82) var(--p));
  -webkit-mask-image:linear-gradient(105deg,transparent 0%,#000 14%,#000 48%,transparent 66%);mask-image:linear-gradient(105deg,transparent 0%,#000 14%,#000 48%,transparent 66%);
  transform:skewX(-14deg) translateX(-4%);filter:blur(3px);mix-blend-mode:var(--nbvb-blend);opacity:calc(.25 + var(--nbvb-open) * .75)}
.nbvb{--nbvb-lit:rgb(255 214 150/.26);--nbvb-blend:multiply}
.nbvb .nbvb-bands{background-color:transparent}
.dark .nbvb,.nbvb:where(.dark *){--nbvb-lit:rgb(255 196 120/.10);--nbvb-blend:screen}
.dark .nbvb-glass{background:#1b2230}
@media (prefers-reduced-motion:reduce){.nbvb-wand-tip{transition:none}}
`;
