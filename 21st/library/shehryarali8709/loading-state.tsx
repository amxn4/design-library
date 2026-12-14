"use client";

import { useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────
 * LOADING STATE — pixel-grid status pill for long-running work
 *
 * A 3×3 pixel grid animates inside a soft pill, next to a
 * shimmering label, an optional hint line, and a live elapsed
 * timer in a mono chip.
 *
 * Variants:
 *   Drive  — square cells, chevron wavefront driving right
 *   Dots   — same wavefront, circular cells
 *   Orbit  — a comet lapping the grid perimeter
 *   Ripple — the centre lights first, then rings outward
 *
 * Reduced motion freezes the grid to its dim state; the
 * timer still ticks. Tokens, keyframes and light/dark values
 * ship inside this file (scoped under `.ui-scope`).
 * ───────────────────────────────────────────────────────── */

const CSS = String.raw`
.ui-scope{--ink:#141416;--ink-2:#55555e;--ink-3:#8b8b94;--surface:#ffffff;--inset:#f3f3f5;--line:rgba(17,17,20,.09);--accent:#3d9aff;--accent-ink:#1a6fd6;--shadow-hairline:0 0 0 1px var(--line);--shadow-card:0 1px 2px rgba(0,0,0,.05),0 4px 12px rgba(0,0,0,.05);color:var(--ink)}
.dark .ui-scope{--ink:#f2f2f4;--ink-2:#b4b4bc;--ink-3:#7f7f89;--surface:#1a1a1e;--inset:#222228;--line:rgba(255,255,255,.1);--accent:#5aa9ff;--accent-ink:#7bb8ff;--shadow-card:0 1px 2px rgba(0,0,0,.3),0 4px 12px rgba(0,0,0,.3)}
.ui-scope .bg-surface{background-color:var(--surface)}
.ui-scope .bg-inset{background-color:var(--inset)}
.ui-scope .text-ink{color:var(--ink)}
.ui-scope .text-ink-2{color:var(--ink-2)}
.ui-scope .text-ink-3{color:var(--ink-3)}
.ui-scope .shadow-hairline{box-shadow:var(--shadow-hairline)}
.ui-scope .shadow-card{box-shadow:var(--shadow-hairline),var(--shadow-card)}
@keyframes pixel-on{0%,100%{opacity:.15}18%,42%{opacity:1}62%{opacity:.15}}
@keyframes shimmer-text{from{background-position:200% 0}to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.ui-scope [style*="pixel-on"],.ui-scope [style*="shimmer-text"]{animation:none!important}}
`;

const chevron = Array.from({ length: 9 }, (_, i) => {
  const r = Math.floor(i / 3), c = i % 3;
  return (c + Math.abs(r - 1)) * 90;
});

const ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
const orbit = Array.from({ length: 9 }, (_, i) => {
  const k = ORBIT_ORDER.indexOf(i);
  return k === -1 ? null : k * 110;
});

/* centre first, then the ring: Chebyshev distance from the middle cell */
const ripple = Array.from({ length: 9 }, (_, i) => {
  const r = Math.floor(i / 3), c = i % 3;
  return Math.max(Math.abs(r - 1), Math.abs(c - 1)) * 170;
});

const PATTERNS: Record<string, { delays: (number | null)[]; dur: number; round: boolean }> = {
  Drive: { delays: chevron, dur: 650, round: false },
  Dots: { delays: chevron, dur: 650, round: true },
  Orbit: { delays: orbit, dur: 950, round: false },
  Ripple: { delays: ripple, dur: 900, round: true },
};

export type LoadingStateVariant = "Drive" | "Dots" | "Orbit" | "Ripple";
export type LoadingStateTone = "ink" | "accent";

function LoaderGrid({
  delays,
  dur,
  round,
  tone,
}: {
  delays: (number | null)[];
  dur: number;
  round: boolean;
  tone: LoadingStateTone;
}) {
  return (
    <span aria-hidden className="grid shrink-0 grid-cols-[repeat(3,4px)] gap-[2px]">
      {delays.map((delay, index) => (
        <span
          key={index}
          className={`size-[4px] ${round ? "rounded-full" : "rounded-[1px]"}`}
          style={{
            background: tone === "accent" ? "var(--accent)" : "var(--ink)",
            opacity: delay === null ? 0.07 : 0.15,
            animation: delay === null ? "none" : `pixel-on ${dur}ms ease-in-out ${delay}ms infinite`,
          }}
        />
      ))}
    </span>
  );
}

function useElapsed() {
  const [ds, setDs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDs((d) => d + 1), 100);
    return () => clearInterval(t);
  }, []);
  const total = ds / 10;
  if (total < 60) return `${total.toFixed(1)}s`;
  return `${Math.floor(total / 60)}m ${(total % 60).toFixed(1)}s`;
}

export default function LoadingState({
  label = "Working",
  hint,
  variant = "Drive",
  tone = "ink",
  timer = true,
  className = "",
}: {
  /** the shimmering status line */
  label?: string;
  /** quiet second line, e.g. what the agent is doing right now */
  hint?: string;
  variant?: LoadingStateVariant | string;
  /** colour of the pixel grid */
  tone?: LoadingStateTone;
  /** show the live elapsed chip */
  timer?: boolean;
  className?: string;
}) {
  const elapsed = useElapsed();
  const { delays, dur, round } = PATTERNS[variant] ?? PATTERNS.Drive;

  return (
    <div
      role="status"
      className={`ui-scope inline-flex w-fit items-center gap-3 rounded-full bg-surface py-1.5 pl-1.5 pr-1.5 shadow-card ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-inset">
        <LoaderGrid delays={delays} dur={dur} round={round} tone={tone} />
      </span>

      <span className="flex min-w-0 flex-col gap-[2px] pr-1 leading-none">
        <span
          className="bg-clip-text text-[13px] font-medium leading-[16px] text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--ink-3) 35%, var(--ink) 50%, var(--ink-3) 65%)",
            backgroundSize: "200% 100%",
            animation: "shimmer-text 1.4s linear infinite",
          }}
        >
          {label}
        </span>
        {hint && <span className="truncate text-[11px] leading-[14px] text-ink-3">{hint}</span>}
      </span>

      {timer && (
        <span className="ml-auto rounded-full bg-inset px-2 py-[5px] font-mono text-[11px] leading-none text-ink-2 tabular-nums">
          {elapsed}
        </span>
      )}
    </div>
  );
}
