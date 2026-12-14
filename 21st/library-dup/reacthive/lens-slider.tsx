"use client";

import { useEffect, useRef, useState } from "react";

/** ink is the colour of the type over this picture: "light" (white, the default) or "dark", for pale pictures. */
export type LensSlide = {
  src: string;
  alt: string;
  title: string;
  caption?: string;
  ink?: "light" | "dark";
};

type Props = {
  slides: LensSlide[];
  /** How much closer the window looks than the full-screen picture. */
  zoom?: number;
  className?: string;
};

const SCENE = "cubic-bezier(0.76, 0, 0.24, 1)";

/** Where a wipe comes from: the screen edge the new picture opens from, and which way the old one drifts. */
type Way = "up" | "down" | "left" | "right";
const OPEN: Record<Way, string> = {
  up: "inset(100% 0 0 0)",
  down: "inset(0 0 100% 0)",
  left: "inset(0 0 0 100%)",
  right: "inset(0 100% 0 0)",
};
const FROM: Record<Way, string> = {
  up: "0 18%",
  down: "0 -18%",
  left: "18% 0",
  right: "-18% 0",
};
const AWAY: Record<Way, string> = {
  up: "0 -10%",
  down: "0 10%",
  left: "-10% 0",
  right: "10% 0",
};

/**
 * One screen of projects with a window in the middle: the same picture, closer, in a frame. One gesture moves one
 * project: swipe, by finger or mouse, and the next one wipes in from the side you swiped from, the screen first
 * and the window a beat later and quicker, so the two layers pass like panes of glass. A wheel or trackpad turn
 * and the arrow keys step one at a time too, and it loops for ever. The window drifts
 * toward the pointer and the picture in it the other way.
 */
