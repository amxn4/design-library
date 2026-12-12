"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type BlindsSlide = { src: string; alt: string; title: string; caption?: string };

type Props = {
  slides: BlindsSlide[];
  /** How many slats the photo turns over in. */
  slats?: number;
  /** Which way the slats run: upright, turning sideways, or level, turning over like venetian blinds. */
  orientation?: "vertical" | "horizontal";
  /** Seconds each slide stays before the next; the line along the bottom fills as it counts. 0 turns autoplay off. */
  interval?: number;
  /** How long each slat takes to turn, in seconds. */
  duration?: number;
  className?: string;
};

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

/**
 * A full-screen slider where each photo turns over in slats, like blinds. Every slat carries a strip of the
 * old photo on its front and the same strip of the new one on its back, and they turn one after another,
 * starting from the side the pointer is on. Arrows, swipes, the arrow keys and autoplay all move it; a line
 * along the bottom fills as the next slide comes due.
 */
export function BlindsSlider({
  slides,
  slats = 12,
  orientation = "vertical",
  interval = 6,
  duration = 1.2,
  className = "",
}: Props) {
  const host = useRef<HTMLElement>(null);
  const base = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // The slide before, and which way we went, for the words' hand-over.
  const [prev, setPrev] = useState<{ index: number; dir: number } | null>(null);
  const state = useRef({
    index: 0,
    busy: false,
    paused: false,
    timer: null as Animation | null,
    pointer: null as { x: number; y: number } | null,
  });
  const goRef = useRef<(to: number, origin?: number) => void>(() => {});
  const n = slides.length;

  // Every slide loaded and decoded up front, so each turn starts at once.
  useEffect(() => {
    slides.forEach((sl) => {
      const img = new Image();
      img.src = sl.src;
      img.decode().catch(() => {});
    });
  }, [slides]);

  // The countdown: the line fills from the left over the interval, then the next slide comes.
  const countdown = useCallback(() => {
    const s = state.current;
    const el = line.current;
    s.timer?.cancel();
    s.timer = null;
    if (!el || !interval || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = el.animate(
      { transform: ["scaleX(0)", "scaleX(1)"], transformOrigin: ["left", "left"] },
      { duration: interval * 1000, easing: "linear", fill: "forwards" },
    );
    if (s.paused) t.pause();
    t.onfinish = () => goRef.current(s.index + 1);
    s.timer = t;
  }, [interval]);

  // On a change the filled part drains away to the right, rather than snapping back.
  const drain = () => {
    const s = state.current;
    const el = line.current;
    if (!el) return;
    const t = s.timer;
    const k = t ? Math.min(1, Number(t.currentTime ?? 0) / (interval * 1000 || 1)) : 0;
    t?.cancel();
    s.timer = null;
    if (k > 0)
      el.animate(
        { transform: [`scaleX(${k})`, "scaleX(0)"], transformOrigin: ["right", "right"] },
        { duration: 600, easing: EASE },
      );
  };

  const turn = (from: number, next: number, dir: number, origin?: number) => {
    const s = state.current;
    const el = host.current;
    const box = stage.current;
    const under = base.current;
    if (!el || !box || !under) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const upright = orientation === "vertical";
    const span = upright ? w : h;
    const count = Math.max(2, Math.round(slats));
    const ms = duration * 1000;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const oldSrc = slides[from].src;
    const newSrc = slides[next].src;
    // Where the turn starts along the slats: the pointer if it's over the slider, else the side we're heading.
    const p = s.pointer;
    const o = origin ?? (p ? (upright ? p.x / w : p.y / h) : dir > 0 ? 1 : 0);

    const handOver = () => {
      under.src = newSrc;
      under.alt = slides[next].alt;
      drain();
      setPrev({ index: from, dir });
      s.index = next;
      setIndex(next);
    };
    const finish = () => {
      box.replaceChildren();
      s.busy = false;
      countdown();
    };

    // With reduced motion: the old photo simply fades off the new one.
    if (reduced) {
      const top = document.createElement("img");
      top.src = oldSrc;
      top.alt = "";
      Object.assign(top.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        maxWidth: "none",
      });
      box.append(top);
      handOver();
      top
        .animate({ opacity: [1, 0] }, { duration: 400, fill: "forwards" })
        .finished.then(finish, finish);
      return;
    }

    // One strip of a photo, cut from the whole frame so it lines up with its neighbours.
    const face = (src: string, at: number, back: boolean) => {
      const f = document.createElement("div");
      Object.assign(f.style, {
        position: "absolute",
        inset: "0",
        overflow: "hidden",
        backfaceVisibility: "hidden",
        transform: back ? (upright ? "rotateY(180deg)" : "rotateX(180deg)") : "",
      });
      f.style.setProperty("-webkit-backface-visibility", "hidden");
      const im = document.createElement("img");
      im.src = src;
      im.alt = "";
      im.draggable = false;
      Object.assign(im.style, {
        position: "absolute",
        maxWidth: "none",
        left: upright ? `${-at}px` : "0",
        top: upright ? "0" : `${-at}px`,
        width: `${w}px`,
        height: `${h}px`,
        objectFit: "cover",
      });
      // Each face darkens slightly as it turns away from the light and clears as it turns toward it, so the
      // slats read as real surfaces.
      const dark = document.createElement("div");
      Object.assign(dark.style, {
        position: "absolute",
        inset: "0",
        background: "#000",
        opacity: back ? "0.22" : "0",
      });
      f.append(im, dark);
      return { f, dark };
    };

    const R = upright ? "rotateY" : "rotateX";
    const deg = (upright ? -180 : 180) * dir;
    const lift = Math.min(w, h) * 0.05;
    const spread = ms * 0.6;
    const reach = Math.max(o, 1 - o) || 1;
    const timing = (delay: number): KeyframeAnimationOptions => ({
      duration: ms,
      delay,
      easing: EASE,
      fill: "both",
    });
    const plays: { el: Element; frames: Keyframe[]; delay: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = Math.round((i * span) / count);
      const b = Math.round(((i + 1) * span) / count);
      const slat = document.createElement("div");
      Object.assign(slat.style, {
        position: "absolute",
        transformStyle: "preserve-3d",
        left: upright ? `${a}px` : "0",
        top: upright ? "0" : `${a}px`,
        // One pixel wider than its share, under the next slat, so no seam ever opens between them.
        width: upright ? `${b - a + (i < count - 1 ? 1 : 0)}px` : `${w}px`,
        height: upright ? `${h}px` : `${b - a + (i < count - 1 ? 1 : 0)}px`,
      });
      const front = face(oldSrc, a, false);
      const back = face(newSrc, a, true);
      slat.append(front.f, back.f);
      box.append(slat);
      // Slats nearest the start turn first, the rest follow in a wave.
      const delay = (Math.abs((i + 0.5) / count - o) / reach) * spread;
      plays.push(
        {
          el: slat,
          delay,
          frames: [
            { transform: `translateZ(0px) ${R}(0deg)` },
            { transform: `translateZ(${lift}px) ${R}(${deg / 2}deg)` },
            { transform: `translateZ(0px) ${R}(${deg}deg)` },
          ],
        },
        { el: front.dark, delay, frames: [{ opacity: 0 }, { opacity: 0.22 }, { opacity: 0.22 }] },
        { el: back.dark, delay, frames: [{ opacity: 0.22 }, { opacity: 0.22 }, { opacity: 0 }] },
      );
    }

    // Two frames for the slats to paint the old photo over the frame, then the new one goes in underneath and
    // they start to turn. Wherever slats part as they stand on edge, the new photo shows through, never the ground.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        handOver();
        const runs = plays.map((p) => p.el.animate(p.frames, timing(p.delay)));
        Promise.all(runs.map((r) => r.finished)).then(finish, finish);
      }),
    );
  };

  const go = useCallback(
    (to: number, origin?: number) => {
      const s = state.current;
      if (s.busy || n < 2) return;
      const next = ((to % n) + n) % n;
      if (next === s.index) return;
      const dir = to > s.index ? 1 : -1;
      const from = s.index;
      s.busy = true;
      const img = new Image();
      img.src = slides[next].src;
      // Only once the new photo is ready, so the slats never turn over onto nothing.
      img
        .decode()
        .catch(() => {})
        .then(() => turn(from, next, dir, origin));
    },
    // turn reads the same props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n, slides, slats, orientation, duration, countdown],
  );

  useEffect(() => {
    goRef.current = go;
  });

  // Start the clock, and hold it while the slider is off screen.
  useEffect(() => {
    countdown();
    const el = host.current!;
    const s = state.current;
    const io = new IntersectionObserver(([e]) => {
      s.paused = !e.isIntersecting;
      if (e.isIntersecting) s.timer?.play();
      else s.timer?.pause();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      s.timer?.cancel();
    };
  }, [countdown]);

  // Keys, swipes, and where the pointer is.
  useEffect(() => {
    const el = host.current!;
    const s = state.current;
    const at = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    const onKey = (e: KeyboardEvent) => {
      if (!el.contains(document.activeElement) && document.activeElement !== document.body) return;
      if (e.key === "ArrowRight") go(s.index + 1, 1);
      if (e.key === "ArrowLeft") go(s.index - 1, 0);
    };
    let start: { x: number; y: number } | null = null;
    const move = (e: PointerEvent) => (s.pointer = at(e));
    const leave = () => (s.pointer = null);
    const down = (e: PointerEvent) => {
      start = (e.target as Element).closest("button") ? null : at(e);
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const end = at(e);
      const dx = end.x - start.x;
      // A swipe turns from where the finger set down.
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.y - start.y)) {
        const upright = orientation === "vertical";
        go(
          s.index + (dx < 0 ? 1 : -1),
          upright ? start.x / el.clientWidth : start.y / el.clientHeight,
        );
      }
      start = null;
    };
    window.addEventListener("keydown", onKey);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
    };
  }, [go, orientation]);

  const slide = slides[index];
  return (
    <section
      ref={host}
      aria-roledescription="carousel"
      aria-label="Featured work"
      className={`relative h-svh min-h-[34rem] touch-pan-y overflow-hidden bg-black text-white select-none ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- swapped by hand under the slats */}
      <img
        ref={base}
        src={slides[0].src}
        alt={slides[0].alt}
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        ref={stage}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [perspective:1800px] [transform-style:preserve-3d]"
      />
      {/* Shade under the words. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.6),rgba(0,0,0,0)_55%)]"
      />

      <div className="pointer-events-none absolute inset-x-[5vw] bottom-[5vh]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[44rem]">
            <Swap
              index={index}
              prev={prev}
              className="text-[clamp(3rem,8vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.045em]"
              words
            >
              {(i) => slides[i].title}
            </Swap>
            <Swap index={index} prev={prev} delay={90} className="mt-3 text-[16px] leading-[22px]">
              {(i) => <span className="opacity-80">{slides[i].caption ?? ""}</span>}
            </Swap>
          </div>
          <div className="pointer-events-auto flex items-center gap-3">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => go(index + d)}
                aria-label={d < 0 ? "Previous slide" : "Next slide"}
                className="grid size-12 place-items-center rounded-full bg-white/15 backdrop-blur-md transition-[background-color,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/30 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d={d < 0 ? "M11 4 6 9l5 5" : "m7 4 5 5-5 5"}
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
          </div>
        </div>
        {/* The count, and the line that fills as the next slide comes due. */}
        <div className="mt-6 flex items-center gap-4 text-[14px] font-medium tabular-nums">
          <Swap index={index} prev={prev}>
            {(i) => <span className="opacity-80">{String(i + 1).padStart(2, "0")}</span>}
          </Swap>
          <div aria-hidden="true" className="relative h-px flex-1 bg-white/25">
            <div ref={line} className="absolute inset-0 origin-left scale-x-0 bg-white" />
          </div>
          <span className="opacity-80">{String(n).padStart(2, "0")}</span>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Slide {index + 1} of {n}: {slide.title}
      </p>
      <style>{`
        @keyframes blinds-in { from { transform: translateY(calc(var(--dir) * 170%)); } to { transform: none; } }
        @keyframes blinds-out { from { transform: none; } to { transform: translateY(calc(var(--dir) * -170%)); } }
        @media (prefers-reduced-motion: reduce) { .blinds-move { animation: none !important; } .blinds-leave { display: none; } }
      `}</style>
    </section>
  );
}

/** Old and new text in one cell: the old leaves and the new arrives in the direction of travel, clipped top and bottom only. */
function Swap({
  index,
  prev,
  words = false,
  delay = 0,
  className = "",
  children,
}: {
  index: number;
  prev: { index: number; dir: number } | null;
  words?: boolean;
  delay?: number;
  className?: string;
  children: (i: number) => ReactNode;
}) {
  const dir = prev?.dir ?? 1;
  const parts = (i: number, leaving: boolean) => {
    const content = children(i);
    const pieces = words && typeof content === "string" ? content.split(" ") : [content];
    return pieces.map((piece, w) => (
      <span key={w} className="inline-block py-[0.15em] [clip-path:inset(0_-0.3em)]">
        <span
          className="blinds-move inline-block"
          style={{
            ["--dir" as string]: dir,
            animation: prev
              ? `${leaving ? "blinds-out" : "blinds-in"} 1s cubic-bezier(0.76, 0, 0.24, 1) ${delay + w * 55 + (leaving ? 0 : 120)}ms both`
              : undefined,
          }}
        >
          {piece}
          {words && w < pieces.length - 1 ? " " : null}
        </span>
      </span>
    ));
  };
  return (
    <div className={`grid ${className}`}>
      {prev && prev.index !== index && (
        <div
          key={`out-${prev.index}-${index}`}
          aria-hidden="true"
          className="blinds-leave [grid-area:1/1]"
        >
          {parts(prev.index, true)}
        </div>
      )}
      <div key={`in-${index}`} className="[grid-area:1/1]">
        {parts(index, false)}
      </div>
    </div>
  );
}
