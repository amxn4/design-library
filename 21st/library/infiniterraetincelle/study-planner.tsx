"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  CalendarRange,
  Check,
  Clock,
  GraduationCap,
  Plus,
  RotateCcw,
  Trash2,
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

export type StudySubject = { id: string; name: string; color: string; examIn: string };
export type StudyDay = { id: string; label: string; date: string };
export type StudySlot = { id: string; label: string };
export type StudyBlock = {
  id: string;
  dayId: string;
  slotId: string;
  subjectId: string;
  topic: string;
  done: boolean;
};

export type StudyPlannerProps = React.ComponentProps<"div"> & {
  weekLabel: string;
  subjects: StudySubject[];
  days: StudyDay[];
  slots: StudySlot[];
  initialBlocks: StudyBlock[];
  title?: string;
  onSave?: (blocks: StudyBlock[]) => void;
};

export function StudyPlanner({
  weekLabel,
  subjects,
  days,
  slots,
  initialBlocks,
  title = "Study planner",
  onSave,
  className,
  ...props
}: StudyPlannerProps) {
  const reduce = useHydratedReducedMotion();
  const [blocks, setBlocks] = React.useState<StudyBlock[]>(initialBlocks);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialBlocks[0]?.id ?? null);
  const [lastRemoved, setLastRemoved] = React.useState<StudyBlock | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const selected = blocks.find((block) => block.id === selectedId) ?? null;
  const done = blocks.filter((block) => block.done).length;
  const totalHours = (blocks.length * 1.5).toFixed(1);
  const doneHours = (done * 1.5).toFixed(1);
  const remainingHours = ((blocks.length - done) * 1.5).toFixed(1);
  const dayStats = days.map((day) => {
    const dayBlocks = blocks.filter((block) => block.dayId === day.id);
    return {
      day,
      count: dayBlocks.length,
      done: dayBlocks.filter((block) => block.done).length,
    };
  });

  const blockAt = (dayId: string, slotId: string) =>
    blocks.find((block) => block.dayId === dayId && block.slotId === slotId) ?? null;

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>("[data-cell]");
    if (!cell) return;
    const [rawRow, rawCol] = (cell.dataset.cell ?? "0-0").split("-").map(Number);
    let nextRow = rawRow;
    let nextCol = rawCol;
    if (event.key === "ArrowRight") nextCol = Math.min(days.length - 1, rawCol + 1);
    else if (event.key === "ArrowLeft") nextCol = Math.max(0, rawCol - 1);
    else if (event.key === "ArrowDown") nextRow = Math.min(slots.length - 1, rawRow + 1);
    else if (event.key === "ArrowUp") nextRow = Math.max(0, rawRow - 1);
    else if (event.key === "Home") nextCol = 0;
    else if (event.key === "End") nextCol = days.length - 1;
    else return;
    event.preventDefault();
    event.currentTarget
      .querySelector<HTMLElement>(`[data-cell="${nextRow}-${nextCol}"]`)
      ?.focus();
  };

  const subjectOf = (id: string) => subjects.find((subject) => subject.id === id);

  const addBlock = (dayId: string, slotId: string) => {
    const existing = blockAt(dayId, slotId);
    if (existing) {
      setSelectedId(existing.id);
      return;
    }
    const block: StudyBlock = {
      id: `block-${Date.now()}`,
      dayId,
      slotId,
      subjectId: subjects[0]?.id ?? "",
      topic: "",
      done: false,
    };
    setBlocks((current) => [...current, block]);
    setSelectedId(block.id);
    setAnnouncement("Study block added. Add a topic in the editor.");
  };

  const update = (patch: Partial<StudyBlock>) => {
    if (!selected) return;
    setBlocks((current) =>
      current.map((block) => (block.id === selected.id ? { ...block, ...patch } : block)),
    );
  };

  const remove = () => {
    if (!selected) return;
    setLastRemoved(selected);
    setBlocks((current) => current.filter((block) => block.id !== selected.id));
    setSelectedId(null);
    setAnnouncement("Study block removed.");
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    setBlocks((current) => [...current, lastRemoved]);
    setSelectedId(lastRemoved.id);
    setAnnouncement("Study block restored.");
    setLastRemoved(null);
  };

  const reset = () => {
    setBlocks(initialBlocks);
    setSelectedId(initialBlocks[0]?.id ?? null);
    setLastRemoved(null);
    setAnnouncement("Study week reset.");
  };

  return (
    <div
      data-slot="study-planner"
      data-blocks={blocks.length}
      data-done={done}
      data-remaining={remainingHours}
      data-selected={selectedId ?? ""}
      data-week={weekLabel}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <CalendarRange className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {weekLabel} · {blocks.length} blocks · {doneHours} of {totalHours} hours done
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setAnnouncement(`${blocks.length} study blocks saved.`);
            onSave?.(blocks);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Check className="size-3.5" aria-hidden="true" />
          Save week
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: "done", label: "Completed", value: `${done}/${blocks.length}`, share: blocks.length === 0 ? 0 : (done / blocks.length) * 100, bar: "bg-emerald-500", tone: "text-emerald-700 dark:text-emerald-300", frame: "border-emerald-500/25 bg-emerald-500/[0.04]" },
            { id: "hours", label: "Hours done", value: `${doneHours}h`, share: Number(totalHours) === 0 ? 0 : (Number(doneHours) / Number(totalHours)) * 100, bar: "bg-sky-500", tone: "text-sky-700 dark:text-sky-300", frame: "border-sky-500/25 bg-sky-500/[0.04]" },
            { id: "left", label: "Hours left", value: `${remainingHours}h`, share: Number(totalHours) === 0 ? 0 : (Number(remainingHours) / Number(totalHours)) * 100, bar: "bg-amber-500", tone: "text-amber-700 dark:text-amber-300", frame: "border-amber-500/25 bg-amber-500/[0.04]" },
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
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_13rem]">
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[34rem] border-collapse text-[9px]" onKeyDown={onGridKeyDown}>
            <caption className="sr-only">Weekly study plan</caption>
            <thead>
              <tr className="bg-muted/40">
                <th scope="col" className="w-14 px-1 py-1.5 text-left font-medium text-muted-foreground">Time</th>
                {days.map((day) => (
                  <th key={day.id} scope="col" className="px-1 py-1.5 text-center font-medium">
                    {day.label}
                    <span className="block text-[8px] font-normal text-muted-foreground">{day.date}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot, slotIndex) => (
                <tr key={slot.id} className="border-t">
                  <th scope="row" className="px-1 py-1 text-left font-normal text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-2.5" aria-hidden="true" />
                      {slot.label}
                    </span>
                  </th>
                  {days.map((day, dayIndex) => {
                    const block = blockAt(day.id, slot.id);
                    const subject = block ? subjectOf(block.subjectId) : null;
                    const cellKey = `${slotIndex}-${dayIndex}`;
                    return (
                      <td key={day.id} className="p-0.5">
                        {block && subject ? (
                          <motion.button
                            key={block.id}
                            type="button"
                            data-cell={cellKey}
                            data-row={slotIndex}
                            data-col={dayIndex}
                            initial={reduce ? false : { opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                            onClick={() => setSelectedId(block.id)}
                            aria-pressed={selectedId === block.id}
                            className={cn(
                              "flex h-11 w-full flex-col justify-center gap-0.5 rounded-md border px-1 py-0.5 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              selectedId === block.id && "ring-1 ring-primary ring-offset-1",
                            )}
                            style={{
                              backgroundColor: `${subject.color}14`,
                              borderColor: `${subject.color}55`,
                            }}
                          >
                            <span className="flex items-center gap-1">
                              <span
                                className="size-1.5 shrink-0 rounded-full"
                                style={{ background: subject.color }}
                                aria-hidden="true"
                              />
                              <span className="truncate text-[8px] font-semibold">{subject.name}</span>
                              {block.done ? (
                                <Check className="ml-auto size-2.5 shrink-0 text-emerald-500" aria-hidden="true" />
                              ) : null}
                            </span>
                            <span className={cn("truncate text-[8px] text-muted-foreground", block.done && "line-through")}>
                              {block.topic || "Untitled block"}
                            </span>
                          </motion.button>
                        ) : (
                          <button
                            type="button"
                            data-cell={cellKey}
                            data-row={slotIndex}
                            data-col={dayIndex}
                            onClick={() => addBlock(day.id, slot.id)}
                            aria-label={`Add a study block on ${day.label} at ${slot.label}`}
                            className="group flex h-11 w-full items-center justify-center rounded-md border border-dashed text-muted-foreground/40 transition-colors hover:border-primary/40 hover:bg-primary/[0.04] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Plus className="size-3" aria-hidden="true" />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/30">
                <th scope="row" className="px-1 py-1 text-left text-[8px] font-medium text-muted-foreground">
                  Coverage
                </th>
                {dayStats.map((entry) => {
                  const share = slots.length === 0 ? 0 : Math.round((entry.count / slots.length) * 100);
                  return (
                    <td key={entry.day.id} className="px-1 py-1">
                      <span className="flex items-center gap-1">
                        <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <motion.span
                            className="block h-full rounded-full bg-primary"
                            initial={reduce ? false : { width: 0 }}
                            animate={{ width: `${share}%` }}
                            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                          />
                        </span>
                        <span className="text-[8px] tabular-nums text-muted-foreground">
                          {entry.done}/{entry.count}
                        </span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>

        <aside className="flex flex-col gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-1.5 rounded-xl border bg-background p-2.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Block detail</p>
                  <button
                    type="button"
                    onClick={remove}
                    aria-label="Delete study block"
                    className="rounded p-0.5 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                  >
                    <Trash2 className="size-3" aria-hidden="true" />
                  </button>
                </div>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Subject
                  <select
                    value={selected.subjectId}
                    onChange={(event) => update({ subjectId: event.target.value })}
                    className="rounded border bg-card px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Topic
                  <input
                    value={selected.topic}
                    onChange={(event) => update({ topic: event.target.value })}
                    placeholder="What will you study?"
                    className="rounded border bg-card px-1.5 py-0.5 text-[9px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[9px] font-medium">
                  <input
                    type="checkbox"
                    checked={selected.done}
                    onChange={(event) => update({ done: event.target.checked })}
                    className="size-3 accent-[var(--primary)]"
                  />
                  Mark as done
                </label>
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-dashed px-2 py-4 text-center text-[9px] text-muted-foreground"
              >
                Select a block or tap an empty cell to plan a session.
              </motion.p>
            )}
          </AnimatePresence>

          <div className="rounded-xl border bg-muted/20 p-2.5">
            <h3 className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              <BookOpen className="size-3" aria-hidden="true" />
              Subject progress
            </h3>
            <ul className="mt-1 flex flex-col gap-1">
              {subjects.map((subject) => {
                const subjectBlocks = blocks.filter((block) => block.subjectId === subject.id);
                const subjectDone = subjectBlocks.filter((block) => block.done).length;
                const percent = subjectBlocks.length === 0 ? 0 : Math.round((subjectDone / subjectBlocks.length) * 100);
                return (
                  <li key={subject.id} className="flex flex-col gap-0.5">
                    <span className="flex justify-between gap-1 text-[8px]">
                      <span className="flex items-center gap-1 truncate">
                        <span className="size-1.5 rounded-full" style={{ background: subject.color }} aria-hidden="true" />
                        {subject.name}
                      </span>
                      <span className="tabular-nums text-muted-foreground">{subjectDone}/{subjectBlocks.length}</span>
                    </span>
                    <span className="h-1 overflow-hidden rounded-full bg-muted">
                      <motion.span
                        className="block h-full rounded-full"
                        style={{ background: subject.color }}
                        initial={reduce ? false : { width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl border bg-muted/20 p-2.5">
            <h3 className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              <GraduationCap className="size-3" aria-hidden="true" />
              Exams
            </h3>
            <ul className="mt-1 flex flex-col gap-0.5">
              {subjects.map((subject) => (
                <li key={subject.id} className="flex items-center justify-between gap-1 text-[8px]">
                  <span className="truncate">{subject.name}</span>
                  <span className="shrink-0 rounded-full bg-background px-1.5 py-0.5 font-medium text-muted-foreground">
                    {subject.examIn}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <AnimatePresence>
            {lastRemoved ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between gap-1 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-2 py-1"
              >
                <span className="truncate text-[8px] text-amber-800 dark:text-amber-200">Block removed</span>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="inline-flex items-center gap-1 rounded border bg-background px-1 py-0.5 text-[8px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Undo2 className="size-2" aria-hidden="true" />
                  Undo
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </aside>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Each slot is 90 minutes. Tap an empty cell to start a session.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset week
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default StudyPlanner;
