"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Leaf,
  RotateCcw,
  Save,
  Sparkles,
  Sprout,
  TriangleAlert,
  Wheat,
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

export type CropFamily = "legume" | "brassica" | "root" | "grain" | "leafy" | "fruit";
export type CropKind = "legume" | "heavy" | "light";

export type RotationCrop = {
  id: string;
  name: string;
  family: CropFamily;
  kind: CropKind;
  /** Relative effect on soil nitrogen; legumes are positive. */
  nitrogen: number;
  /** Typical days in the ground, shown in the inspector. */
  days: number;
};

export type RotationPlot = {
  id: string;
  name: string;
  /** Area in hectares. */
  area: number;
};

export type RotationSeason = {
  id: string;
  label: string;
};

export type CropRotationPlannerProps = React.ComponentProps<"div"> & {
  plots: RotationPlot[];
  crops: RotationCrop[];
  seasons: RotationSeason[];
  initialAssignments?: Record<string, string>;
  title?: string;
  description?: string;
  onSave?: (assignments: Record<string, string>) => void;
};

const FAMILY_META: Record<CropFamily, { label: string; dot: string; tone: string }> = {
  legume: { label: "Legume", dot: "bg-emerald-500", tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  brassica: { label: "Brassica", dot: "bg-sky-500", tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  root: { label: "Root", dot: "bg-amber-500", tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  grain: { label: "Grain", dot: "bg-violet-500", tone: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  leafy: { label: "Leafy", dot: "bg-rose-500", tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
  fruit: { label: "Fruit", dot: "bg-teal-500", tone: "bg-teal-500/15 text-teal-700 dark:text-teal-300" },
};

const KIND_LABEL: Record<CropKind, string> = {
  legume: "Nitrogen fixer",
  heavy: "Heavy feeder",
  light: "Light feeder",
};

function cellKey(plotId: string, seasonId: string) {
  return `${plotId}:${seasonId}`;
}

export function CropRotationPlanner({
  plots,
  crops,
  seasons,
  initialAssignments = {},
  title = "Plan the rotation, season by season",
  description = "Paint crops across the beds and let the planner flag exhausted soil or repeated families.",
  onSave,
  className,
  ...props
}: CropRotationPlannerProps) {
  const reduce = useHydratedReducedMotion();
  const [assignments, setAssignments] =
    React.useState<Record<string, string>>(initialAssignments);
  const [selected, setSelected] = React.useState<string>(crops[0]?.id ?? "");
  const [saved, setSaved] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");

  const cropById = React.useMemo(
    () => new Map(crops.map((crop) => [crop.id, crop])),
    [crops],
  );

  const cells = plots.length * seasons.length;
  const planted = Object.keys(assignments).filter((key) => cropById.has(assignments[key])).length;
  const coverage = cells ? Math.round((planted / cells) * 100) : 0;

  const nitrogen = Object.values(assignments).reduce(
    (sum, cropId) => sum + (cropById.get(cropId)?.nitrogen ?? 0),
    0,
  );
  const legumeCount = Object.values(assignments).filter(
    (cropId) => cropById.get(cropId)?.kind === "legume",
  ).length;
  const familiesUsed = new Set(
    Object.values(assignments)
      .map((cropId) => cropById.get(cropId)?.family)
      .filter((family): family is CropFamily => Boolean(family)),
  );
  const nitrogenPct = Math.max(6, Math.min(100, 50 + nitrogen));

  const warnings = React.useMemo(() => {
    const found: string[] = [];
    plots.forEach((plot) => {
      for (let index = 0; index < seasons.length - 1; index += 1) {
        const currentId = assignments[cellKey(plot.id, seasons[index].id)];
        const nextId = assignments[cellKey(plot.id, seasons[index + 1].id)];
        const current = currentId ? cropById.get(currentId) : undefined;
        const next = nextId ? cropById.get(nextId) : undefined;
        if (!current || !next) continue;
        if (current.family === next.family) {
          found.push(
            `${plot.name}: ${current.family} follows ${current.family} between ${seasons[index].label} and ${seasons[index + 1].label}.`,
          );
        }
        if (current.id === next.id) {
          found.push(`${plot.name}: ${current.name} is planted twice in a row.`);
        }
      }
      const heavyRun = seasons.reduce((run, season) => {
        const cropId = assignments[cellKey(plot.id, season.id)];
        const crop = cropId ? cropById.get(cropId) : undefined;
        const next = crop?.kind === "heavy" ? run + 1 : 0;
        if (next === 3) found.push(`${plot.name}: three heavy feeders in a row will drain the bed.`);
        return next;
      }, 0);
      void heavyRun;
    });
    return Array.from(new Set(found));
  }, [assignments, cropById, plots, seasons]);

  const dirty = saved !== JSON.stringify(assignments);
  const selectedCrop = cropById.get(selected) ?? null;

  const plant = (plotId: string, seasonId: string) => {
    const key = cellKey(plotId, seasonId);
    const current = assignments[key];
    const plot = plots.find((entry) => entry.id === plotId);
    const season = seasons.find((entry) => entry.id === seasonId);
    if (current && current === selected) {
      setAssignments((state) => {
        const next = { ...state };
        delete next[key];
        return next;
      });
      setAnnouncement(`Cleared ${plot?.name ?? "plot"} in ${season?.label ?? "season"}.`);
      return;
    }
    if (!selectedCrop) return;
    setAssignments((state) => ({ ...state, [key]: selectedCrop.id }));
    setAnnouncement(`${selectedCrop.name} planted in ${plot?.name ?? "plot"}, ${season?.label ?? "season"}.`);
  };

  const autoPlan = () => {
    const next: Record<string, string> = {};
    const usage = new Map<CropFamily, number>();
    plots.forEach((plot) => {
      const recent: (RotationCrop | undefined)[] = [];
      seasons.forEach((season) => {
        const previous = recent[recent.length - 1];
        const before = recent[recent.length - 2];
        const ranked = crops
          .map((crop) => {
            let score = 0;
            if (!previous || previous.family !== crop.family) score += 4;
            if (before && before.family === crop.family) score -= 3;
            if (previous && previous.id === crop.id) score -= 5;
            if (previous && previous.kind === "heavy" && crop.kind === "legume") score += 3;
            score -= (usage.get(crop.family) ?? 0) * 0.6;
            if (crop.kind === "legume") score += 0.5;
            return { crop, score };
          })
          .sort((a, b) => b.score - a.score || a.crop.id.localeCompare(b.crop.id));
        const chosen = ranked[0]?.crop;
        if (chosen) {
          next[cellKey(plot.id, season.id)] = chosen.id;
          usage.set(chosen.family, (usage.get(chosen.family) ?? 0) + 1);
          recent.push(chosen);
        }
      });
    });
    setAssignments(next);
    setAnnouncement("Balanced rotation generated across every bed.");
  };

  const reset = () => {
    setAssignments(initialAssignments);
    setSaved("");
    setAnnouncement("Rotation reset to the starting beds.");
  };

  const save = () => {
    setSaved(JSON.stringify(assignments));
    setAnnouncement(
      `${planted} crops saved with ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.`,
    );
    onSave?.(assignments);
  };

  const focusCell = (plotIndex: number, seasonIndex: number) => {
    const plot = plots[plotIndex];
    const season = seasons[seasonIndex];
    if (!plot || !season) return;
    document.getElementById(`rotation-${plot.id}-${season.id}`)?.focus();
  };

  return (
    <div
      data-slot="crop-rotation-planner"
      data-crop={selected}
      data-coverage={coverage}
      data-warnings={warnings.length}
      data-nitrogen={nitrogen}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Sprout className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={autoPlan}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Auto-plan
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border bg-background px-3 py-2">
          <p className="text-[11px] text-muted-foreground">Beds planted</p>
          <p className="text-lg font-semibold tabular-nums">
            {coverage}
            <span className="text-xs font-normal text-muted-foreground">%</span>
          </p>
        </div>
        <div className="rounded-xl border bg-background px-3 py-2">
          <p className="text-[11px] text-muted-foreground">Legumes</p>
          <p className="text-lg font-semibold tabular-nums">{legumeCount}</p>
        </div>
        <div className="rounded-xl border bg-background px-3 py-2">
          <p className="text-[11px] text-muted-foreground">Families</p>
          <p className="text-lg font-semibold tabular-nums">{familiesUsed.size}</p>
        </div>
        <div className="rounded-xl border bg-background px-3 py-2">
          <p className="text-[11px] text-muted-foreground">Warnings</p>
          <p
            className={cn(
              "text-lg font-semibold tabular-nums",
              warnings.length ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400",
            )}
          >
            {warnings.length}
          </p>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col gap-2" aria-label="Crop library">
          <p className="text-xs font-semibold">Crop library</p>
          <div
            role="radiogroup"
            aria-label="Crop to plant"
            className="grid grid-cols-2 gap-1.5 lg:grid-cols-1"
          >
            {crops.map((crop) => {
              const active = crop.id === selected;
              const meta = FAMILY_META[crop.family];
              return (
                <button
                  key={crop.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setSelected(crop.id)}
                  onKeyDown={(event) => {
                    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
                      return;
                    }
                    event.preventDefault();
                    const index = crops.findIndex((entry) => entry.id === crop.id);
                    let nextIndex = index;
                    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                      nextIndex = (index - 1 + crops.length) % crops.length;
                    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                      nextIndex = (index + 1) % crops.length;
                    } else if (event.key === "Home") {
                      nextIndex = 0;
                    } else if (event.key === "End") {
                      nextIndex = crops.length - 1;
                    }
                    setSelected(crops[nextIndex].id);
                  }}
                  className={cn(
                    "relative flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-emerald-600/50 bg-emerald-500/10"
                      : "border-border bg-background hover:bg-muted/50",
                  )}
                >
                  <span className={cn("size-2 shrink-0 rounded-full", meta.dot)} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">{crop.name}</span>
                    <span className="block text-[10px] text-muted-foreground">{meta.label}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded px-1 py-px text-[9px] tabular-nums",
                      crop.nitrogen > 0
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {crop.nitrogen > 0 ? "+" : ""}
                    {crop.nitrogen}N
                  </span>
                </button>
              );
            })}
          </div>
          {selectedCrop ? (
            <div className="rounded-lg border border-dashed bg-muted/30 px-2.5 py-2 text-[11px] leading-4">
              <p className="font-medium">{selectedCrop.name}</p>
              <p className="text-muted-foreground">
                {KIND_LABEL[selectedCrop.kind]} · ~{selectedCrop.days} days in the ground
              </p>
              <p className="mt-1 flex items-center gap-1 text-muted-foreground">
                <Leaf className="size-3" aria-hidden="true" />
                Click a bed to plant or clear.
              </p>
            </div>
          ) : null}
        </section>

        <section className="flex min-w-0 flex-col gap-2" aria-label="Rotation grid">
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <caption className="sr-only">Crop rotation by bed and season</caption>
              <thead>
                <tr className="bg-muted/50">
                  <th scope="col" className="w-28 px-2.5 py-2 text-left text-[11px] font-medium text-muted-foreground">
                    Bed
                  </th>
                  {seasons.map((season) => (
                    <th
                      key={season.id}
                      scope="col"
                      className="px-2 py-2 text-left text-[11px] font-medium text-muted-foreground"
                    >
                      {season.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plots.map((plot, plotIndex) => (
                  <tr key={plot.id} className="border-t">
                    <th scope="row" className="px-2.5 py-2 text-left align-top">
                      <span className="block text-xs font-semibold">{plot.name}</span>
                      <span className="block text-[10px] font-normal text-muted-foreground">
                        {plot.area} ha
                      </span>
                    </th>
                    {seasons.map((season, seasonIndex) => {
                      const key = cellKey(plot.id, season.id);
                      const cropId = assignments[key];
                      const crop = cropId ? cropById.get(cropId) : undefined;
                      const meta = crop ? FAMILY_META[crop.family] : null;
                      const rowWarn = warnings.some((warning) => warning.startsWith(plot.name));
                      return (
                        <td key={season.id} className="p-1 align-top">
                          <button
                            type="button"
                            id={`rotation-${plot.id}-${season.id}`}
                            onClick={() => plant(plot.id, season.id)}
                            onKeyDown={(event) => {
                              if (event.key === "ArrowRight") {
                                event.preventDefault();
                                focusCell(plotIndex, Math.min(seasons.length - 1, seasonIndex + 1));
                              } else if (event.key === "ArrowLeft") {
                                event.preventDefault();
                                focusCell(plotIndex, Math.max(0, seasonIndex - 1));
                              } else if (event.key === "ArrowDown") {
                                event.preventDefault();
                                focusCell(Math.min(plots.length - 1, plotIndex + 1), seasonIndex);
                              } else if (event.key === "ArrowUp") {
                                event.preventDefault();
                                focusCell(Math.max(0, plotIndex - 1), seasonIndex);
                              }
                            }}
                            aria-label={
                              crop
                                ? `${plot.name}, ${season.label}: ${crop.name}. Click to clear or replace.`
                                : `${plot.name}, ${season.label}: empty. Click to plant ${selectedCrop?.name ?? "the selected crop"}.`
                            }
                            aria-pressed={Boolean(crop)}
                            className={cn(
                              "relative flex h-16 w-full flex-col justify-center gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              crop
                                ? "border-border bg-background hover:bg-muted/40"
                                : "border-dashed border-border bg-muted/20 hover:border-emerald-500/50 hover:bg-emerald-500/[0.06]",
                            )}
                          >
                            <AnimatePresence initial={false} mode="wait">
                              {crop && meta ? (
                                <motion.span
                                  key={crop.id}
                                  initial={reduce ? false : { opacity: 0, scale: 0.92 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                                  className="flex flex-col gap-0.5"
                                >
                                  <span className="flex items-center gap-1">
                                    <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
                                    <span className="truncate text-[11px] font-medium">{crop.name}</span>
                                  </span>
                                  <span className={cn("w-fit rounded px-1 py-px text-[9px]", meta.tone)}>
                                    {meta.label}
                                  </span>
                                </motion.span>
                              ) : (
                                <motion.span
                                  key="empty"
                                  initial={reduce ? false : { opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="flex items-center gap-1 text-[10px] text-muted-foreground"
                                >
                                  <span className="grid size-4 place-items-center rounded border border-dashed">
                                    +
                                  </span>
                                  Plant
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {rowWarn && crop ? (
                              <span className="absolute right-1 top-1 size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                            ) : null}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
            <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Wheat className="size-3.5" aria-hidden="true" />
              Soil nitrogen
            </span>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn("h-full rounded-full", nitrogen >= 0 ? "bg-emerald-500" : "bg-amber-500")}
                animate={{ width: `${nitrogenPct}%` }}
                transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
              />
            </div>
            <span className="w-12 text-right text-[11px] font-semibold tabular-nums">
              {nitrogen > 0 ? "+" : ""}
              {nitrogen}
            </span>
          </div>
        </section>
      </div>

      <AnimatePresence initial={false}>
        {warnings.length > 0 ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <TriangleAlert className="size-3.5" aria-hidden="true" />
                Rotation checks
              </p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {warnings.map((warning) => (
                  <li key={warning} className="text-[11px] leading-4 text-amber-700/90 dark:text-amber-200/90">
                    · {warning}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="clear"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300"
          >
            <Check className="size-3.5" aria-hidden="true" />
            No rotation conflicts. The beds follow a healthy sequence.
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">
          {dirty ? "Unsaved changes" : saved ? "Rotation saved" : "Not saved yet"}
        </span>
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <Save className="size-3.5" aria-hidden="true" />
          Save rotation
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default CropRotationPlanner;
