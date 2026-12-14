"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Merge,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scissors,
  Trash2,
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

export type SubtitleCue = {
  id: string;
  start: number;
  end: number;
  text: string;
  speaker?: string;
};

export type SubtitleSyncStudioProps = React.ComponentProps<"div"> & {
  cues: SubtitleCue[];
  duration: number;
  title?: string;
  onSave?: (cues: SubtitleCue[]) => void;
};

function formatTime(ms: number) {
  const safe = Math.max(0, ms);
  const minutes = Math.floor(safe / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);
  const tenths = Math.floor((safe % 1000) / 100);
  return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

export function SubtitleSyncStudio({
  cues,
  duration,
  title = "Subtitle sync",
  onSave,
  className,
  ...props
}: SubtitleSyncStudioProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<SubtitleCue[]>(cues);
  const [selectedId, setSelectedId] = React.useState<string | null>(cues[0]?.id ?? null);
  const [offset, setOffset] = React.useState(0);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const tick = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!playing) return;
    tick.current = window.setInterval(() => {
      setCurrentTime((value) => {
        if (value + 100 >= duration) {
          setPlaying(false);
          return duration;
        }
        return value + 100;
      });
    }, 100);
    return () => {
      if (tick.current !== null) window.clearInterval(tick.current);
    };
  }, [playing, duration]);

  const issues = React.useMemo(() => {
    const map = new Map<string, string[]>();
    list.forEach((cue, index) => {
      const reasons: string[] = [];
      const start = cue.start + offset;
      const end = cue.end + offset;
      const span = Math.max(1, end - start) / 1000;
      const characters = cue.text.trim().length;
      if (end - start < 700) reasons.push("Shorter than 0.7s");
      if (start < 0) reasons.push("Starts before zero");
      if (!cue.text.trim()) reasons.push("Empty text");
      if (characters > 0 && characters / span > 24) {
        reasons.push(`Fast read (${Math.round(characters / span)} cps)`);
      }
      const next = list[index + 1];
      if (next && end > next.start + offset) reasons.push("Overlaps the next cue");
      if (reasons.length > 0) map.set(cue.id, reasons);
    });
    return map;
  }, [list, offset]);

  const selected = list.find((cue) => cue.id === selectedId) ?? null;
  const selectedIndex = list.findIndex((cue) => cue.id === selectedId);
  const active = list.find(
    (cue) => currentTime >= cue.start + offset && currentTime < cue.end + offset,
  );
  const issueCount = [...issues.values()].reduce((sum, reasons) => sum + reasons.length, 0);
  const issueIds = list.filter((cue) => issues.has(cue.id)).map((cue) => cue.id);
  const selectedReading =
    selected && selected.end > selected.start
      ? selected.text.trim().length / ((selected.end - selected.start) / 1000)
      : 0;

  const seekCue = (cue: SubtitleCue) => {
    setSelectedId(cue.id);
    setCurrentTime(Math.max(0, cue.start + offset));
  };

  const stepCue = (direction: 1 | -1) => {
    if (list.length === 0) return;
    const base = selectedIndex >= 0 ? selectedIndex : 0;
    const target = (base + direction + list.length) % list.length;
    seekCue(list[target]);
  };

  const jumpToIssue = () => {
    if (issueIds.length === 0) return;
    const currentId = selected?.id;
    const currentIssueIndex = currentId ? issueIds.indexOf(currentId) : -1;
    const nextId = issueIds[(currentIssueIndex + 1) % issueIds.length];
    const cue = list.find((entry) => entry.id === nextId);
    if (cue) {
      seekCue(cue);
      setAnnouncement(`Jumped to the next cue with a warning.`);
    }
  };

  const update = (id: string, patch: Partial<SubtitleCue>) => {
    setList((current) => current.map((cue) => (cue.id === id ? { ...cue, ...patch } : cue)));
  };

  const applyOffset = () => {
    if (offset === 0) return;
    setList((current) =>
      current.map((cue) => ({
        ...cue,
        start: Math.max(0, cue.start + offset),
        end: Math.max(120, cue.end + offset),
      })),
    );
    setOffset(0);
    setAnnouncement(`Offset applied to every cue.`);
  };

  const addCue = () => {
    const anchor = selected ?? list[list.length - 1];
    const start = anchor ? Math.max(anchor.end, 0) : 0;
    const cue: SubtitleCue = {
      id: `cue-${Date.now()}`,
      start,
      end: Math.min(duration, start + 2200),
      text: "New subtitle",
      speaker: anchor?.speaker,
    };
    setList((current) => {
      const index = anchor ? current.findIndex((entry) => entry.id === anchor.id) : current.length;
      const next = [...current];
      next.splice(index + 1, 0, cue);
      return next;
    });
    setSelectedId(cue.id);
    setAnnouncement("Cue added.");
  };

  const mergeNext = () => {
    if (!selected || selectedIndex < 0) return;
    const next = list[selectedIndex + 1];
    if (!next) return;
    setList((current) =>
      current
        .map((cue) =>
          cue.id === selected.id
            ? { ...cue, end: next.end, text: `${cue.text} ${next.text}`.trim() }
            : cue,
        )
        .filter((cue) => cue.id !== next.id),
    );
    setAnnouncement("Cue merged with the next one.");
  };

  const splitCue = () => {
    if (!selected) return;
    const midpoint = Math.round((selected.start + selected.end) / 2);
    if (midpoint - selected.start < 300 || selected.end - midpoint < 300) {
      setAnnouncement("Cue is too short to split.");
      return;
    }
    const words = selected.text.split(/\s+/);
    const half = Math.ceil(words.length / 2);
    const firstText = words.slice(0, half).join(" ");
    const secondText = words.slice(half).join(" ") || "…";
    const newCue: SubtitleCue = {
      id: `cue-${Date.now()}`,
      start: midpoint,
      end: selected.end,
      text: secondText,
      speaker: selected.speaker,
    };
    setList((current) => {
      const index = current.findIndex((cue) => cue.id === selected.id);
      const next = [...current];
      next[index] = { ...selected, end: midpoint, text: firstText };
      next.splice(index + 1, 0, newCue);
      return next;
    });
    setAnnouncement("Cue split in two.");
  };

  const removeCue = () => {
    if (!selected) return;
    const index = selectedIndex;
    setList((current) => current.filter((cue) => cue.id !== selected.id));
    setSelectedId(list[index + 1]?.id ?? list[index - 1]?.id ?? null);
    setAnnouncement("Cue removed.");
  };

  const save = () => {
    setAnnouncement(`Saved ${list.length} cues with ${issueCount} warnings.`);
    onSave?.(list);
  };

  const reset = () => {
    setList(cues);
    setSelectedId(cues[0]?.id ?? null);
    setOffset(0);
    setCurrentTime(0);
    setPlaying(false);
    setAnnouncement("Cue sheet reset.");
  };

  return (
    <div
      data-slot="subtitle-sync-studio"
      data-cues={list.length}
      data-offset={offset}
      data-issues={issueCount}
      data-playing={playing}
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
            <Captions className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {list.length} cues · {formatTime(duration)} runtime · preview the timing as you edit.
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
            issueCount === 0
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "bg-amber-500/10 text-amber-700 dark:text-amber-300",
          )}
        >
          {issueCount === 0 ? <Check className="size-3" aria-hidden="true" /> : <AlertTriangle className="size-3" aria-hidden="true" />}
          {issueCount === 0 ? "Timing clean" : `${issueCount} warning${issueCount > 1 ? "s" : ""}`}
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="relative flex aspect-video flex-col justify-end overflow-hidden rounded-xl border bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 p-3 text-white">
            <span className="absolute left-3 top-3 rounded bg-black/30 px-1.5 py-0.5 text-[9px] font-medium backdrop-blur">
              Preview · {formatTime(currentTime)}
            </span>
            <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_30%,white,transparent_45%)]" aria-hidden="true" />
            <div className="relative flex min-h-14 items-end justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={active?.id ?? "empty"}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-1 max-w-full rounded bg-black/60 px-2 py-1 text-center text-[11px] leading-4 backdrop-blur"
                >
                  {active ? active.text : "No subtitle at this point"}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div
            className="relative h-7 w-full overflow-hidden rounded-lg border bg-muted/40"
            role="group"
            aria-label="Cue timeline"
          >
            {list.map((cue) => {
              const start = Math.max(0, cue.start + offset);
              const end = Math.min(duration, cue.end + offset);
              if (end <= 0 || start >= duration) return null;
              const left = (start / Math.max(1, duration)) * 100;
              const width = Math.max(0.6, ((end - start) / Math.max(1, duration)) * 100);
              const isSelected = selectedId === cue.id;
              const cueIssue = issues.has(cue.id);
              return (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => seekCue(cue)}
                  aria-label={`Jump to cue at ${formatTime(cue.start + offset)}`}
                  className={cn(
                    "absolute inset-y-1 overflow-hidden rounded-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    active?.id === cue.id
                      ? "bg-primary"
                      : cueIssue
                        ? "bg-amber-500/60"
                        : "bg-sky-500/45 hover:bg-sky-500/70",
                    isSelected && "ring-2 ring-primary ring-offset-1 ring-offset-background",
                  )}
                  style={{ left: `${left}%`, width: `calc(${width}% - 1px)` }}
                />
              );
            })}
            <motion.span
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-foreground"
              animate={{ left: `${(currentTime / Math.max(1, duration)) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.1 }}
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepCue(-1)}
              aria-label="Previous cue"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              aria-label={playing ? "Pause preview" : "Play preview"}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => stepCue(1)}
              aria-label="Next cue"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
            <input
              type="range"
              min={0}
              max={duration}
              step={100}
              value={currentTime}
              onChange={(event) => setCurrentTime(Number(event.target.value))}
              aria-label="Preview position"
              className="h-1 flex-1 cursor-pointer accent-[var(--primary)]"
            />
            <span className="w-10 text-right text-[9px] tabular-nums text-muted-foreground">
              {formatTime(currentTime)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 px-2.5 py-1.5">
            <span className="text-[10px] font-medium text-muted-foreground">Global offset</span>
            <button
              type="button"
              onClick={() => setOffset((value) => Math.max(-3000, value - 100))}
              aria-label="Shift subtitles earlier by 100 milliseconds"
              className="rounded border bg-background px-1.5 py-0.5 text-[9px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              −100
            </button>
            <input
              type="range"
              min={-2000}
              max={2000}
              step={100}
              value={offset}
              onChange={(event) => setOffset(Number(event.target.value))}
              aria-label="Global subtitle offset"
              className="h-1 w-28 cursor-pointer accent-[var(--primary)]"
            />
            <button
              type="button"
              onClick={() => setOffset((value) => Math.min(3000, value + 100))}
              aria-label="Shift subtitles later by 100 milliseconds"
              className="rounded border bg-background px-1.5 py-0.5 text-[9px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              +100
            </button>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[9px] font-semibold tabular-nums",
                offset === 0 ? "bg-muted text-muted-foreground" : "bg-sky-500/10 text-sky-700 dark:text-sky-300",
              )}
            >
              {offset > 0 ? "+" : ""}
              {offset} ms
            </span>
            <button
              type="button"
              onClick={applyOffset}
              disabled={offset === 0}
              className="ml-auto rounded border bg-background px-1.5 py-0.5 text-[9px] font-medium disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Apply to cues
            </button>
          </div>

          {selected ? (
            <div className="flex flex-col gap-1.5 rounded-xl border bg-background p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Selected cue
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full px-1 py-px text-[8px] font-semibold normal-case tracking-normal",
                      selectedReading > 24
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Gauge className="size-2" aria-hidden="true" />
                    {selectedReading.toFixed(0)} cps
                  </span>
                </p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={splitCue}
                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Scissors className="size-2.5" aria-hidden="true" />
                    Split
                  </button>
                  <button
                    type="button"
                    onClick={mergeNext}
                    disabled={selectedIndex < 0 || selectedIndex >= list.length - 1}
                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Merge className="size-2.5" aria-hidden="true" />
                    Merge
                  </button>
                  <button
                    type="button"
                    onClick={removeCue}
                    aria-label="Delete selected cue"
                    className="inline-flex items-center rounded border px-1.5 py-0.5 text-[9px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                  >
                    <Trash2 className="size-2.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="grid min-w-0 grid-cols-[1fr_1fr_1fr] gap-1.5">
                <label className="flex min-w-0 flex-col gap-0.5 text-[9px] font-medium text-muted-foreground">
                  Start (s)
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    value={(selected.start / 1000).toFixed(1)}
                    onChange={(event) =>
                      update(selected.id, { start: Math.max(0, Number(event.target.value) * 1000) })
                    }
                    className="w-full min-w-0 rounded border bg-card px-1.5 py-0.5 text-right text-[10px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-0.5 text-[9px] font-medium text-muted-foreground">
                  End (s)
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    value={(selected.end / 1000).toFixed(1)}
                    onChange={(event) =>
                      update(selected.id, { end: Math.max(0.2, Number(event.target.value) * 1000) })
                    }
                    className="w-full min-w-0 rounded border bg-card px-1.5 py-0.5 text-right text-[10px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-0.5 text-[9px] font-medium text-muted-foreground">
                  Speaker
                  <input
                    value={selected.speaker ?? ""}
                    onChange={(event) => update(selected.id, { speaker: event.target.value })}
                    className="w-full min-w-0 rounded border bg-card px-1.5 py-0.5 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-0.5 text-[9px] font-medium text-muted-foreground">
                Text
                <textarea
                  value={selected.text}
                  onChange={(event) => update(selected.id, { text: event.target.value })}
                  rows={2}
                  className="resize-none rounded border bg-card px-1.5 py-1 text-[10px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Cue sheet</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={jumpToIssue}
                disabled={issueIds.length === 0}
                className="inline-flex items-center gap-1 rounded-md border bg-background px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <AlertTriangle className="size-2.5" aria-hidden="true" />
                Next issue
              </button>
              <button
                type="button"
                onClick={addCue}
                className="inline-flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="size-2.5" aria-hidden="true" />
                Add cue
              </button>
            </div>
          </div>
          <div className="flex max-h-[26rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            {list.map((cue, index) => {
              const cueIssues = issues.get(cue.id) ?? [];
              const isActive =
                currentTime >= cue.start + offset && currentTime < cue.end + offset;
              const isSelected = selectedId === cue.id;
              return (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => seekCue(cue)}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                    event.preventDefault();
                    stepCue(event.key === "ArrowUp" ? -1 : 1);
                  }}
                  aria-keyshortcuts="ArrowUp ArrowDown"
                  aria-current={isActive ? "true" : undefined}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg border px-2 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary/50 bg-primary/[0.05]"
                      : isActive
                        ? "border-sky-500/30 bg-sky-500/[0.05]"
                        : "border-transparent hover:bg-muted/50",
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[9px] tabular-nums text-muted-foreground">
                    <span className="w-4 text-right">{String(index + 1).padStart(2, "0")}</span>
                    <span>{formatTime(cue.start + offset)}</span>
                    <span>→</span>
                    <span>{formatTime(cue.end + offset)}</span>
                    {cueIssues.length > 0 ? (
                      <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-1 py-px text-[8px] font-semibold text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="size-2" aria-hidden="true" />
                        {cueIssues.length}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex items-center gap-1">
                    {cue.speaker ? (
                      <span className="shrink-0 rounded bg-muted px-1 text-[8px] font-medium uppercase text-muted-foreground">
                        {cue.speaker}
                      </span>
                    ) : null}
                    <span className={cn("truncate text-[10px]", !cue.text.trim() && "italic text-muted-foreground")}>
                      {cue.text.trim() || "Empty cue"}
                    </span>
                  </span>
                  {cueIssues.length > 0 ? (
                    <span className="text-[8px] text-amber-700 dark:text-amber-300">
                      {cueIssues.join(" · ")}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/30 px-2 py-1 text-[9px] text-muted-foreground">
            <span>{list.length} cues</span>
            <span>
              Ends at {formatTime(list.length ? Math.max(...list.map((cue) => cue.end + offset)) : 0)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
        <p className="hidden text-[9px] text-muted-foreground sm:block">
          Arrow keys move between cues; the timeline mirrors the global offset.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset cues
        </button>
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Check className="size-3" aria-hidden="true" />
          Save cue sheet
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default SubtitleSyncStudio;
