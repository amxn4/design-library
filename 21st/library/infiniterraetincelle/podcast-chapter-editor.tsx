"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Copy,
  Headphones,
  Pause,
  Play,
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
const COLORS = ["#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e", "#14b8a6"];

export type PodcastChapter = {
  id: string;
  start: number;
  end: number;
  title: string;
  notes: string;
};

export type PodcastChapterEditorProps = React.ComponentProps<"div"> & {
  episodeTitle: string;
  duration: number;
  chapters: PodcastChapter[];
  onSave?: (chapters: PodcastChapter[]) => void;
};

function formatClock(seconds: number) {
  const safe = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function PodcastChapterEditor({
  episodeTitle,
  duration,
  chapters,
  onSave,
  className,
  ...props
}: PodcastChapterEditorProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<PodcastChapter[]>(chapters);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(chapters[0]?.id ?? null);
  const [draft, setDraft] = React.useState<PodcastChapter | null>(
    chapters[0] ? { ...chapters[0] } : null,
  );
  const [lastRemoved, setLastRemoved] = React.useState<PodcastChapter | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const tick = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!playing) return;
    tick.current = window.setInterval(() => {
      setCurrentTime((value) => {
        if (value + 500 >= duration) {
          setPlaying(false);
          return duration;
        }
        return value + 500;
      });
    }, 500);
    return () => {
      if (tick.current !== null) window.clearInterval(tick.current);
    };
  }, [playing, duration]);

  const active = list.find(
    (chapter) => currentTime >= chapter.start && currentTime < chapter.end,
  );
  const selected = list.find((chapter) => chapter.id === selectedId) ?? null;
  const draftOverlap = draft
    ? list.some(
        (chapter) =>
          chapter.id !== draft.id &&
          draft.start < chapter.end &&
          draft.end > chapter.start,
      )
    : false;
  const draftInvalid = Boolean(
    draft && (draft.start < 0 || draft.end > duration || draft.start >= draft.end || draftOverlap),
  );
  const totalCovered = list.reduce((sum, chapter) => sum + (chapter.end - chapter.start), 0);
  const average = list.length === 0 ? 0 : totalCovered / list.length;

  const sortedChapters = [...list].sort((a, b) => a.start - b.start);
  let coveredUnion = 0;
  let cursor = 0;
  sortedChapters.forEach((chapter) => {
    const start = Math.max(chapter.start, cursor);
    if (chapter.end > start) {
      coveredUnion += chapter.end - start;
      cursor = chapter.end;
    }
  });
  const coverage = duration > 0 ? Math.min(100, (coveredUnion / duration) * 100) : 0;
  const gaps = sortedChapters.reduce<{ start: number; end: number }[]>((acc, chapter, index) => {
    const previous = sortedChapters[index - 1];
    const gapStart = index === 0 ? 0 : previous.end;
    if (chapter.start > gapStart) acc.push({ start: gapStart, end: chapter.start });
    return acc;
  }, []);
  const overlaps = sortedChapters.filter(
    (chapter, index) => index > 0 && chapter.start < sortedChapters[index - 1].end,
  );
  const longest = list.reduce<PodcastChapter | null>(
    (best, chapter) =>
      !best || chapter.end - chapter.start > best.end - best.start ? chapter : best,
    null,
  );

  const select = (chapter: PodcastChapter) => {
    setSelectedId(chapter.id);
    setDraft({ ...chapter });
  };

  const selectedIndex = list.findIndex((chapter) => chapter.id === selectedId);
  const stepChapter = (direction: 1 | -1) => {
    if (list.length === 0) return;
    const base = selectedIndex >= 0 ? selectedIndex : 0;
    const target = (base + direction + list.length) % list.length;
    select(list[target]);
  };

  const sortByStart = () => {
    setList((current) => [...current].sort((a, b) => a.start - b.start));
    setAnnouncement("Chapters sorted by start time.");
  };

  const addChapter = () => {
    const start = Math.min(duration - 1000, Math.round(currentTime));
    const chapter: PodcastChapter = {
      id: `chapter-${Date.now()}`,
      start,
      end: Math.min(duration, start + 60000),
      title: "New chapter",
      notes: "",
    };
    setList((current) => [...current, chapter]);
    setSelectedId(chapter.id);
    setDraft({ ...chapter });
    setAnnouncement("Chapter added at the playhead.");
  };

  const saveDraft = () => {
    if (!draft || draftInvalid) return;
    setList((current) =>
      current.map((chapter) => (chapter.id === draft.id ? draft : chapter)),
    );
    setAnnouncement("Chapter saved.");
  };

  const removeChapter = (chapter: PodcastChapter) => {
    setList((current) => current.filter((entry) => entry.id !== chapter.id));
    setLastRemoved(chapter);
    if (selectedId === chapter.id) {
      const remaining = list.filter((entry) => entry.id !== chapter.id);
      setSelectedId(remaining[0]?.id ?? null);
      setDraft(remaining[0] ? { ...remaining[0] } : null);
    }
    setAnnouncement("Chapter removed.");
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    setList((current) => [...current, lastRemoved]);
    setSelectedId(lastRemoved.id);
    setDraft({ ...lastRemoved });
    setAnnouncement("Chapter restored.");
    setLastRemoved(null);
  };

  const swapWith = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    setList((current) => {
      const next = [...current];
      const first = next[index];
      const second = next[target];
      next[index] = { ...first, start: second.start, end: second.end };
      next[target] = { ...second, start: first.start, end: first.end };
      return next;
    });
    setAnnouncement("Chapters swapped on the timeline.");
  };

  const copyNotes = async () => {
    const text = [
      `Chapters for ${episodeTitle}`,
      ...list.map((chapter) => `${formatClock(chapter.start)} ${chapter.title}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setAnnouncement("Chapter list copied.");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setAnnouncement("Clipboard access was blocked.");
    }
  };

  const reset = () => {
    setList(chapters);
    setSelectedId(chapters[0]?.id ?? null);
    setDraft(chapters[0] ? { ...chapters[0] } : null);
    setCurrentTime(0);
    setPlaying(false);
    setLastRemoved(null);
    setAnnouncement("Chapter editor reset.");
  };

  return (
    <div
      data-slot="podcast-chapter-editor"
      data-chapters={list.length}
      data-active={active?.id ?? ""}
      data-playing={playing}
      data-coverage={Math.round(coverage)}
      data-gaps={gaps.length}
      data-overlaps={overlaps.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Headphones className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="truncate text-lg font-semibold tracking-[-0.01em]">{episodeTitle}</h2>
            <p className="text-sm text-muted-foreground">
              {list.length} chapters · {formatClock(duration)} episode · {formatClock(totalCovered)}{" "}
              covered
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] font-medium text-muted-foreground">
            avg {formatClock(average)}
          </span>
          <button
            type="button"
            onClick={copyNotes}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
            {copied ? "Copied" : "Copy notes"}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? "Pause episode preview" : "Play episode preview"}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={duration}
          step={1000}
          value={currentTime}
          onChange={(event) => setCurrentTime(Number(event.target.value))}
          aria-label="Episode position"
          className="h-1 flex-1 cursor-pointer accent-[var(--primary)]"
        />
        <span className="w-10 text-right text-[10px] tabular-nums text-muted-foreground">
          {formatClock(currentTime)}
        </span>
        <span className="text-[10px] tabular-nums text-muted-foreground">/ {formatClock(duration)}</span>
      </div>

      <div
        className="relative flex h-8 w-full overflow-hidden rounded-lg border bg-muted/40"
        aria-label="Chapter timeline"
        role="group"
      >
        {list.map((chapter, index) => {
          const left = (chapter.start / duration) * 100;
          const width = ((chapter.end - chapter.start) / duration) * 100;
          const isActive = active?.id === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => {
                setCurrentTime(chapter.start);
                select(chapter);
              }}
              aria-label={`${chapter.title} at ${formatClock(chapter.start)}`}
              className="group absolute inset-y-1 overflow-hidden rounded text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              style={{
                left: `${left}%`,
                width: `calc(${width}% - 2px)`,
                background: COLORS[index % COLORS.length],
                opacity: isActive ? 1 : 0.62,
              }}
            >
              <span className="absolute inset-0 flex items-center px-1 text-[8px] font-semibold text-white/90">
                <span className="truncate">{chapter.title}</span>
              </span>
            </button>
          );
        })}
        {[0.25, 0.5, 0.75].map((fraction) => (
          <span
            key={fraction}
            className="pointer-events-none absolute inset-y-0 w-px bg-background/50"
            style={{ left: `${fraction * 100}%` }}
            aria-hidden="true"
          />
        ))}
        <motion.span
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-foreground"
          animate={{ left: `${(currentTime / duration) * 100}%` }}
          transition={{ duration: reduce ? 0 : 0.1 }}
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[8px] font-medium tabular-nums text-muted-foreground">
          <span
            className="h-1 w-8 overflow-hidden rounded-full bg-border"
            aria-hidden="true"
          >
            <span className="block h-full rounded-full bg-primary" style={{ width: `${coverage}%` }} />
          </span>
          {Math.round(coverage)}% covered
        </span>
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[8px] font-medium tabular-nums",
            gaps.length > 0
              ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
          )}
        >
          {gaps.length === 0 ? "No gaps" : `${gaps.length} gap${gaps.length > 1 ? "s" : ""}`}
        </span>
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[8px] font-medium tabular-nums",
            overlaps.length > 0
              ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
          )}
        >
          {overlaps.length === 0
            ? "No overlaps"
            : `${overlaps.length} overlap${overlaps.length > 1 ? "s" : ""}`}
        </span>
        {longest ? (
          <span className="hidden rounded-full bg-muted px-1.5 py-0.5 text-[8px] text-muted-foreground sm:inline">
            longest {formatClock(longest.end - longest.start)}
          </span>
        ) : null}
        <button
          type="button"
          onClick={sortByStart}
          className="ml-auto rounded border bg-background px-1.5 py-0.5 text-[8px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Sort by start
        </button>
      </div>

      <div className="flex justify-between px-0.5 text-[8px] tabular-nums text-muted-foreground">
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
          <span key={fraction}>{formatClock(duration * fraction)}</span>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_16rem]">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Chapters
            </h3>
            <button
              type="button"
              onClick={addChapter}
              className="inline-flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-2.5" aria-hidden="true" />
              Add at playhead
            </button>
          </div>
          <ul className="flex max-h-[19rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            {list.map((chapter, index) => {
              const isActive = active?.id === chapter.id;
              const isSelected = selectedId === chapter.id;
              return (
                <li key={chapter.id} className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => select(chapter)}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                      event.preventDefault();
                      stepChapter(event.key === "ArrowUp" ? -1 : 1);
                    }}
                    aria-keyshortcuts="ArrowUp ArrowDown"
                    aria-current={isActive ? "true" : undefined}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg border px-2 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary/50 bg-primary/[0.05]"
                        : isActive
                          ? "border-sky-500/30 bg-sky-500/[0.05]"
                          : "border-transparent hover:bg-muted/50",
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-[9px] tabular-nums text-muted-foreground">
                      <span
                        className="size-1.5 rounded-full"
                        style={{ background: COLORS[index % COLORS.length] }}
                        aria-hidden="true"
                      />
                      {String(index + 1).padStart(2, "0")}
                      <Clock className="size-2.5" aria-hidden="true" />
                      {formatClock(chapter.start)} – {formatClock(chapter.end)}
                      <span className="ml-auto">{formatClock(chapter.end - chapter.start)}</span>
                    </span>
                    <span className="truncate text-[11px] font-medium">{chapter.title}</span>
                  </button>
                  <span className="flex flex-col justify-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => swapWith(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${chapter.title} earlier`}
                      className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ArrowUp className="size-2.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => swapWith(index, 1)}
                      disabled={index === list.length - 1}
                      aria-label={`Move ${chapter.title} later`}
                      className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ArrowDown className="size-2.5" aria-hidden="true" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
          <AnimatePresence initial={false}>
            {lastRemoved ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-2 py-1"
              >
                <p className="truncate text-[9px] text-amber-800 dark:text-amber-200">
                  {lastRemoved.title} removed
                </p>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="inline-flex items-center gap-1 rounded border bg-background px-1.5 py-0.5 text-[9px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Undo2 className="size-2.5" aria-hidden="true" />
                  Undo
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <aside className="flex flex-col gap-1.5">
          <AnimatePresence mode="wait" initial={false}>
            {draft ? (
              <motion.div
                key={draft.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-1.5 rounded-xl border bg-muted/20 p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Chapter detail
                  </p>
                  <button
                    type="button"
                    onClick={() => removeChapter(draft)}
                    aria-label="Delete chapter"
                    className="rounded p-0.5 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                  >
                    <Trash2 className="size-3" aria-hidden="true" />
                  </button>
                </div>
                <input
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  aria-label="Chapter title"
                  className="rounded border bg-background px-1.5 py-1 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <div className="grid grid-cols-2 gap-1">
                  <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                    Start (s)
                    <input
                      type="number"
                      min={0}
                      max={duration}
                      value={Math.round(draft.start)}
                      onChange={(event) => setDraft({ ...draft, start: Number(event.target.value) || 0 })}
                      className="rounded border bg-background px-1.5 py-0.5 text-right text-[9px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                    End (s)
                    <input
                      type="number"
                      min={0}
                      max={duration}
                      value={Math.round(draft.end)}
                      onChange={(event) => setDraft({ ...draft, end: Number(event.target.value) || 0 })}
                      className="rounded border bg-background px-1.5 py-0.5 text-right text-[9px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, start: Math.round(currentTime) })}
                    className="flex-1 rounded border bg-background px-1 py-0.5 text-[8px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Start at playhead
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, end: Math.round(currentTime) })}
                    className="flex-1 rounded border bg-background px-1 py-0.5 text-[8px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    End at playhead
                  </button>
                </div>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Show notes
                  <textarea
                    value={draft.notes}
                    onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                    rows={3}
                    placeholder="Links, names and follow-ups for this chapter."
                    className="resize-none rounded border bg-background px-1.5 py-1 text-[9px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                {draftInvalid ? (
                  <p className="flex items-start gap-1 rounded bg-amber-500/10 px-1.5 py-1 text-[8px] leading-3 text-amber-800 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 size-2.5 shrink-0" aria-hidden="true" />
                    {draftOverlap
                      ? "This chapter overlaps another one."
                      : "Start and end must sit inside the episode and stay in order."}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={saveDraft}
                  disabled={draftInvalid || !draft.title.trim()}
                  className="inline-flex items-center justify-center gap-1 rounded bg-primary px-2 py-1 text-[9px] font-semibold text-primary-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Check className="size-2.5" aria-hidden="true" />
                  Save chapter
                </button>
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-dashed px-2 py-6 text-center text-[9px] text-muted-foreground"
              >
                Select a chapter to edit its timing and notes.
              </motion.p>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 self-start rounded-md px-1.5 py-1 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-2.5" aria-hidden="true" />
            Reset chapters
          </button>
        </aside>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          The timeline follows the playhead. Arrow keys move between chapters; edits stay on the right.
        </p>
        <button
          type="button"
          onClick={() => {
            setAnnouncement(`${list.length} chapters saved.`);
            onSave?.(list);
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Check className="size-3" aria-hidden="true" />
          Save chapters
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default PodcastChapterEditor;
