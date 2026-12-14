"use client";

import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Check,
  Landmark,
  Network,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "sky" | "violet" | "amber" | "emerald" | "rose" | "indigo" | "teal";

export interface VerificationStep {
  id: string;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  tone: Tone;
  done?: boolean;
}

const TONES: Record<Tone, string> = {
  sky: "bg-sky-50 text-sky-600 ring-sky-100 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-500/20",
  violet: "bg-violet-50 text-violet-600 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-400 dark:ring-violet-500/20",
  amber: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20",
  rose: "bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20",
  indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-500/20",
  teal: "bg-teal-50 text-teal-600 ring-teal-100 dark:bg-teal-500/10 dark:text-teal-400 dark:ring-teal-500/20",
};

const DEFAULT_STEPS: VerificationStep[] = [
  { id: "bank", label: "Bank account", description: "Chase Business •• 4821", icon: Landmark, tone: "sky", done: true },
  { id: "ownership", label: "Ownership", description: "Ownership structure confirmed", icon: Building2, tone: "violet", done: true },
  { id: "funds", label: "Source of funds", description: "Upload a recent bank statement", icon: Wallet, tone: "amber" },
  { id: "identity", label: "Identity verification", description: "Passport or driver's license", icon: ScanFace, tone: "emerald" },
  { id: "reps", label: "Representatives", description: "Add people who can act for you", icon: Users, tone: "rose" },
  { id: "ubo", label: "UBO", description: "Owners holding 25% or more", icon: Network, tone: "indigo" },
  { id: "aml", label: "AML Screening", description: "Automated sanctions check", icon: ShieldCheck, tone: "teal" },
];

const ROW_H = 56;
const RING_C = 2 * Math.PI * 18;
const VIEWPORT_H = 264;

export interface VerificationStepsProps {
  title?: string;
  subtitle?: string;
  steps?: VerificationStep[];
  initialActive?: number;
  onComplete?: () => void;
  className?: string;
}

export function VerificationSteps({
  title = "Verify your business",
  subtitle = "Required to unlock payouts",
  steps: initialSteps = DEFAULT_STEPS,
  initialActive,
  onComplete,
  className,
}: VerificationStepsProps) {
  const [steps, setSteps] = useState(initialSteps);
  const firstOpen = initialSteps.findIndex((s) => !s.done);
  const [active, setActive] = useState(initialActive ?? (firstOpen === -1 ? 0 : firstOpen));
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasInteracted = useRef(false);

  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;
  const pct = steps.length ? (doneCount / steps.length) * 100 : 0;
  const current = steps[active];

  useEffect(() => {
    if (hasInteracted.current) rowRefs.current[active]?.focus({ preventScroll: true });
  }, [active]);

  const move = (to: number) => {
    hasInteracted.current = true;
    setActive(Math.max(0, Math.min(steps.length - 1, to)));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(active + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(active - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0);
    } else if (e.key === "End") {
      e.preventDefault();
      move(steps.length - 1);
    }
  };

  const advance = () => {
    if (allDone) return;
    const next = steps.map((s, i) => (i === active ? { ...s, done: true } : s));
    setSteps(next);
    const after = next.findIndex((s, i) => i > active && !s.done);
    const anyOpen = next.findIndex((s) => !s.done);
    const target = after !== -1 ? after : anyOpen;
    if (target === -1) {
      onComplete?.();
    } else {
      setActive(target);
    }
  };

  const reset = () => {
    setSteps(initialSteps);
    setActive(firstOpen === -1 ? 0 : firstOpen);
  };

  const offset = VIEWPORT_H / 2 - (active * ROW_H + ROW_H / 2);

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-zinc-50 p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-start justify-between px-4 pb-2 pt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Step {Math.min(active + 1, steps.length)} of {steps.length}
          </p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
        </div>
        <div className="relative grid h-11 w-11 place-items-center">
          <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
            <circle cx="22" cy="22" r="18" fill="none" strokeWidth="3" className="stroke-zinc-200 dark:stroke-zinc-800" />
            <motion.circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-emerald-500 dark:stroke-emerald-400"
              initial={false}
              strokeDasharray={RING_C}
              animate={{ strokeDashoffset: RING_C * (1 - pct / 100) }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </svg>
          <span className="text-[11px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
            {doneCount}/{steps.length}
          </span>
        </div>
      </div>

      <div
        role="group"
        aria-label="Verification steps"
        onKeyDown={onKeyDown}
        className="relative overflow-hidden"
        style={{
          height: VIEWPORT_H,
          maskImage: "linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)",
        }}
      >
        <motion.ul
          className="absolute inset-x-0 top-0 px-2"
          initial={false}
          animate={{ y: offset }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        >
          <motion.div
            aria-hidden
            className="absolute inset-x-2 top-0 rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_-8px_rgba(0,0,0,0.14)] dark:border-zinc-700 dark:bg-zinc-800 dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]"
            style={{ height: ROW_H }}
            initial={false}
            animate={{ y: active * ROW_H, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
          />
          {steps.map((s, i) => {
            const dist = Math.abs(i - active);
            const isActive = i === active;
            const Icon = s.icon;
            return (
              <li key={s.id} style={{ height: ROW_H }} className="relative flex items-center">
                <motion.button
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  type="button"
                  tabIndex={isActive ? 0 : -1}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${s.label}${s.done ? ", completed" : ""}`}
                  onClick={() => move(i)}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : Math.max(0.18, 1 - dist * 0.28),
                    scale: isActive ? 1.02 : 1 - Math.min(dist, 3) * 0.025,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="relative flex h-full w-full items-center gap-3 rounded-2xl px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/30"
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 transition-[filter]",
                      TONES[s.tone],
                      s.done && !isActive && "grayscale",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-sm font-medium",
                        s.done && !isActive
                          ? "text-zinc-400 dark:text-zinc-500"
                          : "text-zinc-900 dark:text-zinc-100",
                      )}
                    >
                      {s.label}
                    </span>
                    <span className="block truncate text-[11px] text-zinc-400 dark:text-zinc-500">{s.description}</span>
                  </span>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {s.done ? (
                      <motion.span
                        key="done"
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 22 }}
                        className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white dark:bg-emerald-400 dark:text-zinc-900"
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </motion.span>
                    ) : isActive ? (
                      <motion.span
                        key="now"
                        initial={{ opacity: 0, x: 4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
                      >
                        In progress
                      </motion.span>
                    ) : (
                      <motion.span
                        key="todo"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-5 w-5 rounded-full border border-dashed border-zinc-300 dark:border-zinc-600"
                      />
                    )}
                  </AnimatePresence>
                </motion.button>
              </li>
            );
          })}
        </motion.ul>
      </div>

      <div className="mt-1 flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white p-2 pl-4 dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="min-w-0">
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{allDone ? "Everything submitted" : "Up next"}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={allDone ? "all" : current?.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-100"
            >
              {allDone ? "Review in 1–2 business days" : current?.label}
            </motion.p>
          </AnimatePresence>
        </div>
        {allDone ? (
          <button
            type="button"
            onClick={reset}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus-visible:ring-white/30"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Start over
          </button>
        ) : (
          <motion.button
            type="button"
            onClick={advance}
            whileTap={{ scale: 0.96 }}
            className="group flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200 dark:focus-visible:ring-white/40 dark:focus-visible:ring-offset-zinc-900"
          >
            {current?.done ? "Next" : "Continue"}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </motion.button>
        )}
      </div>
    </div>
  );
}

export default VerificationSteps;
