"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function GlowRing({
  title = "Always listening for what matters",
  description = "A living ring that reacts as you move toward it.",
  className,
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const c = cv.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, size = 0, amp = 0.35, ampT = 0.35;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = () => {
      size = el.clientWidth;
      c.width = c.height = size * dpr;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / (r.width / 2);
      ampT = 0.35 + Math.max(0, 1.2 - d) * 0.9;
    };
    const leave = () => (ampT = 0.35);
    window.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    const N = 220;
    const draw = (now: number) => {
      const t = reduce ? 3 : now / 1000;
      amp += (ampT - amp) * 0.06;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2, R = size * 0.3;
      const dark = document.documentElement.classList.contains("dark") || matchMedia("(prefers-color-scheme: dark)").matches;
      ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2;
          const w = Math.sin(a * 3 + t * (0.9 + layer * 0.3) + layer) * 0.5 + Math.sin(a * 5 - t * (1.3 + layer * 0.2)) * 0.3 + Math.sin(a * 2 + t * 0.5) * 0.4;
          const r = R * (1 + w * 0.032 * amp * 2.2) + layer * 2.5;
          const x = cx + Math.cos(a) * r, y = cx + Math.sin(a) * r;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        const g = ctx.createConicGradient(t * 0.5 + layer, cx, cx);
        const hues = dark ? ["255,214,153", "255,139,139", "255,255,255", "255,214,153"] : ["217,119,6", "225,29,72", "30,30,30", "217,119,6"];
        hues.forEach((h, k) => g.addColorStop(k / (hues.length - 1), `rgba(${h},${dark ? 0.9 : 0.8})`));
        ctx.strokeStyle = g;
        ctx.lineWidth = layer === 0 ? 3 : 1.5;
        ctx.shadowColor = dark ? "rgba(255,170,120,.9)" : "rgba(217,119,6,.5)";
        ctx.shadowBlur = size * (0.04 + amp * 0.05) * (layer === 0 ? 1 : 0.5);
        ctx.stroke();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section className={cn("relative flex min-h-[620px] w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground", className)}>
      <div ref={box} className="relative aspect-square w-full max-w-md">
        <canvas ref={cv} role="img" aria-label="Animated glowing ring" className="absolute inset-0 size-full" />
        <div className="absolute inset-0 grid place-items-center text-center">
          <div className="max-w-[12rem]">
            <h2 className="text-balance text-xl font-semibold leading-snug tracking-tight">{title}</h2>
            <p className="mt-2 text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
