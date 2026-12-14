"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type TimelineStep = { title: string; detail: string; ms: number };

const defaultSteps: TimelineStep[] = [
  { title: "Read the failing test", detail: "tests/checkout.spec.ts", ms: 900 },
  { title: "Trace the cause", detail: "src/cart/total.ts, line 42", ms: 1500 },
  { title: "Write the fix", detail: "+3 -1 lines in 1 file", ms: 1200 },
  { title: "Run the test suite", detail: "28 passed, 0 failed", ms: 1700 },
];

export function AgentRunTimeline({
  title = "Fix the failing checkout test",
  steps = defaultSteps,
  className,
}: {
  title?: string;
  steps?: TimelineStep[];
  className?: string;
}) {
  const [done, setDone] = useState(0);
  const [round, setRound] = useState(0);
  const finished = done >= steps.length;

  useEffect(() => {
    if (finished) return;
    const t = setTimeout(() => setDone((d) => d + 1), steps[done].ms);
    return () => clearTimeout(t);
  }, [done, round, finished]);

  const total = (steps.reduce((s, x) => s + x.ms, 0) / 1000).toFixed(1);

  return (
    <div className={cn("w-full max-w-xl text-foreground", className)}>
        <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{title}</p>
              <p className="text-xs text-muted-foreground">Started just now</p>
            </div>
            <span
              role="status"
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors",
                finished ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
              )}
            >
              {finished ? `Finished in ${total}s` : `Step ${done + 1} of ${steps.length}`}
            </span>
          </div>

          <ol className="mt-6">
            {steps.map((s, i) => {
              const state = i < done ? "done" : i === done ? "running" : "pending";
              return (
                <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0" aria-current={state === "running" ? "step" : undefined}>
                  {i < steps.length - 1 ? (
                    <span aria-hidden="true" className="absolute left-[11px] top-7 bottom-1 w-px bg-border">
                      <span className={cn("absolute inset-0 origin-top bg-emerald-500 transition-transform duration-500 ease-out motion-reduce:transition-none", state === "done" ? "scale-y-100" : "scale-y-0")} />
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 bg-card transition-colors duration-300",
                      state === "done" && "border-emerald-500 bg-emerald-500 text-white",
                      state === "running" && "border-foreground",
                      state === "pending" && "border-border",
                    )}
                  >
                    {state === "done" ? (
                      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    ) : state === "running" ? (
                      <span className="size-2 animate-pulse rounded-full bg-foreground motion-reduce:animate-none" />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className={cn("text-sm font-medium transition-colors", state === "pending" && "text-muted-foreground")}>{s.title}</p>
                      {state === "done" ? <span className="text-xs tabular-nums text-muted-foreground">{(s.ms / 1000).toFixed(1)}s</span> : null}
                    </div>
                    <p className={cn("mt-0.5 truncate font-mono text-xs text-muted-foreground transition-opacity", state === "pending" && "opacity-0")}>{s.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex items-center justify-between border-t pt-4">
            <p className="text-xs text-muted-foreground">{finished ? "All checks passed." : "The agent is working. You can stop it at any time."}</p>
            <button
              type="button"
              onClick={() => {
                setDone(0);
                setRound((r) => r + 1);
              }}
              className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
            >
              {finished ? "Run again" : "Restart"}
            </button>
          </div>
        </div>
    </div>
  );
}
