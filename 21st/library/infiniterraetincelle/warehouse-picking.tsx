"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  MapPin,
  PackageCheck,
  PackageX,
  RotateCcw,
  ScanLine,
  Undo2,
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

export type PickLine = {
  id: string;
  sku: string;
  name: string;
  bin: string;
  quantity: number;
  picked: number;
  status: "pending" | "picked" | "missing";
};

export type WarehousePickingProps = React.ComponentProps<"div"> & {
  orderId: string;
  picker: string;
  lines: PickLine[];
  title?: string;
  onComplete?: (payload: { picked: number; missing: number }) => void;
};

export function WarehousePicking({
  orderId,
  picker,
  lines,
  title = "Pick list",
  onComplete,
  className,
  ...props
}: WarehousePickingProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<PickLine[]>(lines);
  const [scan, setScan] = React.useState("");
  const [feedback, setFeedback] = React.useState<{ tone: "ok" | "error"; text: string } | null>(
    null,
  );
  const [step, setStep] = React.useState<"pick" | "done">("pick");
  const [announcement, setAnnouncement] = React.useState("");
  const [flashLineId, setFlashLineId] = React.useState<string | null>(null);
  const scanRef = React.useRef<HTMLInputElement>(null);
  const feedbackTimer = React.useRef<number | null>(null);
  const flashTimer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    },
    [],
  );

  const sorted = React.useMemo(
    () => [...list].sort((a, b) => a.bin.localeCompare(b.bin)),
    [list],
  );
  const totalUnits = list.reduce((sum, line) => sum + line.quantity, 0);
  const pickedUnits = list.reduce((sum, line) => sum + line.picked, 0);
  const completeLines = list.filter((line) => line.status !== "pending").length;
  const pendingLines = list.filter((line) => line.status === "pending").length;
  const missing = list.filter((line) => line.status === "missing").length;
  const percent = totalUnits === 0 ? 100 : Math.round((pickedUnits / totalUnits) * 100);
  const allResolved = list.every((line) => line.status !== "pending");
  const bins = React.useMemo(() => {
    const map = new Map<string, PickLine[]>();
    sorted.forEach((line) => {
      const group = map.get(line.bin) ?? [];
      group.push(line);
      map.set(line.bin, group);
    });
    return [...map.entries()].map(([bin, group]) => ({
      bin,
      total: group.length,
      resolved: group.filter((line) => line.status !== "pending").length,
    }));
  }, [sorted]);

  const highlight = (lineId: string) => {
    setFlashLineId(lineId);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlashLineId(null), 900);
  };

  const flash = (tone: "ok" | "error", text: string) => {
    setFeedback({ tone, text });
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 2000);
  };

  const markPicked = (line: PickLine) => {
    setList((current) =>
      current.map((entry) =>
        entry.id === line.id
          ? { ...entry, picked: entry.quantity, status: "picked" }
          : entry,
      ),
    );
    highlight(line.id);
    flash("ok", `${line.sku} picked from ${line.bin}.`);
    setAnnouncement(`${line.name} picked, ${line.quantity} units.`);
  };

  const markMissing = (line: PickLine) => {
    setList((current) =>
      current.map((entry) =>
        entry.id === line.id ? { ...entry, picked: 0, status: "missing" } : entry,
      ),
    );
    highlight(line.id);
    flash("error", `${line.sku} marked missing.`);
    setAnnouncement(`${line.name} reported missing.`);
  };

  const restore = (line: PickLine) => {
    const wasPicked = line.status === "picked";
    setList((current) =>
      current.map((entry) =>
        entry.id === line.id ? { ...entry, picked: 0, status: "pending" } : entry,
      ),
    );
    highlight(line.id);
    flash("ok", `${line.sku} ${wasPicked ? "unpicked" : "returned to the pick list"}.`);
    setAnnouncement(`${line.name} restored to pending.`);
  };

  const submitScan = (event: React.FormEvent) => {
    event.preventDefault();
    const value = scan.trim().toLowerCase();
    if (!value) return;
    const match = list.find(
      (line) => line.status === "pending" && line.sku.toLowerCase() === value,
    );
    if (!match) {
      flash("error", `No pending line matches “${scan.trim()}”.`);
      setScan("");
      return;
    }
    markPicked(match);
    setScan("");
    scanRef.current?.focus();
  };

  const complete = () => {
    setStep("done");
    const picked = list.filter((line) => line.status === "picked").reduce((sum, line) => sum + line.picked, 0);
    setAnnouncement(
      `Pick list completed with ${picked} units and ${missing} exceptions.`,
    );
    onComplete?.({ picked, missing });
  };

  const reset = () => {
    setList(lines);
    setScan("");
    setStep("pick");
    setFeedback(null);
    setFlashLineId(null);
    setAnnouncement("Pick list reset.");
  };

  return (
    <div
      data-slot="warehouse-picking"
      data-step={step}
      data-picked={pickedUnits}
      data-missing={missing}
      data-lines={list.length}
      data-pending={pendingLines}
      data-percent={percent}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <PackageCheck className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {orderId} · picker {picker} · {list.length} lines · {totalUnits} units
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
            allResolved
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "bg-sky-500/10 text-sky-700 dark:text-sky-300",
          )}
        >
          {String(completeLines)}/{list.length} lines
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-end justify-between gap-2 text-[11px]">
          <span className="text-muted-foreground">
            <span className="font-semibold text-foreground">{pickedUnits}</span> of {totalUnits} units
          </span>
          <span className="font-medium">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Pick progress"
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <motion.div
            className={cn("h-full rounded-full", allResolved ? "bg-emerald-500" : "bg-primary")}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 22 }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5" aria-label="Bin route progress">
        <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
          Bin route
        </span>
        {bins.map((bin) => {
          const done = bin.total > 0 && bin.resolved === bin.total;
          return (
            <span
              key={bin.bin}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-medium tabular-nums transition-colors",
                done
                  ? "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-700 dark:text-emerald-300"
                  : "bg-background text-muted-foreground",
              )}
            >
              <span className="font-mono">{bin.bin}</span>
              <span>{bin.resolved}/{bin.total}</span>
              <span className="flex h-1 w-5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <motion.span
                  className={cn("h-full rounded-full", done ? "bg-emerald-500" : "bg-primary")}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${bin.total === 0 ? 0 : (bin.resolved / bin.total) * 100}%` }}
                  transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                />
              </span>
            </span>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === "pick" ? (
          <motion.div
            key="pick"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2"
          >
            <form onSubmit={submitScan} className="flex items-center gap-2 rounded-xl border bg-muted/20 p-2">
              <ScanLine className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <label htmlFor="picker-scan" className="sr-only">Scan or type a SKU</label>
              <input
                ref={scanRef}
                id="picker-scan"
                value={scan}
                onChange={(event) => setScan(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setScan("");
                    setAnnouncement("Scan entry cleared.");
                  }
                }}
                placeholder="Scan or type a SKU, then press Enter"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent font-mono text-[11px] outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronRight className="size-3" aria-hidden="true" />
                Confirm
              </button>
            </form>

            <AnimatePresence>
              {feedback ? (
                <motion.p
                  key={feedback.text}
                  initial={reduce ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role={feedback.tone === "error" ? "alert" : "status"}
                  className={cn(
                    "rounded-lg px-2.5 py-1.5 text-[10px] font-medium",
                    feedback.tone === "ok"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                  )}
                >
                  {feedback.text}
                </motion.p>
              ) : null}
            </AnimatePresence>

            <ul aria-label="Pick lines in route order" className="flex max-h-[22rem] flex-col gap-1 overflow-y-auto">
              {sorted.map((line) => (
                <li
                  key={line.id}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition-colors",
                    line.status === "picked" && "border-emerald-500/25 bg-emerald-500/[0.05]",
                    line.status === "missing" && "border-rose-500/25 bg-rose-500/[0.05]",
                    line.status === "pending" && "bg-background",
                    flashLineId === line.id && "ring-1 ring-inset ring-primary/50",
                  )}
                >
                  <span className="grid w-14 shrink-0 place-items-center rounded-md bg-muted px-1 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                    <MapPin className="mb-0.5 size-2.5" aria-hidden="true" />
                    {line.bin}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[11px] font-medium">{line.name}</span>
                      <span className="shrink-0 font-mono text-[9px] text-muted-foreground">{line.sku}</span>
                    </span>
                    <span className="text-[9px] text-muted-foreground">
                      {line.status === "picked"
                        ? `${line.picked} units picked`
                        : line.status === "missing"
                          ? "Reported missing"
                          : `${line.quantity} units to pick`}
                    </span>
                  </span>
                  {line.status === "pending" ? (
                    <span className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => markMissing(line)}
                        aria-label={`Mark ${line.name} missing`}
                        className="rounded-md border bg-background p-1 text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <PackageX className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => markPicked(line)}
                        className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Check className="size-3" aria-hidden="true" />
                        Pick
                      </button>
                    </span>
                  ) : (
                    <span className="flex shrink-0 items-center gap-1">
                      {line.status === "picked" ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="size-4 text-emerald-500" aria-hidden="true" />
                          <button
                            type="button"
                            onClick={() => restore(line)}
                            aria-label={`Undo pick for ${line.name}`}
                            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Undo2 className="size-3" aria-hidden="true" />
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <span className="rounded-full bg-rose-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-rose-700 dark:text-rose-300">
                            Missing
                          </span>
                          <button
                            type="button"
                            onClick={() => restore(line)}
                            aria-label={`Restore ${line.name}`}
                            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Undo2 className="size-3" aria-hidden="true" />
                          </button>
                        </span>
                      )}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-8 text-center"
          >
            <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white">
              <PackageCheck className="size-5" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Pick list complete
            </h3>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              {pickedUnits} of {totalUnits} units picked by {picker}.
              {missing > 0
                ? ` ${missing} line${missing > 1 ? "s" : ""} reported missing and sent to the exceptions queue.`
                : " No exceptions."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset list
        </button>
        {step === "pick" ? (
          <button
            type="button"
            onClick={complete}
            disabled={!allResolved}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Complete pick
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Start another list
          </button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default WarehousePicking;
