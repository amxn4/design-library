"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  Grid3x3,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Trash2,
  Undo2,
  UserRound,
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

export type RiskStatus = "open" | "mitigating" | "closed";

export type Risk = {
  id: string;
  title: string;
  description: string;
  category: string;
  likelihood: number;
  impact: number;
  owner: string;
  status: RiskStatus;
  mitigation: string;
};

export type RiskRegisterProps = React.ComponentProps<"div"> & {
  risks: Risk[];
  title?: string;
  onSave?: (risks: Risk[]) => void;
};

function levelFor(score: number) {
  if (score >= 20) return { label: "Critical", tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300", fill: "bg-rose-500" };
  if (score >= 12) return { label: "High", tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300", fill: "bg-amber-500" };
  if (score >= 6) return { label: "Medium", tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300", fill: "bg-sky-500" };
  return { label: "Low", tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", fill: "bg-emerald-500" };
}

export function RiskRegister({
  risks,
  title = "Risk register",
  onSave,
  className,
  ...props
}: RiskRegisterProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<Risk[]>(risks);
  const [selectedId, setSelectedId] = React.useState<string | null>(risks[0]?.id ?? null);
  const [query, setQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<RiskStatus | "all">("all");
  const [cell, setCell] = React.useState<{ likelihood: number; impact: number } | null>(null);
  const [lastDeleted, setLastDeleted] = React.useState<Risk | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const categories = ["all", ...new Set(list.map((risk) => risk.category))];
  const selected = list.find((risk) => risk.id === selectedId) ?? null;
  const open = list.filter((risk) => risk.status !== "closed");
  const high = list.filter((risk) => risk.status !== "closed" && risk.likelihood * risk.impact >= 12);
  const average =
    list.length === 0
      ? 0
      : Math.round((list.reduce((sum, risk) => sum + risk.likelihood * risk.impact, 0) / list.length) * 10) / 10;
  const mitigationCovered = open.filter((risk) => risk.mitigation.trim().length > 0).length;
  const mitigationShare = open.length === 0 ? 100 : Math.round((mitigationCovered / open.length) * 100);
  const scoreOf = (risk: Risk) => risk.likelihood * risk.impact;
  const severityMix = [
    { key: "critical", label: "Critical", count: open.filter((risk) => scoreOf(risk) >= 20).length, dot: "bg-rose-500" },
    { key: "high", label: "High", count: open.filter((risk) => scoreOf(risk) >= 12 && scoreOf(risk) < 20).length, dot: "bg-amber-500" },
    { key: "medium", label: "Medium", count: open.filter((risk) => scoreOf(risk) >= 6 && scoreOf(risk) < 12).length, dot: "bg-sky-500" },
    { key: "low", label: "Low", count: open.filter((risk) => scoreOf(risk) < 6).length, dot: "bg-emerald-500" },
  ] as const;

  const visible = list
    .filter((risk) => risk.title.toLowerCase().includes(query.trim().toLowerCase()) || risk.owner.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((risk) => categoryFilter === "all" || risk.category === categoryFilter)
    .filter((risk) => statusFilter === "all" || risk.status === statusFilter)
    .filter((risk) => !cell || (risk.likelihood === cell.likelihood && risk.impact === cell.impact))
    .sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact);

  const update = (patch: Partial<Risk>) => {
    if (!selected) return;
    setList((current) => current.map((risk) => (risk.id === selected.id ? { ...risk, ...patch } : risk)));
    setSaved(false);
  };

  const addRisk = () => {
    const risk: Risk = {
      id: `risk-${Date.now()}`,
      title: "New risk",
      description: "",
      category: categories[1] ?? "General",
      likelihood: 3,
      impact: 3,
      owner: "Unassigned",
      status: "open",
      mitigation: "",
    };
    setList((current) => [risk, ...current]);
    setSelectedId(risk.id);
    setSaved(false);
    setAnnouncement("Risk added. Add a title and mitigation.");
  };

  const remove = () => {
    if (!selected) return;
    setLastDeleted(selected);
    setList((current) => current.filter((risk) => risk.id !== selected.id));
    setSelectedId(null);
    setSaved(false);
    setAnnouncement("Risk removed.");
  };

  const undoRemove = () => {
    if (!lastDeleted) return;
    setList((current) => [lastDeleted, ...current]);
    setSelectedId(lastDeleted.id);
    setAnnouncement("Risk restored.");
    setLastDeleted(null);
  };

  const save = () => {
    setSaved(true);
    setAnnouncement(`${list.length} risks saved with ${high.length} high or critical.`);
    onSave?.(list);
  };

  const reset = () => {
    setList(risks);
    setSelectedId(risks[0]?.id ?? null);
    setQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setCell(null);
    setLastDeleted(null);
    setSaved(false);
    setAnnouncement("Risk register reset.");
  };

  return (
    <div
      data-slot="risk-register"
      data-open={open.length}
      data-high={high.length}
      data-average={average}
      data-cell={cell ? `${cell.likelihood}x${cell.impact}` : ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <ShieldAlert className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {open.length} open · {high.length} high or critical · average score {average}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={addRisk}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-3" aria-hidden="true" />
            Add risk
          </button>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Save className="size-3.5" aria-hidden="true" />
            {saved ? "Saved" : "Save register"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        {(
          [
            {
              id: "open",
              label: "Open risks",
              value: `${open.length}`,
              sub: `${Math.max(0, list.length - open.length)} closed out`,
              share: list.length === 0 ? 0 : Math.round((open.length / list.length) * 100),
              bar: "bg-sky-500",
              frame: "border-sky-500/25 bg-sky-500/[0.04]",
              tone: "text-sky-700 dark:text-sky-300",
            },
            {
              id: "high",
              label: "High or critical",
              value: `${high.length}`,
              sub: `${open.length === 0 ? 0 : Math.round((high.length / open.length) * 100)}% of open risks`,
              share: open.length === 0 ? 0 : Math.round((high.length / open.length) * 100),
              bar: "bg-rose-500",
              frame: "border-rose-500/25 bg-rose-500/[0.04]",
              tone: "text-rose-700 dark:text-rose-300",
            },
            {
              id: "mitigation",
              label: "Mitigation set",
              value: `${mitigationCovered}/${open.length}`,
              sub: `${mitigationShare}% of open risks`,
              share: mitigationShare,
              bar: "bg-emerald-500",
              frame: "border-emerald-500/25 bg-emerald-500/[0.04]",
              tone: "text-emerald-700 dark:text-emerald-300",
            },
          ] as const
        ).map((lane) => (
          <div key={lane.id} className={cn("flex flex-col gap-1 rounded-lg border px-2 py-1.5", lane.frame)}>
            <div className="flex items-center justify-between gap-1 text-[9px] font-semibold">
              <span className={lane.tone}>{lane.label}</span>
              <span className="tabular-nums">{lane.value}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <motion.span
                className={cn("block h-full rounded-full", lane.bar)}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(100, lane.share))}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
            </div>
            <span className="text-[8px] text-muted-foreground">{lane.sub}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/20 px-2.5 py-1.5">
        <span className="text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">Open severity</span>
        <div className="flex h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          {severityMix.map((entry) => (
            <motion.span
              key={entry.key}
              className={cn("block h-full", entry.dot)}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: open.length === 0 ? "0%" : `${(entry.count / open.length) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {severityMix.map((entry) => (
            <span key={entry.key} className="inline-flex items-center gap-1 text-[8px] text-muted-foreground">
              <span className={cn("size-1.5 rounded-full", entry.dot)} aria-hidden="true" />
              {entry.label}
              <span className="font-semibold tabular-nums text-foreground">{entry.count}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[15rem_1fr]">
        <section aria-label="Risk matrix" className="flex flex-col gap-1.5 rounded-xl border bg-muted/20 p-2.5">
          <div className="flex items-center justify-between gap-1">
            <h3 className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Grid3x3 className="size-3" aria-hidden="true" />
              Likelihood × impact
            </h3>
            {cell ? (
              <button
                type="button"
                onClick={() => setCell(null)}
                className="rounded px-1 text-[8px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-[1rem_1fr] gap-1">
            <div className="flex flex-col justify-between text-center text-[7px] text-muted-foreground">
              <span>5</span>
              <span>4</span>
              <span>3</span>
              <span>2</span>
              <span>1</span>
            </div>
            <div className="grid grid-cols-5 gap-0.5">
              {[5, 4, 3, 2, 1].map((likelihood) =>
                [1, 2, 3, 4, 5].map((impact) => {
                  const score = likelihood * impact;
                  const level = levelFor(score);
                  const count = list.filter((risk) => risk.likelihood === likelihood && risk.impact === impact).length;
                  const isSelected = cell?.likelihood === likelihood && cell?.impact === impact;
                  return (
                    <button
                      key={`${likelihood}-${impact}`}
                      type="button"
                      onClick={() =>
                        setCell(isSelected ? null : { likelihood, impact })
                      }
                      aria-label={`Likelihood ${likelihood}, impact ${impact}, ${count} risks`}
                      className={cn(
                        "relative flex aspect-square items-center justify-center rounded text-[9px] font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        level.fill,
                        count === 0 ? "opacity-20" : "opacity-100",
                        isSelected && "ring-2 ring-foreground ring-offset-1 ring-offset-background",
                      )}
                    >
                      <span className={cn("text-white", count === 0 && "opacity-0")}>{count}</span>
                    </button>
                  );
                }),
              )}
            </div>
          </div>
          <div className="flex justify-between px-4 text-[7px] text-muted-foreground">
            {[1, 2, 3, 4, 5].map((impact) => (
              <span key={impact}>{impact}</span>
            ))}
          </div>
          <div className="mt-0.5 flex flex-wrap gap-1 text-[7px] text-muted-foreground">
            {["Low", "Medium", "High", "Critical"].map((label) => {
              const level = levelFor(label === "Low" ? 2 : label === "Medium" ? 8 : label === "High" ? 15 : 24);
              return (
                <span key={label} className="inline-flex items-center gap-1">
                  <span className={cn("size-1.5 rounded-full", level.fill)} aria-hidden="true" />
                  {label}
                </span>
              );
            })}
          </div>
        </section>

        <section aria-label="Risk list" className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <div className="relative min-w-32 flex-1">
              <Search className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search risks or owners"
                aria-label="Search risks"
                className="w-full rounded-lg border bg-background py-1 pl-7 pr-2 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Category filter"
              className="rounded-lg border bg-background px-1.5 py-1 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "all" ? "All categories" : category}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as RiskStatus | "all")}
              aria-label="Status filter"
              className="rounded-lg border bg-background px-1.5 py-1 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="mitigating">Mitigating</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <ul className="flex max-h-[18rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            <AnimatePresence initial={false}>
              {visible.map((risk) => {
                const score = risk.likelihood * risk.impact;
                const level = levelFor(score);
                const isSelected = selectedId === risk.id;
                return (
                  <motion.li
                    key={risk.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2 }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(risk.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected ? "border-primary/50 bg-primary/[0.05]" : "border-transparent hover:bg-muted/50",
                        risk.status === "closed" && "opacity-55",
                      )}
                    >
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-[9px] font-bold text-white", level.fill)}>
                        {score}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[10px] font-medium">{risk.title}</span>
                        <span className="flex items-center gap-1.5 text-[8px] text-muted-foreground">
                          <span className="rounded bg-muted px-1 py-px">{risk.category}</span>
                          <span className="inline-flex items-center gap-0.5">
                            <UserRound className="size-2" aria-hidden="true" />
                            {risk.owner}
                          </span>
                          <span className="capitalize">· {risk.status}</span>
                        </span>
                      </span>
                      <span className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-semibold", level.tone)}>
                        {level.label}
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {visible.length === 0 ? (
              <li className="px-2 py-8 text-center text-[10px] text-muted-foreground">
                No risk matches the current filters.
              </li>
            ) : null}
          </ul>
          <div className="flex items-center justify-between gap-2">
            <AnimatePresence>
              {lastDeleted ? (
                <motion.button
                  type="button"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={undoRemove}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-medium text-amber-700 transition-colors hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300"
                >
                  <Undo2 className="size-2.5" aria-hidden="true" />
                  Undo delete
                </motion.button>
              ) : (
                <span className="text-[8px] text-muted-foreground">
                  {cell ? "Showing one matrix cell. Clear it to see every risk." : "Click a matrix cell to filter."}
                </span>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {selected ? (
          <motion.section
            key={selected.id}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            aria-label="Risk detail"
            className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Risk detail</span>
              <button
                type="button"
                onClick={remove}
                className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
              >
                <Trash2 className="size-2.5" aria-hidden="true" />
                Delete risk
              </button>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-[1.4fr_1fr]">
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                Title
                <input
                  value={selected.title}
                  onChange={(event) => update({ title: event.target.value })}
                  className="rounded border bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                Owner
                <input
                  value={selected.owner}
                  onChange={(event) => update({ owner: event.target.value })}
                  className="rounded border bg-background px-1.5 py-0.5 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            </div>
            <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
              Description
              <textarea
                value={selected.description}
                onChange={(event) => update({ description: event.target.value })}
                rows={2}
                className="resize-none rounded border bg-background px-1.5 py-1 text-[10px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                Likelihood <span className="font-semibold text-foreground">{selected.likelihood}</span>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={selected.likelihood}
                  onChange={(event) => update({ likelihood: Number(event.target.value) })}
                  className="h-1 cursor-pointer accent-[var(--primary)]"
                />
              </label>
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                Impact <span className="font-semibold text-foreground">{selected.impact}</span>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={selected.impact}
                  onChange={(event) => update({ impact: Number(event.target.value) })}
                  className="h-1 cursor-pointer accent-[var(--primary)]"
                />
              </label>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-[1.4fr_1fr]">
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                Mitigation
                <textarea
                  value={selected.mitigation}
                  onChange={(event) => update({ mitigation: event.target.value })}
                  rows={2}
                  className="resize-none rounded border bg-background px-1.5 py-1 text-[10px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              <div className="flex flex-col gap-1">
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Category
                  <input
                    value={selected.category}
                    onChange={(event) => update({ category: event.target.value })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Status
                  <select
                    value={selected.status}
                    onChange={(event) => update({ status: event.target.value as RiskStatus })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="open">Open</option>
                    <option value="mitigating">Mitigating</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
              </div>
            </div>
            <p className="flex items-center gap-1 rounded bg-background px-2 py-1 text-[9px] text-muted-foreground">
              <AlertTriangle className="size-2.5 text-amber-500" aria-hidden="true" />
              Score {selected.likelihood * selected.impact} ·{" "}
              {levelFor(selected.likelihood * selected.impact).label}. Updating the sliders moves the
              risk on the matrix.
            </p>
          </motion.section>
        ) : (
          <motion.p
            key="empty"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-dashed px-3 py-6 text-center text-[10px] text-muted-foreground"
          >
            Select a risk to edit its assessment and mitigation.
          </motion.p>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="flex items-center gap-1 text-[9px] text-muted-foreground">
          <Check className="size-2.5" aria-hidden="true" />
          Scores are likelihood × impact, from 1 to 25.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset register
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default RiskRegister;
