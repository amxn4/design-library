"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Mode = "idle" | "listening" | "speaking";

const defaultCopy: Record<Mode, { label: string; hint: string }> = {
  idle: { label: "Tap to talk", hint: "Your microphone is off." },
  listening: { label: "Listening", hint: "Go ahead, I am listening." },
  speaking: { label: "Speaking", hint: "Tap to interrupt." },
};

const BARS = 28;

export function VoiceOrb({ copy = defaultCopy, className }: { copy?: Record<Mode, { label: string; hint: string }>; className?: string }) {
  const [mode, setMode] = useState<Mode>("idle");
  const root = useRef<HTMLDivElement>(null);

  // The level is written straight to CSS variables, so the animation never re-renders React.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let level = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const t = (now - start) / 1000;
      const target = mode === "idle" ? 0 : mode === "listening" ? 0.35 + 0.3 * Math.abs(Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1)) : 0.45 + 0.45 * Math.abs(Math.sin(t * 5.1) * Math.sin(t * 1.7));
      level += ((reduce ? (mode === "idle" ? 0 : 0.4) : target) - level) * 0.12;
      el.style.setProperty("--lvl", level.toFixed(3));
      for (let i = 0; i < BARS; i++) {
        const wave = Math.abs(Math.sin(t * (mode === "speaking" ? 6 : 3) + i * 0.55)) * 0.7 + 0.3;
        el.style.setProperty(`--b${i}`, (0.08 + level * wave * 0.92).toFixed(3));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  const next: Mode = mode === "idle" ? "listening" : mode === "listening" ? "speaking" : "idle";

  return (
      <div ref={root} className={cn("flex w-full max-w-md flex-col items-center text-center text-foreground [--lvl:0]", className)}>

        <button
          type="button"
          onClick={() => setMode(next)}
          aria-label={`${copy[mode].label}. ${next === "idle" ? "Press to stop" : next === "listening" ? "Press to start" : "Press to continue"}`}
          className="group relative grid size-56 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500 opacity-30 blur-2xl" style={{ transform: "scale(calc(0.8 + var(--lvl) * 0.45))" }} />
          <span aria-hidden="true" className="absolute inset-4 rounded-full border border-foreground/10" style={{ transform: "scale(calc(1 + var(--lvl) * 0.12))", opacity: "calc(0.3 + var(--lvl))" }} />
          <span aria-hidden="true" className="absolute inset-9 rounded-full border border-foreground/15" style={{ transform: "scale(calc(1 + var(--lvl) * 0.2))" }} />
          <span
            aria-hidden="true"
            className="relative size-32 rounded-full bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500 shadow-xl shadow-violet-500/30 ring-1 ring-white/20 transition-[filter] duration-500 group-hover:brightness-110"
            style={{ transform: "scale(calc(1 + var(--lvl) * 0.16))", filter: mode === "idle" ? "saturate(0.35) brightness(0.9)" : undefined }}
          >
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.55),transparent_45%)]" />
          </span>
        </button>

        <div className="mt-8 flex h-10 items-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => (
            <span key={i} className={cn("w-[3px] origin-center rounded-full transition-colors duration-500", mode === "idle" ? "bg-muted-foreground/30" : "bg-foreground/70")} style={{ height: 40, transform: `scaleY(var(--b${i}, 0.08))` }} />
          ))}
        </div>

        <p role="status" className="mt-6 text-base font-medium">{copy[mode].label}</p>
        <p className="mt-1 text-sm text-muted-foreground">{copy[mode].hint}</p>
      </div>
  );
}
