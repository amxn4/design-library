"use client";

import { useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Cloud, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "violet" | "sky" | "amber" | "zinc" | "emerald" | "rose";

export interface StorageSegment {
  key: string;
  label: string;
  /** Size in GB. */
  size: number;
  files: number;
  tone: Tone;
}

export interface StorageUsageRingProps {
  title?: string;
  segments?: StorageSegment[];
  /** Capacity in GB. */
  capacity?: number;
  planName?: string;
  upgradeCapacity?: number;
  upgradePlanName?: string;
  upgradePrice?: string;
  onUpgrade?: () => void;
  className?: string;
}

const TONES: Record<Tone, { stroke: string; dot: string }> = {
  violet: { stroke: "stroke-violet-500 dark:stroke-violet-400", dot: "bg-violet-500 dark:bg-violet-400" },
  sky: { stroke: "stroke-sky-400 dark:stroke-sky-400", dot: "bg-sky-400 dark:bg-sky-400" },
  amber: { stroke: "stroke-amber-400 dark:stroke-amber-300", dot: "bg-amber-400 dark:bg-amber-300" },
  zinc: { stroke: "stroke-zinc-300 dark:stroke-zinc-500", dot: "bg-zinc-300 dark:bg-zinc-500" },
  emerald: { stroke: "stroke-emerald-400 dark:stroke-emerald-400", dot: "bg-emerald-400 dark:bg-emerald-400" },
  rose: { stroke: "stroke-rose-400 dark:stroke-rose-400", dot: "bg-rose-400 dark:bg-rose-400" },
};

const DEFAULT_SEGMENTS: StorageSegment[] = [
  { key: "photos", label: "Photos", size: 28.6, files: 12480, tone: "violet" },
  { key: "videos", label: "Videos", size: 21.3, files: 342, tone: "sky" },
  { key: "documents", label: "Documents", size: 14.2, files: 3906, tone: "amber" },
  { key: "other", label: "Other", size: 8.3, files: 1127, tone: "zinc" },
];

const SIZE = 156;
const STROKE = 13;
const R = (SIZE - STROKE) / 2 - 4;
const C = 2 * Math.PI * R;
const GAP = 4;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

function useCountUp(value: number) {
  const [display, setDisplay] = useState(0);
  const current = useRef(0);
  useEffect(() => {
    const c = animate(current.current, value, {
      duration: 1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        current.current = v;
        setDisplay(v);
      },
    });
    return () => c.stop();
  }, [value]);
  return display;
}

function formatGB(v: number) {
  return `${v.toFixed(1)} GB`;
}

