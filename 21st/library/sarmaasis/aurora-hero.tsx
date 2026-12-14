"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function AuroraHero({
  badge = "New: realtime collaboration",
  title = "Build the interface",
  highlight = "people remember.",
  description = "A calm, fast foundation for products that feel considered. Ship the details most teams run out of time for.",
  primary = "Get started",
  secondary = "Read the docs",
  className,
}: {
  badge?: string;
  title?: string;
  highlight?: string;
  description?: string;
  primary?: string;
  secondary?: string;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);

  // Pointer position eases into two CSS variables, so React never re-renders on move.
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0.5, ty = 0.5, x = 0.5, y = 0.5;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
    };
    const loop = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    el.addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    return () => {
      el.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={root} className={cn("relative isolate flex min-h-[600px] w-full items-center justify-center overflow-hidden bg-background px-6 py-24 text-foreground [--px:0.5] [--py:0.5]", className)}>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 size-[44rem] rounded-full bg-emerald-400/25 blur-[110px] dark:bg-emerald-500/20 [animation:aur-a_18s_ease-in-out_infinite] motion-reduce:animate-none" style={{ translate: "calc(-80% + var(--px) * 90px) calc(-70% + var(--py) * 60px)" }} />
        <div className="absolute left-1/2 top-1/2 size-[38rem] rounded-full bg-amber-300/30 blur-[110px] dark:bg-amber-400/15 [animation:aur-b_22s_ease-in-out_infinite] motion-reduce:animate-none" style={{ translate: "calc(-10% - var(--px) * 70px) calc(-60% + var(--py) * 80px)" }} />
        <div className="absolute left-1/2 top-1/2 size-[34rem] rounded-full bg-rose-400/25 blur-[110px] dark:bg-rose-500/15 [animation:aur-c_26s_ease-in-out_infinite] motion-reduce:animate-none" style={{ translate: "calc(-50% + var(--px) * 50px) calc(-10% - var(--py) * 50px)" }} />
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,color-mix(in_oklab,currentColor_7%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,currentColor_7%,transparent)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.18] mix-blend-overlay [background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E&quot;)]" />
      </div>

      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="relative inline-flex items-center gap-2 overflow-hidden rounded-full border bg-background/60 px-3.5 py-1.5 text-xs font-medium backdrop-blur">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {badge}
          <span aria-hidden="true" className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-foreground/10 to-transparent [animation:aur-shine_4.5s_ease-in-out_infinite] motion-reduce:hidden" />
        </span>
        <h1 className="mt-7 text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
          {title} <span className="text-muted-foreground">{highlight}</span>
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href="#" className="group inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background outline-none transition-[transform,opacity] hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]">
            {primary}
            <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          <a href="#" className="inline-flex h-11 items-center rounded-full border bg-background/60 px-6 text-sm font-medium outline-none backdrop-blur transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]">{secondary}</a>
        </div>
      </div>
      <style>{`@keyframes aur-a{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(8%,10%) scale(1.15)}}@keyframes aur-b{0%,100%{transform:translate(0,0) scale(1.1)}50%{transform:translate(-10%,6%) scale(.9)}}@keyframes aur-c{0%,100%{transform:translate(0,0)}50%{transform:translate(6%,-10%) scale(1.2)}}@keyframes aur-shine{0%,60%{transform:translateX(0)}100%{transform:translateX(420%)}}`}</style>
    </section>
  );
}
