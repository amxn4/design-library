"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  PieChart,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  Wand2,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PALETTE = ["#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e", "#14b8a6"];

export type PortfolioAsset = {
  id: string;
  name: string;
  currentValue: number;
  target: number;
};

export type PortfolioRebalancerProps = React.ComponentProps<"div"> & {
  assets: PortfolioAsset[];
  title?: string;
  currency?: string;
  onExecute?: (trades: { assetId: string; amount: number }[]) => void;
};

function Money({ value, reduce, currency }: { value: number; reduce: boolean; currency: string }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(
    motionValue,
    (latest) => `${currency}${Math.round(latest).toLocaleString("en-US")}`,
  );
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.55, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function PortfolioRebalancer({
  assets,
  title = "Rebalance the portfolio",
  currency = "$",
  onExecute,
  className,
  ...props
}: PortfolioRebalancerProps) {
  const reduce = useHydratedReducedMotion();
  const [values, setValues] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(assets.map((asset) => [asset.id, asset.currentValue])),
  );
  const [targets, setTargets] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(assets.map((asset) => [asset.id, asset.target])),
  );
  const [mode, setMode] = React.useState<"edit" | "review" | "done">("edit");
  const [announcement, setAnnouncement] = React.useState("");

  const total = assets.reduce((sum, asset) => sum + values[asset.id], 0);
  const targetTotal = assets.reduce((sum, asset) => sum + (targets[asset.id] ?? 0), 0);
  const balanced = Math.abs(targetTotal - 100) < 0.05;

  const trades = assets.map((asset) => {
    const targetValue = (targets[asset.id] / 100) * total;
    return {
      asset,
      amount: targetValue - values[asset.id],
      targetValue,
      drift:
        total === 0
          ? 0
          : (values[asset.id] / total) * 100 - (targets[asset.id] ?? 0),
    };
  });
  const turnover = trades.reduce((sum, trade) => sum + Math.abs(trade.amount), 0) / 2;
  const largestDrift = [...trades].sort((a, b) => Math.abs(b.drift) - Math.abs(a.drift))[0];

  const setTarget = (id: string, value: number) => {
    setTargets((current) => ({
      ...current,
      [id]: Math.max(0, Math.min(100, Math.round(value * 10) / 10)),
    }));
  };

  const autoBalance = () => {
    const remaining = 100 - targetTotal;
    const largest = [...assets].sort(
      (a, b) => targets[b.id] - targets[a.id],
    )[0];
    if (!largest) return;
    setTarget(largest.id, targets[largest.id] + remaining);
    setAnnouncement(`Remaining ${remaining.toFixed(1)}% moved to ${largest.name}.`);
  };

  const execute = () => {
    const next = Object.fromEntries(
      trades.map((trade) => [trade.asset.id, Math.round(trade.targetValue)]),
    );
    setValues(next);
    setMode("done");
    setAnnouncement("Trades executed and the portfolio now matches the target mix.");
    onExecute?.(trades.map((trade) => ({ assetId: trade.asset.id, amount: Math.round(trade.amount) })));
  };

  const reset = () => {
    setValues(Object.fromEntries(assets.map((asset) => [asset.id, asset.currentValue])));
    setTargets(Object.fromEntries(assets.map((asset) => [asset.id, asset.target])));
    setMode("edit");
    setAnnouncement("Portfolio reset to the starting allocation.");
  };

  const circumference = 2 * Math.PI * 42;
  let offset = 0;

  return (
    <div
      data-slot="portfolio-rebalancer"
      data-mode={mode}
      data-target-total={targetTotal.toFixed(1)}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <PieChart className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Compare the live mix with the target and see the trades before you commit.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Portfolio value</p>
          <p className="text-lg font-semibold tracking-tight">
            <Money value={total} reduce={reduce} currency={currency} />
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="relative mx-auto grid size-40 place-items-center">
          <svg viewBox="0 0 100 100" className="size-40 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" className="stroke-muted" />
            {assets.map((asset, index) => {
              const share = total === 0 ? 0 : values[asset.id] / total;
              const length = share * circumference;
              const element = (
                <motion.circle
                  key={asset.id}
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={PALETTE[index % PALETTE.length]}
                  strokeWidth="10"
                  strokeLinecap="butt"
                  initial={reduce ? false : { strokeDasharray: `0 ${circumference}` }}
                  animate={{
                    strokeDasharray: `${length} ${circumference - length}`,
                    strokeDashoffset: -offset * circumference,
                  }}
                  transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                />
              );
              offset += share;
              return element;
            })}
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Assets</span>
            <span className="text-lg font-semibold">{assets.length}</span>
            <span className="text-[10px] text-muted-foreground">
              {balanced ? "Target set" : `${targetTotal.toFixed(0)}% assigned`}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            <span>Current mix</span>
            <span>Target</span>
          </div>
          {assets.map((asset, index) => {
            const current = total === 0 ? 0 : (values[asset.id] / total) * 100;
            const target = targets[asset.id] ?? 0;
            const drift = current - target;
            return (
              <div key={asset.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: PALETTE[index % PALETTE.length] }}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{asset.name}</span>
                  </span>
                  <span className="flex items-center gap-2 tabular-nums text-muted-foreground">
                    <span>{current.toFixed(1)}%</span>
                    <span className="text-foreground">→ {target.toFixed(1)}%</span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[9px] font-semibold",
                        Math.abs(drift) < 0.5
                          ? "bg-muted text-muted-foreground"
                          : drift > 0
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            : "bg-sky-500/10 text-sky-700 dark:text-sky-300",
                      )}
                    >
                      {Math.abs(drift) < 0.5 ? "On target" : `${drift > 0 ? "+" : ""}${drift.toFixed(1)}`}
                    </span>
                  </span>
                </div>
                <div className="relative h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <motion.span
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ background: PALETTE[index % PALETTE.length] }}
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${current}%` }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                  />
                  <span
                    className="absolute inset-y-0 w-0.5 bg-foreground/40"
                    style={{ left: `${target}%` }}
                  />
                </div>
              </div>
            );
          })}
          {largestDrift && Math.abs(largestDrift.drift) > 0.5 ? (
            <p className="mt-1 flex items-center gap-1.5 rounded-lg bg-muted/50 px-2 py-1.5 text-[11px] text-muted-foreground">
              <Scale className="size-3 shrink-0" aria-hidden="true" />
              Largest drift: <span className="font-medium text-foreground">{largestDrift.asset.name}</span>{" "}
              at {largestDrift.drift > 0 ? "+" : ""}
              {largestDrift.drift.toFixed(1)} points from target.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-lg border bg-muted/30 p-0.5 text-[11px]">
        {(
          [
            ["edit", "Edit targets", SlidersHorizontal],
            ["review", "Review trades", ArrowUpRight],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              mode === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={autoBalance}
          disabled={mode !== "edit" || balanced}
          className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Wand2 className="size-3.5" aria-hidden="true" />
          Balance to 100%
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {mode === "edit" ? (
          <motion.div
            key="edit"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2"
          >
            {assets.map((asset, index) => (
              <div
                key={asset.id}
                className="grid grid-cols-[1fr_4.5rem] items-center gap-2 sm:grid-cols-[7rem_1fr_4.5rem]"
              >
                <label
                  htmlFor={`target-${asset.id}`}
                  className="col-span-2 flex items-center gap-1.5 text-xs font-medium sm:col-span-1"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ background: PALETTE[index % PALETTE.length] }}
                    aria-hidden="true"
                  />
                  {asset.name}
                </label>
                <input
                  id={`target-${asset.id}`}
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={targets[asset.id] ?? 0}
                  onChange={(event) => setTarget(asset.id, Number(event.target.value))}
                  aria-label={`Target allocation for ${asset.name}`}
                  className="h-1.5 w-full cursor-pointer accent-[var(--primary)] dark:[color-scheme:dark]"
                />
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={targets[asset.id] ?? 0}
                    onChange={(event) => setTarget(asset.id, Number(event.target.value))}
                    aria-label={`Target percentage for ${asset.name}`}
                    className="w-full rounded-md border bg-background px-2 py-1 pr-5 text-right text-[11px] tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">
                    %
                  </span>
                </div>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs">
              <span className={cn("font-medium", balanced ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
                {balanced ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="size-3.5" aria-hidden="true" />
                    Targets total 100%
                  </span>
                ) : (
                  `Targets total ${targetTotal.toFixed(1)}% — adjust by ${(100 - targetTotal).toFixed(1)}%`
                )}
              </span>
              <span className="text-[10px] text-muted-foreground">Drag a slider or type an exact value</span>
            </div>
          </motion.div>
        ) : null}

        {mode === "review" ? (
          <motion.div
            key="review"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2"
          >
            <ul className="flex flex-col divide-y rounded-xl border">
              {trades.map((trade) => {
                const buy = trade.amount > 0;
                const neutral = Math.abs(trade.amount) < 1;
                return (
                  <li key={trade.asset.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5">
                      {neutral ? (
                        <Check className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      ) : buy ? (
                        <ArrowUpRight className="size-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <ArrowDownRight className="size-3.5 text-rose-500" aria-hidden="true" />
                      )}
                      <span className="font-medium">{trade.asset.name}</span>
                    </span>
                    <span className="flex items-center gap-3 tabular-nums">
                      <span className="text-[10px] text-muted-foreground">
                        {trade.asset.currentValue > 0
                          ? `${((trade.asset.currentValue / total) * 100).toFixed(1)}% → ${targets[trade.asset.id]}%`
                          : `0% → ${targets[trade.asset.id]}%`}
                      </span>
                      <span
                        className={cn(
                          "w-20 text-right font-semibold",
                          neutral
                            ? "text-muted-foreground"
                            : buy
                              ? "text-emerald-600 dark:text-emerald-300"
                              : "text-rose-600 dark:text-rose-300",
                        )}
                      >
                        {neutral ? "No trade" : `${buy ? "+" : "−"}${currency}${Math.abs(Math.round(trade.amount)).toLocaleString("en-US")}`}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Turnover</p>
                <p className="text-sm font-semibold">
                  <Money value={turnover} reduce={reduce} currency={currency} />
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Estimated cost</p>
                <p className="text-sm font-semibold">
                  <Money value={turnover * 0.001} reduce={reduce} currency={currency} />
                </p>
              </div>
            </div>
            {!balanced ? (
              <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                Targets must total 100% before you can execute. Adjust them in the edit step.
              </p>
            ) : null}
          </motion.div>
        ) : null}

        {mode === "done" ? (
          <motion.div
            key="done"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-8 text-center"
          >
            <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white">
              <Check className="size-5" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Portfolio rebalanced
            </h3>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              Every asset now sits on its target weight. Turnover was{" "}
              {currency}
              {Math.round(turnover).toLocaleString("en-US")}.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset portfolio
        </button>
        {mode === "edit" ? (
          <button
            type="button"
            disabled={!balanced}
            onClick={() => setMode("review")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Review trades
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {mode === "review" ? (
          <button
            type="button"
            disabled={!balanced}
            onClick={execute}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Check className="size-3.5" aria-hidden="true" />
            Execute trades
          </button>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default PortfolioRebalancer;
