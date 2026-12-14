"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type GalleryItem = { title: string; subtitle: string; hue: number };

const defaults: GalleryItem[] = [
  { title: "Dawn", subtitle: "Warm light, long shadows", hue: 40 },
  { title: "Tide", subtitle: "Slow blues and greens", hue: 200 },
  { title: "Ember", subtitle: "Low glow, high contrast", hue: 20 },
  { title: "Moss", subtitle: "Soft, quiet, organic", hue: 140 },
  { title: "Dusk", subtitle: "Rose into charcoal", hue: 350 },
  { title: "Sand", subtitle: "Dry, bright, minimal", hue: 85 },
];

export function PerspectiveGallery({
  title = "Your work, front and centre.",
  description = "Move the pointer across the strip, or use the arrow keys.",
  items = defaults,
  className,
}: {
  title?: string;
  description?: string;
  items?: GalleryItem[];
  className?: string;
}) {
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef(active);
  const target = useRef(active);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    target.current = active;
  }, [active]);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const loop = () => {
      pos.current += (target.current - pos.current) * (reduce ? 1 : 0.1);
      const w = Math.min(280, (stage.current?.clientWidth ?? 800) * 0.46);
      cards.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos.current;
        const a = Math.min(Math.abs(d), 3);
        el.style.transform = `translate3d(${d * w * 0.74}px,0,${-a * 110}px) rotateY(${Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.4) * 38}deg) scale(${1 - a * 0.04})`;
        el.style.opacity = String(1 - Math.min(a / 3.4, 0.85));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [items.length]);

  const clamp = (n: number) => Math.max(0, Math.min(items.length - 1, n));

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") setActive((a) => clamp(a + 1));
        if (e.key === "ArrowLeft") setActive((a) => clamp(a - 1));
      }}
      className={cn("relative flex min-h-[600px] w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-20 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", className)}
    >
      <h2 className="max-w-2xl text-balance text-center text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{title}</h2>
      <p className="mt-4 text-center text-sm text-muted-foreground">{description}</p>

      <div
        ref={stage}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setActive(clamp(Math.round(((e.clientX - r.left) / r.width) * (items.length - 1))));
        }}
        className="relative mt-12 h-80 w-full max-w-5xl [perspective:1400px] [transform-style:preserve-3d]"
      >
        {items.map((it, i) => (
          <div key={it.title} ref={(el) => { cards.current[i] = el; }} className="absolute left-1/2 top-0 h-full w-[min(15rem,52vw)] -ml-[min(7.5rem,26vw)] will-change-transform">
            <button
              type="button"
              aria-label={`${it.title}, ${it.subtitle}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className="group relative block size-full overflow-hidden rounded-3xl border border-white/20 text-left shadow-2xl shadow-black/25 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              style={{ background: `radial-gradient(120% 90% at 25% 15%, oklch(0.88 0.13 ${it.hue}), transparent 55%), radial-gradient(100% 80% at 85% 90%, oklch(0.55 0.17 ${it.hue + 40}), transparent 60%), oklch(0.28 0.05 ${it.hue + 20})` }}
            >
              <span aria-hidden="true" className="absolute inset-0 opacity-30 mix-blend-overlay [background-image:repeating-linear-gradient(115deg,transparent_0_14px,rgba(255,255,255,.35)_14px_15px)]" />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-5 pt-12 text-white">
                <span className="block text-lg font-semibold tracking-tight">{it.title}</span>
                <span className="block text-xs text-white/75">{it.subtitle}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center gap-4">
        <button type="button" aria-label="Previous" onClick={() => setActive((a) => clamp(a - 1))} disabled={active === 0} className="grid size-10 place-items-center rounded-full border outline-none transition-[background-color,transform,opacity] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:opacity-30">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
        </button>
        <p className="w-16 text-center text-sm tabular-nums text-muted-foreground" aria-live="polite">{active + 1} / {items.length}</p>
        <button type="button" aria-label="Next" onClick={() => setActive((a) => clamp(a + 1))} disabled={active === items.length - 1} className="grid size-10 place-items-center rounded-full border outline-none transition-[background-color,transform,opacity] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:opacity-30">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
    </section>
  );
}
