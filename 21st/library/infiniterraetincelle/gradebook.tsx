"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  GraduationCap,
  RotateCcw,
  Save,
  Search,
  TrendingUp,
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

export type GradeStudent = { id: string; name: string; group: string };
export type GradeAssignment = { id: string; name: string; points: number; weight: number };
export type GradeScores = Record<string, Record<string, number | null>>;

export type GradebookProps = React.ComponentProps<"div"> & {
  students: GradeStudent[];
  assignments: GradeAssignment[];
  initialScores: GradeScores;
  title?: string;
  classLabel?: string;
  target?: number;
  onSave?: (scores: GradeScores) => void;
};

function letterFor(percent: number) {
  if (percent >= 90) return "A";
  if (percent >= 80) return "B";
  if (percent >= 70) return "C";
  if (percent >= 60) return "D";
  return "F";
}

function toneFor(percent: number) {
  if (percent >= 80) return "text-emerald-600 dark:text-emerald-300";
  if (percent >= 70) return "text-sky-600 dark:text-sky-300";
  if (percent >= 60) return "text-amber-600 dark:text-amber-300";
  return "text-rose-600 dark:text-rose-300";
}

export function Gradebook({
  students,
  assignments,
  initialScores,
  title = "Gradebook",
  classLabel = "Period 2",
  target = 70,
  onSave,
  className,
  ...props
}: GradebookProps) {
  const reduce = useHydratedReducedMotion();
  const [scores, setScores] = React.useState<GradeScores>(initialScores);
  const [sortMode, setSortMode] = React.useState<"name" | "grade">("name");
  const [filter, setFilter] = React.useState<"all" | "below">("all");
  const [query, setQuery] = React.useState("");
  const [dropLowest, setDropLowest] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(students[0]?.id ?? null);
  const [saved, setSaved] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const gradeFor = (studentId: string) => {
    const entries = assignments.map((assignment) => ({
      assignment,
      value: scores[studentId]?.[assignment.id] ?? null,
    }));
    let considered = entries.filter((entry) => entry.value !== null);
    if (dropLowest && considered.length > 1) {
      const lowest = [...considered].sort(
        (a, b) =>
          (a.value ?? 0) / a.assignment.points - (b.value ?? 0) / b.assignment.points,
      )[0];
      considered = considered.filter((entry) => entry !== lowest);
    }
    const weight = considered.reduce((sum, entry) => sum + entry.assignment.weight, 0);
    if (weight === 0) return 0;
    const earned = considered.reduce(
      (sum, entry) => sum + ((entry.value ?? 0) / entry.assignment.points) * entry.assignment.weight,
      0,
    );
    return Math.round((earned / weight) * 1000) / 10;
  };

  const grades = React.useMemo(
    () => Object.fromEntries(students.map((student) => [student.id, gradeFor(student.id)])),
    [students, scores, dropLowest],
  );
  const classAverage =
    students.length === 0
      ? 0
      : Math.round((students.reduce((sum, student) => sum + grades[student.id], 0) / students.length) * 10) / 10;
  const belowTarget = students.filter((student) => grades[student.id] < target).length;
  const onTrack = students.length - belowTarget;
  const scoredCells = students.reduce(
    (sum, student) =>
      sum + assignments.filter((assignment) => typeof scores[student.id]?.[assignment.id] === "number").length,
    0,
  );
  const totalCells = students.length * assignments.length;
  const completion = totalCells === 0 ? 100 : Math.round((scoredCells / totalCells) * 100);
  const letterOrder = ["A", "B", "C", "D", "F"] as const;
  const distribution = letterOrder.map((letter) => ({
    letter,
    count: students.filter((student) => letterFor(grades[student.id]) === letter).length,
  }));
  const selected = students.find((student) => student.id === selectedId) ?? null;
  const selectedDelta = selected
    ? Math.round((grades[selected.id] - classAverage) * 10) / 10
    : 0;

  const visible = students
    .filter((student) => student.name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((student) => filter === "all" || grades[student.id] < target)
    .sort((a, b) =>
      sortMode === "name" ? a.name.localeCompare(b.name) : grades[b.id] - grades[a.id],
    );

  const setScore = (studentId: string, assignmentId: string, raw: string) => {
    const assignment = assignments.find((entry) => entry.id === assignmentId);
    const value = raw === "" ? null : Math.max(0, Math.min(assignment?.points ?? 100, Number(raw)));
    setScores((current) => ({
      ...current,
      [studentId]: { ...current[studentId], [assignmentId]: value },
    }));
    setSaved(false);
  };

  const columnAverage = (assignment: GradeAssignment) => {
    const values = students
      .map((student) => scores[student.id]?.[assignment.id])
      .filter((value): value is number => typeof value === "number");
    if (values.length === 0) return 0;
    return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length / assignment.points) * 1000) / 10;
  };

  const save = () => {
    setSaved(true);
    setAnnouncement(`Grades saved for ${students.length} students in ${classLabel}.`);
    onSave?.(scores);
  };

  const reset = () => {
    setScores(initialScores);
    setSortMode("name");
    setFilter("all");
    setQuery("");
    setDropLowest(false);
    setSelectedId(students[0]?.id ?? null);
    setSaved(false);
    setAnnouncement("Gradebook reset.");
  };

  return (
    <div
      data-slot="gradebook"
      data-average={classAverage}
      data-below={belowTarget}
      data-ontrack={onTrack}
      data-completion={completion}
      data-drop={dropLowest}
      data-selected={selectedId ?? ""}
      data-sorted={sortMode}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <GraduationCap className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {classLabel} · {students.length} students · class average {classAverage}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-300">
            {belowTarget} below target
          </span>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Save className="size-3.5" aria-hidden="true" />
            {saved ? "Saved" : "Save grades"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-36 flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search students"
            aria-label="Search students"
            className="w-full rounded-lg border bg-background py-1 pl-7 pr-2 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div role="radiogroup" aria-label="Student filter" className="flex rounded-lg border bg-muted/30 p-0.5 text-[10px] font-medium">
          {(
            [
              ["all", "All"],
              ["below", "Below target"],
            ] as const
          ).map(([id, label]) => (
            <label
              key={id}
              className={cn(
                "cursor-pointer rounded-md px-2 py-1 transition-colors",
                filter === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              <input
                type="radio"
                name="grade-filter"
                className="sr-only"
                checked={filter === id}
                onChange={() => setFilter(id)}
              />
              {label}
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSortMode((value) => (value === "name" ? "grade" : "name"))}
          className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <TrendingUp className="size-3" aria-hidden="true" />
          Sort: {sortMode === "name" ? "name" : "grade"}
        </button>
        <label className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
          <input
            type="checkbox"
            checked={dropLowest}
            onChange={(event) => setDropLowest(event.target.checked)}
            className="size-3 accent-[var(--primary)]"
          />
          Drop lowest
        </label>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: "average", label: "Class average", value: `${classAverage}%`, share: classAverage, bar: "bg-sky-500", tone: "text-sky-700 dark:text-sky-300", frame: "border-sky-500/25 bg-sky-500/[0.04]" },
            { id: "ontrack", label: "On track", value: `${onTrack}/${students.length}`, share: students.length === 0 ? 0 : Math.round((onTrack / students.length) * 100), bar: "bg-emerald-500", tone: "text-emerald-700 dark:text-emerald-300", frame: "border-emerald-500/25 bg-emerald-500/[0.04]" },
            { id: "scored", label: "Scores entered", value: `${completion}%`, share: completion, bar: "bg-violet-500", tone: "text-violet-700 dark:text-violet-300", frame: "border-violet-500/25 bg-violet-500/[0.04]" },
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

      <div className="grid gap-3 lg:grid-cols-[1fr_14rem]">
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[36rem] border-collapse text-[10px]">
            <caption className="sr-only">Grades for {classLabel}</caption>
            <thead>
              <tr className="bg-muted/40">
                <th scope="col" className="min-w-32 px-2 py-1.5 text-left font-semibold text-muted-foreground">Student</th>
                {assignments.map((assignment) => (
                  <th key={assignment.id} scope="col" className="min-w-16 px-1 py-1.5 text-center font-semibold">
                    <span className="flex flex-col">
                      <span className="truncate text-[9px]">{assignment.name}</span>
                      <span className="text-[8px] font-normal text-muted-foreground">
                        /{assignment.points} · {assignment.weight}%
                      </span>
                    </span>
                  </th>
                ))}
                <th scope="col" className="min-w-16 px-2 py-1.5 text-right font-semibold text-muted-foreground">Grade</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((student) => {
                const grade = grades[student.id];
                const isSelected = selectedId === student.id;
                return (
                  <tr
                    key={student.id}
                    className={cn(
                      "border-t transition-colors",
                      isSelected && "bg-primary/[0.04]",
                    )}
                  >
                    <th scope="row" className="px-2 py-1 text-left font-normal">
                      <button
                        type="button"
                        onClick={() => setSelectedId(student.id)}
                        aria-pressed={isSelected}
                        className="flex items-center gap-1.5 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="grid size-5 place-items-center rounded-full bg-muted text-[8px] font-semibold">
                          {student.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                        </span>
                        <span className="flex flex-col">
                          <span className="text-[10px] font-medium">{student.name}</span>
                          <span className="text-[8px] text-muted-foreground">{student.group}</span>
                        </span>
                      </button>
                    </th>
                    {assignments.map((assignment) => {
                      const value = scores[student.id]?.[assignment.id] ?? null;
                      return (
                        <td key={assignment.id} className="px-1 py-1 text-center">
                          <input
                            type="number"
                            min={0}
                            max={assignment.points}
                            value={value ?? ""}
                            placeholder="—"
                            aria-label={`${assignment.name} for ${student.name}`}
                            onChange={(event) => setScore(student.id, assignment.id, event.target.value)}
                            className={cn(
                              "w-12 rounded border bg-background px-1 py-0.5 text-center text-[10px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              value === null && "text-muted-foreground",
                            )}
                          />
                        </td>
                      );
                    })}
                    <td className="px-2 py-1 text-right">
                      <span className="flex items-center justify-end gap-1">
                        <span className={cn("text-[11px] font-semibold tabular-nums", toneFor(grade))}>{grade}%</span>
                        <span className={cn("rounded px-1 text-[8px] font-bold", grade >= target ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/10 text-rose-700 dark:text-rose-300")}>
                          {letterFor(grade)}
                        </span>
                      </span>
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={assignments.length + 2} className="px-3 py-8 text-center text-muted-foreground">
                    No student matches this view.
                  </td>
                </tr>
              ) : null}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/20">
                <th scope="row" className="px-2 py-1 text-left text-[9px] font-medium text-muted-foreground">Column average</th>
                {assignments.map((assignment) => (
                  <td key={assignment.id} className="px-1 py-1 text-center text-[9px] tabular-nums text-muted-foreground">
                    {columnAverage(assignment)}%
                  </td>
                ))}
                <td className="px-2 py-1 text-right text-[9px] font-semibold tabular-nums">{classAverage}%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <aside className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-2.5">
          {selected ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="size-3.5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[11px] font-semibold">{selected.name}</span>
                  <span className="text-[9px] text-muted-foreground">{selected.group}</span>
                </span>
              </div>
              <div className="rounded-lg border bg-background px-2 py-1.5 text-center">
                <p className="text-[8px] uppercase tracking-wide text-muted-foreground">Weighted grade</p>
                <p className={cn("text-xl font-semibold tabular-nums", toneFor(grades[selected.id]))}>
                  {grades[selected.id]}%
                </p>
                <div className="mx-auto mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.span
                    className={cn("block h-full rounded-full", grades[selected.id] >= target ? "bg-emerald-500" : "bg-rose-500")}
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${Math.min(100, grades[selected.id])}%` }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between gap-1 text-[8px] text-muted-foreground">
                  <span>Letter {letterFor(grades[selected.id])}</span>
                  <span className={cn("font-semibold tabular-nums", selectedDelta >= 0 ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300")}>
                    {selectedDelta >= 0 ? "+" : ""}{selectedDelta} vs class
                  </span>
                </div>
              </div>
              <ul className="flex flex-col gap-1">
                {assignments.map((assignment) => {
                  const value = scores[selected.id]?.[assignment.id] ?? null;
                  const percent = value === null ? null : Math.round((value / assignment.points) * 100);
                  return (
                    <li key={assignment.id} className="flex flex-col gap-0.5 rounded border bg-background px-1.5 py-1">
                      <span className="flex items-center justify-between gap-1 text-[9px]">
                        <span className="truncate">{assignment.name}</span>
                        <span className="tabular-nums text-muted-foreground">
                          {value === null ? "Missing" : `${value}/${assignment.points}`}
                        </span>
                      </span>
                      <span className="h-1 overflow-hidden rounded-full bg-muted">
                        <span
                          className={cn("block h-full", percent !== null && percent >= target ? "bg-emerald-500" : "bg-amber-500")}
                          style={{ width: `${percent ?? 0}%` }}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
              {assignments.some((assignment) => (scores[selected.id]?.[assignment.id] ?? null) === null) ? (
                <p className="flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-1 text-[8px] text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="size-2.5" aria-hidden="true" />
                  Missing scores are excluded from the weighted grade.
                </p>
              ) : (
                <p className="flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-1 text-[8px] text-emerald-700 dark:text-emerald-300">
                  <Check className="size-2.5" aria-hidden="true" />
                  Every assignment has a score.
                </p>
              )}
            </>
          ) : null}
        </aside>
      </div>

      <div className="rounded-xl border bg-muted/20 px-2.5 py-1.5">
        <div className="flex items-center justify-between gap-2 text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">
          <span>Letter distribution</span>
          <span className="tabular-nums normal-case">{students.length} students</span>
        </div>
        <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          {distribution.map((entry) => (
            <motion.span
              key={entry.letter}
              className={cn(
                "block h-full",
                entry.letter === "A"
                  ? "bg-emerald-500"
                  : entry.letter === "B"
                    ? "bg-sky-500"
                    : entry.letter === "C"
                      ? "bg-violet-500"
                      : entry.letter === "D"
                        ? "bg-amber-500"
                        : "bg-rose-500",
              )}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: students.length === 0 ? "0%" : `${(entry.count / students.length) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            />
          ))}
        </div>
        <div className="mt-1 flex flex-wrap gap-2">
          {distribution.map((entry) => (
            <span key={entry.letter} className="inline-flex items-center gap-1 text-[8px] text-muted-foreground">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  entry.letter === "A"
                    ? "bg-emerald-500"
                    : entry.letter === "B"
                      ? "bg-sky-500"
                      : entry.letter === "C"
                        ? "bg-violet-500"
                        : entry.letter === "D"
                          ? "bg-amber-500"
                          : "bg-rose-500",
                )}
                aria-hidden="true"
              />
              {entry.letter}
              <span className="font-semibold tabular-nums text-foreground">{entry.count}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          {dropLowest ? "The lowest weighted assignment is excluded." : "All assignments count toward the grade."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset grades
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default Gradebook;