export function LensSlider({ slides, zoom = 1.7, className = "" }: Props) {
  const host = useRef<HTMLElement>(null);
  const backs = useRef<(HTMLDivElement | null)[]>([]);
  const lenses = useRef<(HTMLDivElement | null)[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  // The buttons drive the same change as a swipe: one step either way, or straight to a project.
  const nav = useRef<{ step: (dir: number) => void; to: (i: number) => void }>({
    step: () => {},
    to: () => {},
  });
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<{ index: number; dir: number } | null>(null);
  const n = slides.length;

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = 0;
    let top = 2;
    let raf = 0;
    let then = performance.now();
    const look = { x: 0, y: 0, sx: 0, sy: 0 };
    // The lean runs a frame loop only while it's catching up with the pointer, and only on screen.
    let running = false;
    let onScreen = false;
    const wake = () => {
      if (running || !onScreen || reduced) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };

    // A change: the incoming slide goes on top of both layers and opens from one edge, the screen first, the
    // window a beat later and quicker, while what was there drifts on underneath.
    const wipe = (to: number, from: number, way: Way) => {
      const z = String(++top);
      const pairs: [
        HTMLDivElement | null,
        HTMLDivElement | null,
        number,
        number,
      ][] = [
        [backs.current[to], backs.current[from], 1000, 0],
        [lenses.current[to], lenses.current[from], 800, 110],
      ];
      for (const [incoming, outgoing, duration, delay] of pairs) {
        if (!incoming) continue;
        incoming.style.zIndex = z;
        incoming.getAnimations().forEach((a) => a.cancel());
        const img = incoming.firstElementChild as HTMLElement;
        img.getAnimations().forEach((a) => a.cancel());
        if (reduced) {
          incoming.animate(
            { opacity: [0, 1] },
            { duration: 300, fill: "both" },
          );
          continue;
        }
        incoming.animate(
          { clipPath: [OPEN[way], "inset(0 0 0 0)"] },
          { duration, delay, easing: SCENE, fill: "both" },
        );
        img.animate(
          { translate: [FROM[way], "0 0"] },
          { duration: duration + 200, delay, easing: SCENE, fill: "both" },
        );
        const out = outgoing?.firstElementChild as HTMLElement | undefined;
        out?.animate(
          { translate: ["0 0", AWAY[way]] },
          { duration, delay, easing: SCENE, fill: "both" },
        );
      }
    };
    // Moving on is settled the moment a change starts: the title and the count change with the picture.
    // It loops: after the last comes the first, and before the first the last.
    const wrap = (i: number) => (i + n) % n;
    const settle = (to: number, dir: number) => {
      setPrev({ index: shown, dir });
      setIndex(to);
      shown = to;
    };
    // While a change plays out, new gestures wait, so one gesture is always one slide.
    let busyUntil = 0;
    const busy = () => performance.now() < busyUntil;
    const step = (dir: number, way: Way) => {
      const to = wrap(shown + dir);
      if (n < 2 || busy()) return false;
      wipe(to, shown, way);
      settle(to, dir);
      busyUntil = performance.now() + (reduced ? 320 : 700);
      return true;
    };

    nav.current = {
      step: (dir) => step(dir, dir > 0 ? "left" : "right"),
      to: (i) => {
        if (i === shown || busy()) return;
        const dir = i > shown ? 1 : -1;
        wipe(i, shown, dir > 0 ? "left" : "right");
        settle(i, dir);
        busyUntil = performance.now() + (reduced ? 320 : 700);
      },
    };

    // A swipe, by finger or a flick of the mouse, in any direction: once it has travelled far enough, or ends
    // in a quick flick, it moves one slide, and the rest of that gesture is ignored. Left and up go on, right and
    // down go back; the new picture opens from the side the swipe came from.
    let swipe: {
      x: number;
      y: number;
      t: number;
      id: number;
      done: boolean;
    } | null = null;
    const fire = (dx: number, dy: number) => {
      if (Math.abs(dx) > Math.abs(dy))
        step(dx < 0 ? 1 : -1, dx < 0 ? "left" : "right");
      else step(dy < 0 ? 1 : -1, dy < 0 ? "up" : "down");
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("button")) return;
      swipe = {
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        id: e.pointerId,
        done: false,
      };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!swipe || swipe.done || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x;
      const dy = e.clientY - swipe.y;
      if (Math.hypot(dx, dy) > Math.min(70, el.clientWidth * 0.08)) {
        swipe.done = true;
        fire(dx, dy);
      }
    };
    const onUp = (e: PointerEvent) => {
      const sw = swipe;
      swipe = null;
      if (!sw || sw.done || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x;
      const dy = e.clientY - sw.y;
      const dist = Math.hypot(dx, dy);
      // A short, quick flick counts too.
      if (dist > 24 && dist / Math.max(1, performance.now() - sw.t) > 0.35)
        fire(dx, dy);
    };

    // The wheel: one slide per gesture. A trackpad keeps sending events long after the swipe, so a new step needs
    // a pause in the events or a fresh, harder push. A wheel while the slider isn't filling the screen (placed
    // further down a page) is left to the page.
    let lastWheel = 0;
    let lastMag = 0;
    const onWheel = (e: WheelEvent) => {
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const b = el.getBoundingClientRect();
      const fills = Math.abs(b.top) < 4 && b.bottom >= window.innerHeight - 4;
      const dir = delta > 0 ? 1 : -1;
      const now = performance.now();
      const fresh =
        now - lastWheel > 160 || Math.abs(delta) > lastMag * 1.6 + 8;
      lastWheel = now;
      lastMag = Math.abs(delta);
      if (!fills || Math.abs(delta) < 2 || n < 2) return;
      // Ours: stop the page scrolling, including a smooth-scroll library listening further up.
      e.preventDefault();
      e.stopPropagation();
      if (fresh && !busy()) step(dir, dir > 0 ? "up" : "down");
    };
    const onKey = (e: KeyboardEvent) => {
      const dir =
        e.key === "ArrowRight" || e.key === "ArrowDown"
          ? 1
          : e.key === "ArrowLeft" || e.key === "ArrowUp"
            ? -1
            : 0;
      if (!dir || n < 2) return;
      e.preventDefault();
      step(
        dir,
        e.key === "ArrowRight" || e.key === "ArrowLeft"
          ? dir > 0
            ? "left"
            : "right"
          : dir > 0
            ? "up"
            : "down",
      );
    };

    const onLean = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      look.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      look.y = ((e.clientY - b.top) / b.height) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      look.x = 0;
      look.y = 0;
      wake();
    };
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (!onScreen || reduced) {
        running = false;
        return;
      }
      // The window leans toward the pointer; the picture inside leans the other way.
      const k = 1 - Math.exp(-dt * 3.2);
      look.sx += (look.x - look.sx) * k;
      look.sy += (look.y - look.sy) * k;
      if (Math.abs(look.x - look.sx) + Math.abs(look.y - look.sy) < 0.002) {
        look.sx = look.x;
        look.sy = look.y;
        running = false;
      } else raf = requestAnimationFrame(tick);
      if (frame.current) {
        frame.current.style.transform = `translate(-50%, -50%) translate(${(look.sx * 26).toFixed(2)}px, ${(look.sy * 18).toFixed(2)}px)`;
        frame.current.style.setProperty(
          "--px",
          `${(-look.sx * 3).toFixed(3)}%`,
        );
        frame.current.style.setProperty(
          "--py",
          `${(-look.sy * 3).toFixed(3)}%`,
        );
      }
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(el);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointermove", onLean);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointermove", onLean);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKey);
    };
  }, [n]);

  const slide = slides[index];
  const dark = slide.ink === "dark";
  return (
    <section
      ref={host}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Projects. Use the arrow keys to move between them."
      className={`relative h-svh cursor-grab touch-none overflow-hidden bg-black select-none active:cursor-grabbing group/slider focus-visible:outline-none ${className}`}
      style={{ ["--ink" as string]: dark ? "#111111" : "#ffffff" }}
    >
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={i}
            ref={(el) => {
              backs.current[i] = el;
            }}
            className="absolute inset-0 overflow-hidden"
            style={{ zIndex: i === 0 ? 2 : 1 }}
            aria-hidden={i === index ? undefined : true}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- layered by hand */}
            <img
              src={s.src}
              alt={i === index ? s.alt : ""}
              draggable={false}
              className="absolute inset-x-0 top-[-12%] h-[124%] w-full object-cover"
            />
          </div>
        ))}
        {/* A soft shade under the type, dark under white type and light under dark, swapped with the picture. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[90] bg-[linear-gradient(0deg,rgba(0,0,0,0.5),rgba(0,0,0,0)_48%)] transition-opacity duration-700 ${dark ? "opacity-0" : "opacity-100"}`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[90] bg-[linear-gradient(0deg,rgba(255,255,255,0.45),rgba(255,255,255,0)_42%)] transition-opacity duration-700 ${dark ? "opacity-100" : "opacity-0"}`}
        />

        {/* The window: the same picture, closer, behind a fine edge of glass. */}
        <div
          ref={frame}
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 z-[95] aspect-[4/5] w-[min(46vw,15rem)] overflow-hidden rounded-[10px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] will-change-transform md:w-[min(22vw,22rem)]"
          style={{ transform: "translate(-50%, -50%)" }}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              ref={(el) => {
                lenses.current[i] = el;
              }}
              className="absolute inset-0 overflow-hidden"
              style={{ zIndex: i === 0 ? 2 : 1 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- layered by hand */}
              <img
                src={s.src}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-cover"
                style={{
                  scale: String(zoom),
                  objectPosition: "50% 50%",
                  transformOrigin:
                    "calc(50% + var(--px, 0%)) calc(50% + var(--py, 0%))",
                }}
              />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 z-[999] rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]" />
        </div>

        {/* How to move, top right. */}
        <p className="pointer-events-none absolute top-[max(4vh,1.25rem)] right-[5vw] z-[96] text-[13px] font-medium text-[var(--ink)] opacity-75 transition-colors duration-700">
          <span className="[@media(pointer:coarse)]:hidden">
            Swipe or scroll
          </span>
          <span className="hidden [@media(pointer:coarse)]:inline">Swipe</span>
        </p>

        {/* The title and its line bottom left; the count, the bars and the arrows bottom right. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[96] flex flex-col gap-7 px-[5vw] pb-[max(5vh,1.5rem)] text-[var(--ink)] transition-colors duration-700 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="min-w-0">
            <Swap
              index={index}
              prev={prev}
              className="text-[clamp(2.6rem,6.6vw,6.25rem)] leading-[0.95] font-medium tracking-[-0.045em]"
            >
              {(i) => slides[i].title}
            </Swap>
            <Swap
              index={index}
              prev={prev}
              delay={80}
              className="mt-3 max-w-[34ch] text-[15px] leading-[22px] opacity-80"
            >
              {(i) => slides[i].caption ?? ""}
            </Swap>
          </div>
          <div className="pointer-events-auto flex shrink-0 items-center justify-between gap-6 md:justify-end">
            <div className="flex items-center gap-4">
              <span
                className="text-[14px] font-medium tabular-nums"
                aria-live="polite"
              >
                <span className="sr-only">
                  Project {index + 1} of {n}: {slide.title}.
                </span>
                <span aria-hidden="true">
                  <Swap index={index} prev={prev} inline>
                    {(i) => String(i + 1).padStart(2, "0")}
                  </Swap>
                  <span className="opacity-60">
                    {" "}
                    / {String(n).padStart(2, "0")}
                  </span>
                </span>
              </span>
              <div className="flex items-center">
                {slides.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show ${s.title}`}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => nav.current.to(i)}
                    className="group/bar grid h-10 cursor-pointer place-items-center px-1 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--ink)]"
                  >
                    <span
                      className={`block h-[2px] rounded-full bg-current transition-[width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === index ? "w-9 opacity-100" : "w-4 opacity-35 group-hover/bar:opacity-70"}`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  type="button"
                  aria-label={dir < 0 ? "Previous project" : "Next project"}
                  onClick={() => nav.current.step(dir)}
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-current/30 transition-[background-color,border-color,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/60 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] active:scale-95"
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="16"
                    height="16"
                    aria-hidden="true"
                    className={dir < 0 ? "rotate-180" : ""}
                  >
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes lens-in { from { transform: translateY(calc(var(--dir) * 135%)); } to { transform: none; } }
        @keyframes lens-out { from { transform: none; } to { transform: translateY(calc(var(--dir) * -135%)); } }
        @media (prefers-reduced-motion: reduce) { .lens-move { animation: none !important; } }
      `}</style>
      {/* The focus ring, drawn above the photos and the shade, which would otherwise cover the section's own
          outline. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] z-[1000] rounded-[2px] opacity-0 ring-2 ring-[var(--ink)] group-focus-visible/slider:opacity-100"
      />
    </section>
  );
}

/** Old and new text in one cell, clipped top and bottom only: the old leaves and the new arrives the way we moved. */
function Swap({
  index,
  prev,
  delay = 0,
  inline = false,
  className = "",
  children,
}: {
  index: number;
  prev: { index: number; dir: number } | null;
  delay?: number;
  inline?: boolean;
  className?: string;
  children: (i: number) => React.ReactNode;
}) {
  const dir = prev?.dir ?? 1;
  const part = (i: number, leaving: boolean) => (
    <span className="inline-block py-[0.12em] [clip-path:inset(0_-0.3em)]">
      <span
        className="lens-move inline-block"
        style={{
          ["--dir" as string]: dir,
          animation: prev
            ? `${leaving ? "lens-out" : "lens-in"} 1s ${SCENE} ${delay + (leaving ? 0 : 140)}ms both`
            : undefined,
        }}
      >
        {children(i)}
      </span>
    </span>
  );
  const Tag = inline ? "span" : "div";
  return (
    <Tag className={`${inline ? "inline-grid" : "grid"} ${className}`}>
      {prev && prev.index !== index && (
        <span
          key={`o${prev.index}-${index}`}
          aria-hidden="true"
          className="[grid-area:1/1]"
        >
          {part(prev.index, true)}
        </span>
      )}
      <span key={`i${index}`} className="[grid-area:1/1]">
        {part(index, false)}
      </span>
    </Tag>
  );
}

export default LensSlider;
