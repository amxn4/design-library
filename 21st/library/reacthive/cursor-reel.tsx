"use client";

import { useEffect, useRef, useState } from "react";

export type ReelItem = {
  src: string;
  alt: string;
  title: string;
  client?: string;
  tag?: string;
  href?: string;
};

type Props = {
  items: ReelItem[];
  /** How far the title trails the pointer, 0 (glued) to 1 (lazy). */
  lag?: number;
  className?: string;
};

const SCENE = "cubic-bezier(0.76, 0, 0.24, 1)";
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * A reel of full-screen frames that stack as you scroll: each one slides up over the last, which drifts back and
 * dims underneath. The title of the frame on screen rides with the pointer, trailing it a little, and hands
 * over to the next title as each frame takes the screen; the frame's tag sits on the right edge, level with it.
 */
export function CursorReel({ items, lag = 0.5, className = "" }: Props) {
  const host = useRef<HTMLElement>(null);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const caption = useRef<HTMLDivElement>(null);
  const settings = useRef({ lag });
  useEffect(() => {
    settings.current = { lag };
  });
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<{ index: number; dir: number } | null>(null);
  const n = items.length;

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let then = performance.now();
    let shown = 0;
    // Where the title is going and where it is: the pointer, or the middle of the screen when there's none.
    const aim = { x: window.innerWidth / 2, y: window.innerHeight / 2, has: false };
    const at = { x: aim.x, y: aim.y };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      aim.x = e.clientX;
      aim.y = e.clientY;
      aim.has = true;
      wake();
    };
    const onLeave = () => {
      aim.has = false;
      wake();
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    // The loop runs only while the reel is on screen and the title is still catching up with its aim; it sleeps
    // once the title has arrived and wakes on scroll, pointer or resize.
    let onScreen = false;
    let running = false;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (!onScreen && caption.current) caption.current.style.opacity = "0";
      wake();
    });
    io.observe(el);

    function tick() {
      if (!onScreen) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      // Every box is read before anything is written, so the frame never forces a second layout.
      const b = el.getBoundingClientRect();
      const tops = frames.current.map(
        (node) => node?.parentElement?.getBoundingClientRect().top ?? Infinity,
      );
      const vh = window.innerHeight;
      const inView = b.top < vh && b.bottom > 0;
      if (caption.current)
        caption.current.style.opacity =
          inView && b.top < vh * 0.5 && b.bottom > vh * 0.5 ? "1" : "0";
      if (!inView) {
        running = false;
        return;
      }
      // Each frame drifts and dims as the next one comes up over it (only the scroll's own position, eased by
      // the scroll itself, so this part is scrubbed: it's parallax).
      let now_ = 0;
      frames.current.forEach((node, i) => {
        if (!node) return;
        const top = tops[i];
        if (top <= vh * 0.5) now_ = i;
        const next = tops[i + 1] ?? Infinity;
        const cover = reduced ? 0 : clamp(1 - next / vh, 0, 1);
        // It drifts up a little under the incoming frame, a slower layer behind a faster one; the edge it
        // uncovers stays hidden under the frame coming up.
        node.style.transform = `translateY(${(-cover * 22).toFixed(2)}vh)`;
        node.style.filter = cover > 0.001 ? `brightness(${(1 - cover * 0.55).toFixed(3)})` : "";
      });
      if (now_ !== shown) {
        setPrev({ index: shown, dir: now_ > shown ? 1 : -1 });
        setActive(now_);
        shown = now_;
      }
      // The title follows with a time-corrected lag; without a pointer it rests in the middle.
      const tx = aim.has ? aim.x : window.innerWidth / 2;
      const ty = aim.has ? aim.y : vh / 2;
      const k = reduced ? 1 : 1 - Math.exp(-dt * (3 + (1 - settings.current.lag) * 14));
      at.x += (tx - at.x) * k;
      at.y += (ty - at.y) * k;
      const settled = Math.abs(tx - at.x) < 0.1 && Math.abs(ty - at.y) < 0.1;
      if (settled) {
        at.x = tx;
        at.y = ty;
      }
      if (caption.current) {
        caption.current.style.setProperty("--x", `${at.x.toFixed(1)}px`);
        caption.current.style.setProperty("--y", `${at.y.toFixed(1)}px`);
      }
      // The title has arrived: this frame is final until the scroll or the pointer moves.
      if (settled) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [n]);

  return (
    <section ref={host} aria-label="Reel" className={`relative bg-black text-white ${className}`}>
      {items.map((it, i) => (
        <div key={i} className="sticky top-0 h-svh overflow-hidden" style={{ zIndex: i + 1 }}>
          <div
            ref={(el) => {
              frames.current[i] = el;
            }}
            className="absolute inset-0 origin-top will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- stacked by hand */}
            <img src={it.src} alt={it.alt} draggable={false} className="size-full object-cover" />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_50%,rgba(0,0,0,0)_40%,rgba(0,0,0,0.35))]"
            />
          </div>
          {it.href && (
            <a
              href={it.href}
              className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-white"
            >
              <span className="sr-only">
                {it.client ? `${it.client}, ` : ""}
                {it.title}
              </span>
            </a>
          )}
        </div>
      ))}
      {/* The title that rides the pointer, and the tag on the right edge, level with it. */}
      <div
        ref={caption}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] opacity-0 transition-opacity duration-500"
      >
        <div className="absolute top-0 left-0 translate-x-[calc(var(--x)_+_18px)] translate-y-[calc(var(--y)_-_50%)]">
          <Swap
            index={active}
            prev={prev}
            className="text-[clamp(1.4rem,2.4vw,2.25rem)] leading-none font-semibold tracking-[-0.02em] uppercase"
          >
            {(i) => items[i].client ?? items[i].title}
          </Swap>
          <Swap
            index={active}
            prev={prev}
            delay={70}
            className="mt-1 text-[15px] leading-[20px] text-white/80"
          >
            {(i) => (items[i].client ? items[i].title : "")}
          </Swap>
        </div>
        <div className="absolute right-[3vw] hidden translate-y-[calc(var(--y)_-_50%)] text-[14px] font-medium md:block">
          <Swap index={active} prev={prev} delay={120}>
            {(i) => items[i].tag ?? ""}
          </Swap>
        </div>
      </div>
      <style>{`
        @keyframes reel-in { from { transform: translateY(calc(var(--dir) * 135%)); } to { transform: none; } }
        @keyframes reel-out { from { transform: none; } to { transform: translateY(calc(var(--dir) * -135%)); } }
        @media (prefers-reduced-motion: reduce) { .reel-move { animation: none !important; } }
      `}</style>
    </section>
  );
}

/** Old and new text in one cell, clipped top and bottom only: the old leaves and the new arrives the way we moved. */
function Swap({
  index,
  prev,
  delay = 0,
  className = "",
  children,
}: {
  index: number;
  prev: { index: number; dir: number } | null;
  delay?: number;
  className?: string;
  children: (i: number) => React.ReactNode;
}) {
  const dir = prev?.dir ?? 1;
  const part = (i: number, leaving: boolean) => (
    <span className="inline-block py-[0.12em] whitespace-nowrap [clip-path:inset(0_-0.3em)]">
      <span
        className="reel-move inline-block"
        style={{
          ["--dir" as string]: dir,
          animation: prev
            ? `${leaving ? "reel-out" : "reel-in"} 0.9s ${SCENE} ${delay + (leaving ? 0 : 110)}ms both`
            : undefined,
        }}
      >
        {children(i)}
      </span>
    </span>
  );
  return (
    <div className={`grid ${className}`}>
      {prev && prev.index !== index && (
        <span key={`o${prev.index}-${index}`} className="[grid-area:1/1]">
          {part(prev.index, true)}
        </span>
      )}
      <span key={`i${index}`} className="[grid-area:1/1]">
        {part(index, false)}
      </span>
    </div>
  );
}
