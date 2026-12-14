"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Plus,
  RotateCcw,
  Save,
  Scale,
  ThumbsUp,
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

export type DecisionStatus = "proposed" | "decided" | "revisit";
export type DecisionOption = {
  id: string;
  label: string;
  pros: string;
  cons: string;
  votes: number;
};

export type Decision = {
  id: string;
  title: string;
  context: string;
  owner: string;
  date: string;
  status: DecisionStatus;
  chosenOptionId: string | null;
  rationale: string;
  options: DecisionOption[];
};

export type DecisionLogProps = React.ComponentProps<"div"> & {
  decisions: Decision[];
  title?: string;
  onSave?: (decisions: Decision[]) => void;
};

const STATUS_TONE: Record<DecisionStatus, string> = {
  proposed: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  decided: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  revisit: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

export function DecisionLog({
  decisions,
  title = "Decision log",
  onSave,
  className,
  ...props
}: DecisionLogProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<Decision[]>(decisions);
  const [selectedId, setSelectedId] = React.useState<string | null>(decisions[0]?.id ?? null);
  const [statusFilter, setStatusFilter] = React.useState<DecisionStatus | "all">("all");
  const [voted, setVoted] = React.useState<Set<string>>(new Set());
  const [lastDeleted, setLastDeleted] = React.useState<Decision | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const selected = list.find((decision) => decision.id === selectedId) ?? null;
  const decided = list.filter((decision) => decision.status === "decided").length;
  const proposed = list.filter((decision) => decision.status === "proposed").length;
  const revisit = list.filter((decision) => decision.status === "revisit").length;

  const visible = list
    .filter((decision) => statusFilter === "all" || decision.status === statusFilter)
    .sort((a, b) => {
      const order: Record<DecisionStatus, number> = { proposed: 0, revisit: 1, decided: 2 };
      return order[a.status] - order[b.status] || a.title.localeCompare(b.title);
    });

  const invalid = Boolean(
    selected &&
      (!selected.title.trim() ||
        (selected.status === "decided" && (!selected.chosenOptionId || !selected.rationale.trim()))),
  );

  const update = (patch: Partial<Decision>) => {
    if (!selected) return;
    setList((current) =>
      current.map((decision) => (decision.id === selected.id ? { ...decision, ...patch } : decision)),
    );
    setSaved(false);
  };

  const addDecision = () => {
    const decision: Decision = {
      id: `decision-${Date.now()}`,
      title: "Untitled decision",
      context: "",
      owner: "Unassigned",
      date: "Today",
      status: "proposed",
      chosenOptionId: null,
      rationale: "",
      options: [
        { id: `opt-${Date.now()}-1`, label: "Option A", pros: "", cons: "", votes: 0 },
        { id: `opt-${Date.now()}-2`, label: "Option B", pros: "", cons: "", votes: 0 },
      ],
    };
    setList((current) => [decision, ...current]);
    setSelectedId(decision.id);
    setSaved(false);
    setAnnouncement("Decision added.");
  };

  const updateOption = (optionId: string, patch: Partial<DecisionOption>) => {
    if (!selected) return;
    setList((current) =>
      current.map((decision) =>
        decision.id === selected.id
          ? {
              ...decision,
              options: decision.options.map((option) =>
                option.id === optionId ? { ...option, ...patch } : option,
              ),
            }
          : decision,
      ),
    );
    setSaved(false);
  };

  const addOption = () => {
    if (!selected) return;
    update({
      options: [
        ...selected.options,
        { id: `opt-${Date.now()}`, label: `Option ${selected.options.length + 1}`, pros: "", cons: "", votes: 0 },
      ],
    });
  };

  const removeOption = (optionId: string) => {
    if (!selected || selected.options.length <= 2) return;
    const options = selected.options.filter((option) => option.id !== optionId);
    update({
      options,
      chosenOptionId: selected.chosenOptionId === optionId ? null : selected.chosenOptionId,
    });
  };

  const support = (optionId: string) => {
    const already = voted.has(optionId);
    setVoted((current) => {
      const next = new Set(current);
      if (next.has(optionId)) next.delete(optionId);
      else next.add(optionId);
      return next;
    });
    const option = selected?.options.find((entry) => entry.id === optionId);
    if (option) updateOption(optionId, { votes: Math.max(0, option.votes + (already ? -1 : 1)) });
    setAnnouncement(already ? "Support withdrawn." : "Support added to the option.");
  };

  const remove = () => {
    if (!selected) return;
    setLastDeleted(selected);
    setList((current) => current.filter((decision) => decision.id !== selected.id));
    setSelectedId(null);
    setSaved(false);
    setAnnouncement("Decision removed.");
  };

  const undoRemove = () => {
    if (!lastDeleted) return;
    setList((current) => [lastDeleted, ...current]);
    setSelectedId(lastDeleted.id);
    setAnnouncement("Decision restored.");
    setLastDeleted(null);
  };

  const save = () => {
    const blocked = list.some(
      (decision) =>
        !decision.title.trim() ||
        (decision.status === "decided" && (!decision.chosenOptionId || !decision.rationale.trim())),
    );
    if (blocked) {
      setAnnouncement("Finish every decided entry before saving the log.");
      return;
    }
    setSaved(true);
    setAnnouncement(`${list.length} decisions saved.`);
    onSave?.(list);
  };

  const reset = () => {
    setList(decisions);
    setSelectedId(decisions[0]?.id ?? null);
    setStatusFilter("all");
    setVoted(new Set());
    setLastDeleted(null);
    setSaved(false);
    setAnnouncement("Decision log reset.");
  };

  const chosen = selected?.options.find((option) => option.id === selected.chosenOptionId) ?? null;

  return (
    <div
      data-slot="decision-log"
      data-decisions={list.length}
      data-decided={decided}
      data-selected={selectedId ?? ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Scale className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {proposed} proposed · {revisit} to revisit · {decided} decided
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={addDecision}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-3" aria-hidden="true" />
            New decision
          </button>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Save className="size-3.5" aria-hidden="true" />
            {saved ? "Saved" : "Save log"}
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[15rem_1fr]">
        <aside className="flex min-w-0 flex-col gap-1.5">
          <div role="radiogroup" aria-label="Decision filter" className="flex flex-wrap gap-1 rounded-lg border bg-muted/30 p-0.5 text-[9px] font-medium">
            {(
              [
                ["all", "All"],
                ["proposed", "Proposed"],
                ["revisit", "Revisit"],
                ["decided", "Decided"],
              ] as const
            ).map(([id, label]) => (
              <label
                key={id}
                className={cn(
                  "cursor-pointer rounded-md px-1.5 py-1 transition-colors",
                  statusFilter === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                <input
                  type="radio"
                  name="decision-filter"
                  className="sr-only"
                  checked={statusFilter === id}
                  onChange={() => setStatusFilter(id)}
                />
                {label}
              </label>
            ))}
          </div>
          <ul className="flex max-h-[23rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            <AnimatePresence initial={false}>
              {visible.map((decision) => {
                const isSelected = selectedId === decision.id;
                const option = decision.options.find((entry) => entry.id === decision.chosenOptionId);
                return (
                  <motion.li
                    key={decision.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(decision.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected
                          ? "border-primary/50 bg-primary/[0.05]"
                          : "border-transparent hover:bg-muted/50",
                      )}
                    >
                      <span className="flex items-center gap-1">
                        <span className={cn("rounded-full px-1.5 py-px text-[8px] font-semibold capitalize", STATUS_TONE[decision.status])}>
                          {decision.status}
                        </span>
                        <span className="ml-auto text-[8px] text-muted-foreground">{decision.date}</span>
                      </span>
                      <span className="line-clamp-2 text-[10px] font-medium">{decision.title}</span>
                      <span className="flex items-center gap-1 text-[8px] text-muted-foreground">
                        <UserRound className="size-2" aria-hidden="true" />
                        {decision.owner}
                        {option ? <span className="truncate">· {option.label}</span> : null}
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {visible.length === 0 ? (
              <li className="px-2 py-8 text-center text-[10px] text-muted-foreground">
                No decision matches this filter.
              </li>
            ) : null}
          </ul>
          <AnimatePresence>
            {lastDeleted ? (
              <motion.button
                type="button"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={undoRemove}
                className="inline-flex items-center gap-1 self-start rounded-md px-1.5 py-0.5 text-[9px] font-medium text-amber-700 transition-colors hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300"
              >
                <Undo2 className="size-2.5" aria-hidden="true" />
                Undo delete
              </motion.button>
            ) : null}
          </AnimatePresence>
        </aside>

        <div className="flex min-w-0 flex-col gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {selected.status === "decided" ? "Decision record" : "Open decision"}
                  </span>
                  <button
                    type="button"
                    onClick={remove}
                    className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                  >
                    <Trash2 className="size-2.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Title
                  <input
                    value={selected.title}
                    onChange={(event) => update({ title: event.target.value })}
                    className="rounded border bg-background px-2 py-1 text-[11px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-1">
                  <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                    Context
                    <input
                      value={selected.context}
                      onChange={(event) => update({ context: event.target.value })}
                      placeholder="Why this decision matters"
                      className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                    Owner
                    <input
                      value={selected.owner}
                      onChange={(event) => update({ owner: event.target.value })}
                      className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                    Status
                    <select
                      value={selected.status}
                      onChange={(event) => update({ status: event.target.value as DecisionStatus })}
                      className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="proposed">Proposed</option>
                      <option value="revisit">Revisit</option>
                      <option value="decided">Decided</option>
                    </select>
                  </label>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Options
                  </span>
                  <button
                    type="button"
                    onClick={addOption}
                    className="inline-flex items-center gap-1 rounded border border-dashed px-1.5 py-0.5 text-[8px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Plus className="size-2" aria-hidden="true" />
                    Add option
                  </button>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {selected.options.map((option) => {
                    const isChosen = selected.chosenOptionId === option.id;
                    const hasVoted = voted.has(option.id);
                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex flex-col gap-1 rounded-lg border p-1.5 transition-colors",
                          isChosen ? "border-emerald-500/50 bg-emerald-500/[0.05]" : "bg-background",
                        )}
                      >
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => update({ chosenOptionId: isChosen ? null : option.id })}
                            aria-pressed={isChosen}
                            aria-label={`Choose ${option.label}`}
                            className={cn(
                              "grid size-4 shrink-0 place-items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              isChosen
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : "border-muted-foreground/40",
                            )}
                          >
                            {isChosen ? <Check className="size-2.5" aria-hidden="true" /> : null}
                          </button>
                          <input
                            value={option.label}
                            onChange={(event) => updateOption(option.id, { label: event.target.value })}
                            aria-label="Option label"
                            className="min-w-0 flex-1 rounded border bg-card px-1.5 py-0.5 text-[9px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <button
                            type="button"
                            onClick={() => support(option.id)}
                            aria-pressed={hasVoted}
                            aria-label={`${hasVoted ? "Withdraw support for" : "Support"} ${option.label}`}
                            className={cn(
                              "inline-flex items-center gap-0.5 rounded-full border px-1 py-0.5 text-[8px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              hasVoted
                                ? "border-primary bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted",
                            )}
                          >
                            <ThumbsUp className="size-2" aria-hidden="true" />
                            {option.votes}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeOption(option.id)}
                            disabled={selected.options.length <= 2}
                            aria-label={`Remove ${option.label}`}
                            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-rose-600 disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Trash2 className="size-2.5" aria-hidden="true" />
                          </button>
                        </div>
                        <label className="flex flex-col gap-0.5 text-[7px] uppercase tracking-wide text-muted-foreground">
                          Pros
                          <textarea
                            value={option.pros}
                            onChange={(event) => updateOption(option.id, { pros: event.target.value })}
                            rows={2}
                            className="resize-none rounded border bg-card px-1.5 py-0.5 text-[8px] leading-3 normal-case tracking-normal text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </label>
                        <label className="flex flex-col gap-0.5 text-[7px] uppercase tracking-wide text-muted-foreground">
                          Cons
                          <textarea
                            value={option.cons}
                            onChange={(event) => updateOption(option.id, { cons: event.target.value })}
                            rows={2}
                            className="resize-none rounded border bg-card px-1.5 py-0.5 text-[8px] leading-3 normal-case tracking-normal text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>

                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Rationale
                  <textarea
                    value={selected.rationale}
                    onChange={(event) => update({ rationale: event.target.value })}
                    rows={2}
                    placeholder="Why this option wins, and what would make the team revisit it."
                    className={cn(
                      "resize-none rounded border bg-background px-2 py-1 text-[9px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected.status === "decided" && !selected.rationale.trim() && "border-amber-500/60",
                    )}
                  />
                </label>

                {selected.status === "decided" && chosen ? (
                  <p className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[9px] text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="size-2.5" aria-hidden="true" />
                    Decided in favour of <span className="font-semibold">{chosen.label}</span>.
                  </p>
                ) : null}
                {invalid ? (
                  <p className="flex items-center gap-1 rounded-lg bg-amber-500/10 px-2 py-1 text-[9px] text-amber-800 dark:text-amber-200">
                    <Clock className="size-2.5" aria-hidden="true" />
                    A decided entry needs one chosen option and a rationale.
                  </p>
                ) : null}
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-dashed px-3 py-10 text-center text-[10px] text-muted-foreground"
              >
                Select a decision to review its options and rationale.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="flex items-center gap-1 text-[9px] text-muted-foreground">
          <Flag className="size-2.5" aria-hidden="true" />
          Support votes are advisory; the chosen option is recorded separately.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset log
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default DecisionLog;
