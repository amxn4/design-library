"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Disc3,
  Gauge,
  GripVertical,
  ListMusic,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Undo2,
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

export type PlaylistTrack = {
  id: string;
  title: string;
  artist: string;
  duration: number;
  bpm: number;
  energy: number;
};

export type PlaylistSequencerProps = React.ComponentProps<"div"> & {
  name: string;
  tracks: PlaylistTrack[];
  defaultOrder?: string[];
  defaultCrossfade?: number;
  title?: string;
  onSave?: (payload: { order: string[]; crossfade: number }) => void;
};

type SortMode = "custom" | "energy" | "tempo" | "title";

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function PlaylistSequencer({
  name,
  tracks,
  defaultOrder,
  defaultCrossfade = 3,
  title = "Sequence the playlist",
  onSave,
  className,
  ...props
}: PlaylistSequencerProps) {
  const reduce = useHydratedReducedMotion();
  const initialQueue = React.useMemo(() => {
    if (!defaultOrder) return tracks;
    const map = new Map(tracks.map((track) => [track.id, track]));
    const ordered = defaultOrder
      .map((id) => map.get(id))
      .filter((track): track is PlaylistTrack => Boolean(track));
    const rest = tracks.filter((track) => !defaultOrder.includes(track.id));
    return [...ordered, ...rest];
  }, [defaultOrder, tracks]);

  const [queue, setQueue] = React.useState<PlaylistTrack[]>(initialQueue);
  const [crossfade, setCrossfade] = React.useState(defaultCrossfade);
  const [sortMode, setSortMode] = React.useState<SortMode>("custom");
  const [selectedId, setSelectedId] = React.useState<string | null>(initialQueue[0]?.id ?? null);
  const [lastRemoved, setLastRemoved] = React.useState<{ track: PlaylistTrack; index: number } | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const totalSeconds = queue.reduce((sum, track) => sum + track.duration, 0);
  const mixSeconds = Math.max(0, totalSeconds - crossfade * Math.max(0, queue.length - 1));
  const averageEnergy =
    queue.length === 0 ? 0 : queue.reduce((sum, track) => sum + track.energy, 0) / queue.length;

  const selectedIndex = queue.findIndex((track) => track.id === selectedId);
  const selected = selectedIndex >= 0 ? queue[selectedIndex] : null;
  const next = selectedIndex >= 0 ? queue[selectedIndex + 1] ?? null : null;
  const transition =
    selected && next
      ? {
          bpmDelta: Math.abs(selected.bpm - next.bpm),
          energyDelta: Math.abs(selected.energy - next.energy),
        }
      : null;
  const smooth = transition ? transition.bpmDelta <= 8 && transition.energyDelta <= 1 : false;

  const averageBpm =
    queue.length === 0 ? 0 : queue.reduce((sum, track) => sum + track.bpm, 0) / queue.length;
  const peakEnergy = queue.reduce((peak, track) => Math.max(peak, track.energy), 0);
  const transitions = queue.slice(1).map((track, index) => {
    const previous = queue[index];
    return {
      bpmDelta: Math.abs(track.bpm - previous.bpm),
      energyDelta: Math.abs(track.energy - previous.energy),
    };
  });
  const hardTransitions = transitions.filter(
    (entry) => entry.bpmDelta > 8 || entry.energyDelta > 1,
  ).length;
  const maxBpmDelta = transitions.reduce((peak, entry) => Math.max(peak, entry.bpmDelta), 0);
  const suggestedCrossfade = Math.min(12, Math.max(2, Math.ceil(maxBpmDelta / 8)));

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= queue.length) return;
    setQueue((current) => {
      const nextQueue = [...current];
      const [item] = nextQueue.splice(index, 1);
      nextQueue.splice(target, 0, item);
      return nextQueue;
    });
    setSortMode("custom");
    setSaved(false);
    setAnnouncement(`${queue[index]?.title} moved ${delta < 0 ? "up" : "down"}.`);
  };

  const remove = (track: PlaylistTrack) => {
    const index = queue.findIndex((entry) => entry.id === track.id);
    setQueue((current) => current.filter((entry) => entry.id !== track.id));
    setLastRemoved({ track, index });
    if (selectedId === track.id) setSelectedId(null);
    setSortMode("custom");
    setSaved(false);
    setAnnouncement(`${track.title} removed from the sequence.`);
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    setQueue((current) => {
      const nextQueue = [...current];
      nextQueue.splice(Math.min(lastRemoved.index, nextQueue.length), 0, lastRemoved.track);
      return nextQueue;
    });
    setSelectedId(lastRemoved.track.id);
    setAnnouncement(`${lastRemoved.track.title} restored.`);
    setLastRemoved(null);
  };

  const applySort = (mode: SortMode) => {
    setSortMode(mode);
    setSaved(false);
    setQueue((current) => {
      const sorted = [...current];
      if (mode === "energy") sorted.sort((a, b) => a.energy - b.energy || a.bpm - b.bpm);
      else if (mode === "tempo") sorted.sort((a, b) => a.bpm - b.bpm);
      else if (mode === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
      return sorted;
    });
    if (mode !== "custom") setAnnouncement(`Sequence sorted by ${mode}.`);
  };

  const shuffle = () => {
    setQueue((current) => {
      const nextQueue = [...current];
      for (let index = nextQueue.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(Math.random() * (index + 1));
        [nextQueue[index], nextQueue[swap]] = [nextQueue[swap], nextQueue[index]];
      }
      return nextQueue;
    });
    setSortMode("custom");
    setSaved(false);
    setAnnouncement("Sequence shuffled.");
  };

  const save = () => {
    setSaved(true);
    setAnnouncement(`Sequence saved with ${queue.length} tracks and a ${crossfade}s crossfade.`);
    onSave?.({ order: queue.map((track) => track.id), crossfade });
  };

  const reset = () => {
    setQueue(initialQueue);
    setCrossfade(defaultCrossfade);
    setSortMode("custom");
    setSelectedId(initialQueue[0]?.id ?? null);
    setLastRemoved(null);
    setSaved(false);
    setAnnouncement("Sequence reset.");
  };

  return (
    <div
      data-slot="playlist-sequencer"
      data-count={queue.length}
      data-crossfade={crossfade}
      data-sorted={sortMode}
      data-duration={totalSeconds}
      data-bpm={Math.round(averageBpm)}
      data-hard={hardTransitions}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <ListMusic className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              “{name}” · {queue.length} tracks · {formatDuration(mixSeconds)} after crossfades
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-lg border bg-muted/30 px-2 py-1 text-right">
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Energy</p>
            <p className="text-xs font-semibold tabular-nums">{averageEnergy.toFixed(1)} / 5</p>
          </div>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Check className="size-3.5" aria-hidden="true" />
            {saved ? "Saved" : "Save sequence"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <label className="relative inline-flex items-center gap-1.5 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
          <Wand2 className="size-3" aria-hidden="true" />
          Smart order
          <select
            value={sortMode}
            onChange={(event) => applySort(event.target.value as SortMode)}
            aria-label="Smart order"
            className="appearance-none bg-transparent pr-4 text-[10px] font-semibold text-foreground focus-visible:outline-none"
          >
            <option value="custom">Custom</option>
            <option value="energy">Energy ramp</option>
            <option value="tempo">Tempo</option>
            <option value="title">Title</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-1.5 size-3" aria-hidden="true" />
        </label>
        <button
          type="button"
          onClick={shuffle}
          className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Shuffle className="size-3" aria-hidden="true" />
          Shuffle
        </button>
        <label className="ml-auto flex items-center gap-2 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
          Crossfade
          <input
            type="range"
            min={0}
            max={12}
            step={1}
            value={crossfade}
            onChange={(event) => {
              setCrossfade(Number(event.target.value));
              setSaved(false);
            }}
            aria-label="Crossfade in seconds"
            className="h-1 w-20 cursor-pointer accent-[var(--primary)]"
          />
          <span className="w-7 text-right font-semibold tabular-nums text-foreground">{crossfade}s</span>
        </label>
      </div>

      <div className="flex items-end gap-2 rounded-xl border bg-muted/20 px-2.5 py-1.5">
        <span className="flex shrink-0 items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
          <Activity className="size-3" aria-hidden="true" />
          Energy arc
        </span>
        <div className="flex h-9 flex-1 items-end gap-0.5" aria-hidden="true">
          {queue.map((track) => (
            <motion.span
              key={track.id}
              layout={reduce ? false : true}
              initial={reduce ? false : { height: 0 }}
              animate={{ height: `${(track.energy / 5) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
              className={cn(
                "min-w-0.5 flex-1 rounded-t-sm",
                track.energy >= 4 ? "bg-rose-500/70" : track.energy === 3 ? "bg-amber-500/70" : "bg-sky-500/70",
              )}
              title={`${track.title} · energy ${track.energy}/5`}
            />
          ))}
        </div>
        <span className="shrink-0 text-[9px] tabular-nums text-muted-foreground">
          peak {peakEnergy}/5 · {hardTransitions} rough
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_15rem]">
        <div className="flex flex-col overflow-hidden rounded-xl border">
          <div className="grid grid-cols-[1.4rem_1fr_3rem_3rem_4.5rem] items-center gap-1 border-b bg-muted/40 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span aria-hidden="true">#</span>
            <span>Track</span>
            <span className="text-right">BPM</span>
            <span className="text-right">Time</span>
            <span className="text-right">Move</span>
          </div>
          <ul aria-label="Playlist order" className="flex flex-col">
            <AnimatePresence initial={false}>
              {queue.map((track, index) => {
                const isSelected = selectedId === track.id;
                return (
                  <motion.li
                    key={track.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
                    transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                    className={cn(
                      "grid grid-cols-[1.4rem_1fr_3rem_3rem_4.5rem] items-center gap-1 border-b px-2 py-1 last:border-b-0",
                      isSelected && "bg-primary/[0.05]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(track.id)}
                      aria-label={`Select ${track.title}`}
                      aria-pressed={isSelected}
                      className="grid size-5 place-items-center rounded text-[9px] tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedId(track.id)}
                      onKeyDown={(event) => {
                        if (!event.altKey) return;
                        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                        event.preventDefault();
                        move(index, event.key === "ArrowUp" ? -1 : 1);
                      }}
                      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                      className="flex min-w-0 items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <GripVertical className="size-3 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-[11px] font-medium">{track.title}</span>
                        <span className="flex min-w-0 items-center gap-1.5 truncate text-[9px] text-muted-foreground">
                          <span className="truncate">{track.artist}</span>
                          <span className="flex h-1 w-6 shrink-0 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                            <span
                              className="h-full rounded-full bg-primary/70"
                              style={{ width: `${track.energy * 20}%` }}
                            />
                          </span>
                        </span>
                      </span>
                    </button>
                    <span className="text-right text-[10px] tabular-nums text-muted-foreground">{track.bpm}</span>
                    <span className="text-right text-[10px] tabular-nums">{formatDuration(track.duration)}</span>
                    <span className="flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${track.title} up`}
                        className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ArrowUp className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(index, 1)}
                        disabled={index === queue.length - 1}
                        aria-label={`Move ${track.title} down`}
                        className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ArrowDown className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(track)}
                        aria-label={`Remove ${track.title}`}
                        className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-3" aria-hidden="true" />
                      </button>
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {queue.length === 0 ? (
            <p className="px-3 py-10 text-center text-[11px] text-muted-foreground">
              The sequence is empty. Reset to bring the tracks back.
            </p>
          ) : null}
        </div>

        <aside className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {lastRemoved ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-2 py-1.5"
              >
                <p className="truncate text-[10px] text-amber-800 dark:text-amber-200">
                  {lastRemoved.track.title} removed
                </p>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="inline-flex shrink-0 items-center gap-1 rounded border bg-background px-1.5 py-0.5 text-[9px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Undo2 className="size-2.5" aria-hidden="true" />
                  Undo
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {selected ? (
            <div className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-2.5">
              <div className="flex items-start gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Disc3 className="size-4" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[11px] font-semibold">{selected.title}</span>
                  <span className="truncate text-[9px] text-muted-foreground">{selected.artist}</span>
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-1 text-[9px]">
                <div className="rounded border bg-background px-1.5 py-1">
                  <dt className="text-muted-foreground">Length</dt>
                  <dd className="font-semibold tabular-nums">{formatDuration(selected.duration)}</dd>
                </div>
                <div className="rounded border bg-background px-1.5 py-1">
                  <dt className="text-muted-foreground">Tempo</dt>
                  <dd className="font-semibold tabular-nums">{selected.bpm} BPM</dd>
                </div>
              </dl>
              {next ? (
                <div
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-[9px] leading-4",
                    smooth
                      ? "border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-800 dark:text-emerald-200"
                      : "border-amber-500/25 bg-amber-500/[0.06] text-amber-800 dark:text-amber-200",
                  )}
                >
                  <p className="flex items-center gap-1 font-semibold">
                    {smooth ? <Check className="size-2.5" aria-hidden="true" /> : <Sparkles className="size-2.5" aria-hidden="true" />}
                    Into {next.title}
                  </p>
                  <p>
                    {transition?.bpmDelta} BPM gap · {transition?.energyDelta} energy step.{" "}
                    {smooth ? "Natural blend." : "Try a longer crossfade or a bridge."}
                  </p>
                </div>
              ) : (
                <p className="rounded-lg border bg-background px-2 py-1.5 text-[9px] text-muted-foreground">
                  Final track in the sequence.
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed px-2.5 py-6 text-center text-[10px] text-muted-foreground">
              Select a track to inspect its transition.
            </div>
          )}

          <div className="rounded-xl border bg-background px-2.5 py-2">
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Mix summary</p>
            <p className="mt-0.5 text-[10px] leading-4">
              {queue.length} tracks · {formatDuration(totalSeconds)} raw
            </p>
            <p className="text-[10px] leading-4 text-muted-foreground">
              {formatDuration(mixSeconds)} with {crossfade}s crossfades
            </p>
            <p className="mt-1 flex items-center gap-1 text-[9px] tabular-nums text-muted-foreground">
              <Gauge className="size-2.5" aria-hidden="true" />
              {Math.round(averageBpm)} avg BPM · {peakEnergy}/5 peak
            </p>
          </div>

          <div
            className={cn(
              "rounded-xl border px-2.5 py-2",
              hardTransitions === 0
                ? "border-emerald-500/25 bg-emerald-500/[0.05]"
                : "border-amber-500/25 bg-amber-500/[0.05]",
            )}
          >
            <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Sparkles className="size-2.5" aria-hidden="true" />
              Transition audit
            </p>
            <p className="mt-0.5 text-[10px] leading-4">
              {hardTransitions === 0
                ? "Every hand-off is smooth."
                : `${hardTransitions} of ${Math.max(0, queue.length - 1)} transitions need a longer blend.`}
            </p>
            {hardTransitions > 0 && crossfade < suggestedCrossfade ? (
              <button
                type="button"
                onClick={() => {
                  setCrossfade(suggestedCrossfade);
                  setSaved(false);
                  setAnnouncement(`Crossfade set to ${suggestedCrossfade} seconds.`);
                }}
                className="mt-1 inline-flex items-center gap-1 rounded border bg-background px-1.5 py-0.5 text-[9px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Use {suggestedCrossfade}s crossfade
              </button>
            ) : null}
          </div>
        </aside>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Reorder with the arrows or Alt + ↑/↓; the transition advice follows the selected track.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default PlaylistSequencer;