export function StorageUsageRing({
  title = "Storage",
  segments = DEFAULT_SEGMENTS,
  capacity: initialCapacity = 100,
  planName = "Basic",
  upgradeCapacity = 200,
  upgradePlanName = "Pro",
  upgradePrice = "$4.99/mo",
  onUpgrade,
  className,
}: StorageUsageRingProps) {
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);
  const [upgrade, setUpgrade] = useState<"idle" | "loading" | "done">("idle");
  const capacity = upgrade === "done" ? upgradeCapacity : initialCapacity;
  const plan = upgrade === "done" ? upgradePlanName : planName;

  const used = segments.reduce((a, s) => a + s.size, 0);
  const free = Math.max(capacity - used, 0);
  const ratio = capacity ? used / capacity : 0;
  const activeKey = hoverKey ?? pinnedKey;
  const active = segments.find((s) => s.key === activeKey) ?? null;
  const usedDisplay = useCountUp(active ? active.size : used);

  useEffect(() => {
    if (upgrade !== "loading") return;
    const t = setTimeout(() => {
      setUpgrade("done");
      onUpgrade?.();
    }, 1300);
    return () => clearTimeout(t);
  }, [upgrade, onUpgrade]);

  let offset = 0;
  const arcs = segments.map((s, i) => {
    const len = capacity ? (s.size / capacity) * C : 0;
    const start = offset;
    offset += len;
    const visible = Math.max(len - GAP - STROKE, 0.001);
    return { s, i, dash: visible, start: start + (GAP + STROKE) / 2 };
  });

  const health =
    ratio >= 0.85
      ? { label: "Almost full", cls: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" }
      : ratio >= 0.65
        ? { label: "Running low", cls: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" }
        : { label: "Plenty of space", cls: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" };

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <Cloud className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div>
            <h3 className="text-lg font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={plan}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="text-xs text-zinc-500 dark:text-zinc-400"
              >
                {plan} plan · {capacity} GB
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <motion.span
          key={health.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn("rounded-lg px-2.5 py-1 text-xs font-medium", health.cls)}
        >
          {health.label}
        </motion.span>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="-rotate-90"
            role="img"
            aria-label={`${used.toFixed(1)} GB of ${capacity} GB used`}
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              strokeWidth={STROKE}
              className="stroke-zinc-100 dark:stroke-zinc-800"
            />
            {arcs.map(({ s, i, dash, start }) => {
              const dim = activeKey !== null && activeKey !== s.key;
              const isActive = activeKey === s.key;
              return (
                <motion.circle
                  key={s.key}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={R}
                  fill="none"
                  strokeLinecap="round"
                  className={cn("cursor-pointer outline-none", TONES[s.tone].stroke)}
                  initial={{ strokeDasharray: `0 ${C}`, strokeDashoffset: -start, strokeWidth: STROKE }}
                  animate={{
                    strokeDasharray: `${dash} ${C}`,
                    strokeDashoffset: -start,
                    strokeWidth: isActive ? STROKE + 4 : STROKE,
                    opacity: dim ? 0.3 : 1,
                  }}
                  transition={{
                    strokeDasharray: { duration: 1, delay: 0.1 + i * 0.12, ease: [0.16, 1, 0.3, 1] },
                    strokeDashoffset: { duration: 1, ease: [0.16, 1, 0.3, 1] },
                    strokeWidth: { type: "spring", stiffness: 400, damping: 26 },
                    opacity: { duration: 0.2 },
                  }}
                  onMouseEnter={() => setHoverKey(s.key)}
                  onMouseLeave={() => setHoverKey(null)}
                  onClick={() => setPinnedKey((k) => (k === s.key ? null : s.key))}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-[22px] font-semibold leading-none tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
                {usedDisplay.toFixed(1)}
                <span className="ml-0.5 text-xs font-medium text-zinc-400 dark:text-zinc-500">GB</span>
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={active ? active.key : `total-${capacity}`}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.15 }}
                  className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400"
                >
                  {active ? (
                    <>
                      {active.label} · {Math.round((active.size / used) * 100)}%
                    </>
                  ) : (
                    <>of {capacity} GB</>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <ul className="min-w-0 flex-1 space-y-0.5">
          {segments.map((s) => {
            const isActive = activeKey === s.key;
            const dim = activeKey !== null && !isActive;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  aria-pressed={pinnedKey === s.key}
                  onMouseEnter={() => setHoverKey(s.key)}
                  onMouseLeave={() => setHoverKey(null)}
                  onFocus={() => setHoverKey(s.key)}
                  onBlur={() => setHoverKey(null)}
                  onClick={() => setPinnedKey((k) => (k === s.key ? null : s.key))}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-[background-color,opacity] duration-200",
                    isActive ? "bg-zinc-50 dark:bg-zinc-800/70" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
                    dim && "opacity-50",
                    focusRing,
                  )}
                >
                  <motion.span
                    animate={{ scale: isActive ? 1.3 : 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 24 }}
                    className={cn("h-2 w-2 shrink-0 rounded-full", TONES[s.tone].dot)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">{s.label}</span>
                    <span className="block text-[10px] leading-3 text-zinc-400 dark:text-zinc-500">
                      {s.files.toLocaleString("en-US")} files
                    </span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{formatGB(s.size)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 rounded-2xl border border-zinc-200/70 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-800/40">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{formatGB(free)}</span> available
          </span>
          <span className="tabular-nums text-zinc-400 dark:text-zinc-500">{Math.round(ratio * 100)}% used</span>
        </div>
        <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-700/60">
          {segments.map((s, i) => (
            <motion.span
              key={s.key}
              className={cn(
                "h-full transition-opacity",
                TONES[s.tone].dot,
                activeKey !== null && activeKey !== s.key && "opacity-30",
                i > 0 && "ml-px",
              )}
              initial={{ width: 0 }}
              animate={{ width: `${capacity ? (s.size / capacity) * 100 : 0}%` }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
        </div>

        <motion.button
          type="button"
          disabled={upgrade !== "idle"}
          onClick={() => setUpgrade("loading")}
          whileHover={upgrade === "idle" ? { y: -1 } : undefined}
          whileTap={upgrade === "idle" ? { scale: 0.98 } : undefined}
          className={cn(
            "mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors disabled:cursor-default",
            upgrade === "done"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "bg-zinc-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),0_8px_20px_-8px_rgba(0,0,0,0.45)] hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100",
            focusRing,
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={upgrade}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2"
            >
              {upgrade === "idle" && (
                <>
                  Upgrade plan
                  <span className="font-normal opacity-60">· {upgradeCapacity} GB for {upgradePrice}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-60" />
                </>
              )}
              {upgrade === "loading" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Upgrading…
                </>
              )}
              {upgrade === "done" && (
                <>
                  <Check className="h-4 w-4" />
                  You're on {upgradePlanName} · {upgradeCapacity} GB
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

export default StorageUsageRing;
