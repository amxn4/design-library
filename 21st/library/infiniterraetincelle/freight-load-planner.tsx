"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Boxes,
  Check,
  Package,
  RotateCcw,
  Send,
  Truck,
  Weight,
  X,
  Zap,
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

export type FreightZone = "front" | "middle" | "rear";

export type FreightPackage = {
  id: string;
  label: string;
  weight: number;
  volume: number;
  fragile?: boolean;
  stackable?: boolean;
};

export type FreightLoadPlannerProps = React.ComponentProps<"div"> & {
  maxWeight: number;
  maxVolume: number;
  packages: FreightPackage[];
  title?: string;
  onPublish?: (loaded: string[]) => void;
};

const ZONES: { id: FreightZone; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "middle", label: "Middle" },
  { id: "rear", label: "Rear" },
];

export function FreightLoadPlanner({
  maxWeight,
  maxVolume,
  packages,
  title = "Freight load planner",
  onPublish,
  className,
  ...props
}: FreightLoadPlannerProps) {
  const reduce = useHydratedReducedMotion();
  const [loaded, setLoaded] = React.useState<string[]>([]);
  const [zones, setZones] = React.useState<Record<string, FreightZone>>({});
  const [selectedId, setSelectedId] = React.useState<string | null>(packages[0]?.id ?? null);
  const [zoneChoice, setZoneChoice] = React.useState<FreightZone>("middle");
  const [step, setStep] = React.useState<"load" | "done">("load");
  const [feedback, setFeedback] = React.useState<{ tone: "ok" | "error"; text: string } | null>(
    null,
  );
  const [announcement, setAnnouncement] = React.useState("");
  const feedbackTimer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const flash = (tone: "ok" | "error", text: string) => {
    setFeedback({ tone, text });
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 2200);
  };

  const selected = packages.find((pkg) => pkg.id === selectedId) ?? null;
  const loadedPackages = packages.filter((pkg) => loaded.includes(pkg.id));
  const weightUsed = loadedPackages.reduce((sum, pkg) => sum + pkg.weight, 0);
  const volumeUsed = loadedPackages.reduce((sum, pkg) => sum + pkg.volume, 0);
  const weightPercent = Math.min(100, (weightUsed / maxWeight) * 100);
  const volumePercent = Math.min(100, (volumeUsed / maxVolume) * 100);
  const zoneWeight = (zone: FreightZone) =>
    loadedPackages
      .filter((pkg) => (zones[pkg.id] ?? "middle") === zone)
      .reduce((sum, pkg) => sum + pkg.weight, 0);
  const front = zoneWeight("front");
  const middle = zoneWeight("middle");
  const rear = zoneWeight("rear");
  const imbalance = weightUsed === 0 ? 0 : Math.abs(front - rear) / weightUsed;
  const balanced = imbalance <= 0.25;

  const load = (pkg: FreightPackage, zone: FreightZone) => {
    if (loaded.includes(pkg.id)) return;
    if (weightUsed + pkg.weight > maxWeight) {
      flash("error", `${pkg.label} exceeds the remaining weight capacity.`);
      return;
    }
    if (volumeUsed + pkg.volume > maxVolume) {
      flash("error", `${pkg.label} exceeds the remaining floor space.`);
      return;
    }
    setLoaded((current) => [...current, pkg.id]);
    setZones((current) => ({ ...current, [pkg.id]: zone }));
    setSelectedId(null);
    flash("ok", `${pkg.label} loaded in the ${zone}.`);
    setAnnouncement(`${pkg.label} added to the ${zone} zone.`);
  };

  const unload = (pkg: FreightPackage) => {
    setLoaded((current) => current.filter((id) => id !== pkg.id));
    setSelectedId(pkg.id);
    setAnnouncement(`${pkg.label} removed from the trailer.`);
  };

  const autoLoad = () => {
    let weight = weightUsed;
    let volume = volumeUsed;
    const nextLoaded = [...loaded];
    const nextZones = { ...zones };
    const totals: Record<FreightZone, number> = {
      front,
      middle: zoneWeight("middle"),
      rear,
    };
    const candidates = packages
      .filter((pkg) => !nextLoaded.includes(pkg.id))
      .sort((a, b) => b.weight - a.weight);
    let placed = 0;
    candidates.forEach((pkg) => {
      if (weight + pkg.weight > maxWeight || volume + pkg.volume > maxVolume) return;
      const target = [...ZONES].sort((a, b) => totals[a.id] - totals[b.id])[0];
      nextLoaded.push(pkg.id);
      nextZones[pkg.id] = target.id;
      totals[target.id] += pkg.weight;
      weight += pkg.weight;
      volume += pkg.volume;
      placed += 1;
    });
    setLoaded(nextLoaded);
    setZones(nextZones);
    flash(placed > 0 ? "ok" : "error", placed > 0 ? `${placed} packages loaded automatically.` : "Nothing else fits in the trailer.");
    setAnnouncement(`${placed} packages auto-loaded.`);
  };

  const publish = () => {
    setStep("done");
    setAnnouncement(`Load plan published with ${loadedPackages.length} packages and ${weightUsed} kg.`);
    onPublish?.(loaded);
  };

  const rebalance = () => {
    const totals: Record<FreightZone, number> = { front: 0, middle: 0, rear: 0 };
    const next = { ...zones };
    const ordered = [...loadedPackages].sort((a, b) => b.weight - a.weight);
    ordered.forEach((pkg) => {
      const target = [...ZONES].sort((a, b) => totals[a.id] - totals[b.id])[0];
      next[pkg.id] = target.id;
      totals[target.id] += pkg.weight;
    });
    setZones(next);
    setAnnouncement("Packages redistributed evenly across the three zones.");
  };

  const reset = () => {
    setLoaded([]);
    setZones({});
    setSelectedId(packages[0]?.id ?? null);
    setZoneChoice("middle");
    setStep("load");
    setFeedback(null);
    setAnnouncement("Trailer emptied.");
  };

  return (
    <div
      data-slot="freight-load-planner"
      data-step={step}
      data-loaded={loaded.length}
      data-weight={weightUsed}
      data-volume={volumeUsed}
      data-balanced={balanced}
      data-imbalance={Math.round(imbalance * 100)}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Truck className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {loadedPackages.length} of {packages.length} packages · {weightUsed} / {maxWeight} kg
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={autoLoad}
            disabled={step === "done"}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Zap className="size-3" aria-hidden="true" />
            Auto-load
          </button>
          <button
            type="button"
            onClick={step === "done" ? reset : publish}
            disabled={step === "load" && loadedPackages.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {step === "done" ? <RotateCcw className="size-3.5" aria-hidden="true" /> : <Send className="size-3.5" aria-hidden="true" />}
            {step === "done" ? "Plan again" : "Publish plan"}
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { label: "Weight", value: weightPercent, text: `${weightUsed} / ${maxWeight} kg` },
          { label: "Floor space", value: volumePercent, text: `${volumeUsed} / ${maxVolume} units` },
        ].map((bar) => (
          <div key={bar.label} className="rounded-lg border bg-muted/20 px-2.5 py-1.5">
            <div className="flex justify-between gap-2 text-[9px] text-muted-foreground">
              <span className="uppercase tracking-wide">{bar.label}</span>
              <span className="tabular-nums">{bar.text}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn("h-full rounded-full", bar.value > 90 ? "bg-amber-500" : "bg-primary")}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${bar.value}%` }}
                transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
              />
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {feedback ? (
          <motion.p
            key={feedback.text}
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role={feedback.tone === "error" ? "alert" : "status"}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-medium",
              feedback.tone === "ok"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
            )}
          >
            {feedback.tone === "error" ? <AlertTriangle className="size-3" aria-hidden="true" /> : <Check className="size-3" aria-hidden="true" />}
            {feedback.text}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-1.5">
          <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <Package className="size-3" aria-hidden="true" />
            Packages
          </h3>
          <ul className="flex max-h-[23rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            {packages.map((pkg) => {
              const isLoaded = loaded.includes(pkg.id);
              const isSelected = selectedId === pkg.id;
              return (
                <li
                  key={pkg.id}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border px-2 py-1 transition-colors",
                    isSelected ? "border-primary/50 bg-primary/[0.05]" : "border-transparent",
                    isLoaded && "opacity-55",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(isLoaded ? null : pkg.id)}
                    aria-pressed={isSelected}
                    className="flex min-w-0 flex-1 flex-col gap-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-1">
                      <span className="truncate text-[11px] font-medium">{pkg.label}</span>
                      {pkg.fragile ? (
                        <span className="shrink-0 rounded bg-amber-500/10 px-1 text-[7px] font-semibold uppercase text-amber-700 dark:text-amber-300">
                          Fragile
                        </span>
                      ) : null}
                      {!pkg.stackable ? (
                        <span className="shrink-0 rounded bg-muted px-1 text-[7px] font-semibold uppercase text-muted-foreground">
                          No stack
                        </span>
                      ) : null}
                    </span>
                    <span className="flex items-center gap-2 text-[9px] text-muted-foreground">
                      <span className="inline-flex items-center gap-0.5">
                        <Weight className="size-2.5" aria-hidden="true" />
                        {pkg.weight} kg
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Boxes className="size-2.5" aria-hidden="true" />
                        {pkg.volume} units
                      </span>
                    </span>
                  </button>
                  {isLoaded ? (
                    <button
                      type="button"
                      onClick={() => unload(pkg)}
                      aria-label={`Unload ${pkg.label}`}
                      className="rounded p-0.5 text-muted-foreground transition-colors hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => load(pkg, zoneChoice)}
                      className="rounded-md border bg-background px-1.5 py-0.5 text-[9px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Load
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {selected && !loaded.includes(selected.id) ? (
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-primary/30 bg-primary/[0.04] px-2 py-1.5">
              <span className="min-w-0 flex-1 truncate text-[9px]">
                Place <span className="font-semibold text-foreground">{selected.label}</span>
              </span>
              {ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => load(selected, zone.id)}
                  aria-label={`Load ${selected.label} into the ${zone.label} zone`}
                  className="rounded border bg-background px-1.5 py-0.5 text-[8px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {zone.label}
                </button>
              ))}
            </div>
          ) : null}
          <div className="flex items-center gap-1.5 rounded-lg border bg-muted/20 px-2 py-1.5">
            <span className="text-[9px] font-medium text-muted-foreground">Default zone</span>
            <div role="radiogroup" aria-label="Default load zone" className="flex gap-1">
              {ZONES.map((zone) => (
                <label
                  key={zone.id}
                  className={cn(
                    "cursor-pointer rounded border px-1.5 py-0.5 text-[9px] font-medium transition-colors",
                    zoneChoice === zone.id ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name="load-zone"
                    className="sr-only"
                    checked={zoneChoice === zone.id}
                    onChange={() => setZoneChoice(zone.id)}
                  />
                  {zone.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Trailer plan</span>
            <span className={cn("rounded-full px-1.5 py-0.5 text-[8px] font-semibold", balanced ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300")}>
              {weightUsed === 0 ? "Empty" : balanced ? "Balanced" : "Check balance"}
            </span>
          </h3>
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl border bg-muted/20 p-1.5">
            {ZONES.map((zone) => {
              const zonePackages = loadedPackages.filter(
                (pkg) => (zones[pkg.id] ?? "middle") === zone.id,
              );
              const zoneTotal = zonePackages.reduce((sum, pkg) => sum + pkg.weight, 0);
              return (
                <div key={zone.id} className="flex min-h-40 flex-col gap-1 rounded-lg border bg-background p-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[9px] font-semibold">{zone.label}</span>
                    <span className="text-[8px] tabular-nums text-muted-foreground">{zoneTotal} kg</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <AnimatePresence initial={false}>
                      {zonePackages.map((pkg) => (
                        <motion.button
                          key={pkg.id}
                          type="button"
                          layout={reduce ? false : true}
                          initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={() => unload(pkg)}
                          aria-label={`Unload ${pkg.label}`}
                          className="rounded bg-primary/10 px-1 py-0.5 text-left text-[8px] leading-3 text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="block truncate">{pkg.label}</span>
                          <span className="block text-[7px] text-muted-foreground">{pkg.weight} kg</span>
                        </motion.button>
                      ))}
                    </AnimatePresence>
                    {zonePackages.length === 0 ? (
                      <span className="m-auto text-[8px] text-muted-foreground/60">Empty</span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="rounded-lg border bg-muted/20 px-2 py-1.5">
            <div className="flex justify-between gap-1 text-[8px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-sky-500" aria-hidden="true" />
                Front {front} kg
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-violet-500" aria-hidden="true" />
                Middle {middle} kg
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                Rear {rear} kg
              </span>
            </div>
            <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              {(
                [
                  { value: front, tone: "bg-sky-500" },
                  { value: middle, tone: "bg-violet-500/70" },
                  { value: rear, tone: "bg-amber-500/70" },
                ] as const
              ).map((segment, index) => (
                <motion.span
                  key={index}
                  className={cn("h-full", segment.tone)}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${weightUsed === 0 ? 0 : (segment.value / weightUsed) * 100}%` }}
                  transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                />
              ))}
            </div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <p className="text-[8px] text-muted-foreground">
                {weightUsed === 0
                  ? "Load packages to see the zone balance."
                  : balanced
                    ? "Front and rear are within the 25% balance window."
                    : `Front and rear differ by ${Math.round(imbalance * 100)}%.`}
              </p>
              {loadedPackages.length > 0 && !balanced ? (
                <button
                  type="button"
                  onClick={rebalance}
                  className="shrink-0 rounded border bg-background px-1.5 py-0.5 text-[8px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Balance load
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {step === "done" ? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2"
        >
          <span className="grid size-7 place-items-center rounded-full bg-emerald-500 text-white">
            <Check className="size-3.5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Load plan published</p>
            <p className="text-[10px] text-muted-foreground">
              {loadedPackages.length} packages · {weightUsed} kg · {volumeUsed} volume units.
            </p>
          </div>
        </motion.div>
      ) : null}

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Fragile and non-stackable flags stay visible in the package list.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Empty trailer
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default FreightLoadPlanner;
