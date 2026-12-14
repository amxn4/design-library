"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Clapperboard,
  Copy,
  Droplet,
  MoveHorizontal,
  MoveVertical,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  RotateCw,
  Save,
  Scaling,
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

export type MotionProperty = "x" | "y" | "scale" | "rotate" | "opacity";
export type KeyframeEasing = "linear" | "easeIn" | "easeOut" | "easeInOut";

export type Keyframe = {
  id: string;
  /** Seconds from the start of the timeline. */
  time: number;
  value: number;
  easing: KeyframeEasing;
};

export type MotionKeyframes = Record<MotionProperty, Keyframe[]>;

export type MotionKeyframeEditorProps = React.ComponentProps<"div"> & {
  initialKeyframes: MotionKeyframes;
  duration?: number;
  title?: string;
  description?: string;
  onSave?: (payload: { keyframes: MotionKeyframes; duration: number }) => void;
};

type PropertyMeta = {
  id: MotionProperty;
  label: string;
  short: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  fallback: number;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  format: (value: number) => string;
};

const PROPERTIES: PropertyMeta[] = [
  { id: "x", label: "Position X", short: "X", unit: "px", min: -160, max: 160, step: 1, fallback: 0, icon: MoveHorizontal, format: (value) => `${Math.round(value)}px` },
  { id: "y", label: "Position Y", short: "Y", unit: "px", min: -120, max: 120, step: 1, fallback: 0, icon: MoveVertical, format: (value) => `${Math.round(value)}px` },
  { id: "scale", label: "Scale", short: "S", unit: "×", min: 0.2, max: 2.5, step: 0.01, fallback: 1, icon: Scaling, format: (value) => `${value.toFixed(2)}×` },
  { id: "rotate", label: "Rotate", short: "R", unit: "°", min: -360, max: 360, step: 1, fallback: 0, icon: RotateCw, format: (value) => `${Math.round(value)}°` },
  { id: "opacity", label: "Opacity", short: "O", unit: "%", min: 0, max: 1, step: 0.01, fallback: 1, icon: Droplet, format: (value) => `${Math.round(value * 100)}%` },
];

const EASINGS: KeyframeEasing[] = ["linear", "easeIn", "easeOut", "easeInOut"];
const EASING_LABEL: Record<KeyframeEasing, string> = {
  linear: "Linear",
  easeIn: "Ease in",
  easeOut: "Ease out",
  easeInOut: "Ease in-out",
};

function applyEase(easing: KeyframeEasing, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  switch (easing) {
    case "easeIn":
      return clamped * clamped;
    case "easeOut":
      return 1 - (1 - clamped) * (1 - clamped);
    case "easeInOut":
      return clamped < 0.5
        ? 2 * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
    default:
      return clamped;
  }
}

function sorted(keyframes: Keyframe[]): Keyframe[] {
  return [...keyframes].sort((a, b) => a.time - b.time);
}

function sample(keyframes: Keyframe[], time: number, fallback: number): number {
  if (keyframes.length === 0) return fallback;
  const frames = sorted(keyframes);
  if (time <= frames[0].time) return frames[0].value;
  if (time >= frames[frames.length - 1].time) return frames[frames.length - 1].value;
  for (let index = 0; index < frames.length - 1; index += 1) {
    const current = frames[index];
    const next = frames[index + 1];
    if (time >= current.time && time <= next.time) {
      const span = next.time - current.time;
      if (span <= 0) return next.value;
      const local = applyEase(current.easing, (time - current.time) / span);
      return current.value + (next.value - current.value) * local;
    }
  }
  return frames[frames.length - 1].value;
}

function clampProperty(meta: PropertyMeta, value: number): number {
  if (!Number.isFinite(value)) return meta.fallback;
  return Math.max(meta.min, Math.min(meta.max, value));
}

export function MotionKeyframeEditor({
  initialKeyframes,
  duration: initialDuration = 2.4,
  title = "Choreograph a single element",
  description = "Make a keyframe, choose its easing, then scrub or play to judge the timing.",
  onSave,
  className,
  ...props
}: MotionKeyframeEditorProps) {
  const reduce = useHydratedReducedMotion();
  const [keyframes, setKeyframes] = React.useState<MotionKeyframes>(initialKeyframes);
  const [duration, setDuration] = React.useState(initialDuration);
  const [playhead, setPlayhead] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [loop, setLoop] = React.useState(true);
  const [track, setTrack] = React.useState<MotionProperty>("x");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const [showCss, setShowCss] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const values = React.useMemo(() => {
    const result = {} as Record<MotionProperty, number>;
    PROPERTIES.forEach((meta) => {
      result[meta.id] = sample(keyframes[meta.id], playhead, meta.fallback);
    });
    return result;
  }, [keyframes, playhead]);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let start = performance.now() - playhead * 1000;
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      if (elapsed >= duration) {
        if (loop) {
          start = now;
          setPlayhead(0);
        } else {
          setPlayhead(duration);
          setPlaying(false);
          return;
        }
      } else {
        setPlayhead(Math.max(0, elapsed));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // playhead is intentionally read only when playback starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, duration, loop]);

  const totalKeyframes = PROPERTIES.reduce(
    (sum, meta) => sum + keyframes[meta.id].length,
    0,
  );
  const trackFrames = sorted(keyframes[track]);
  const selected =
    trackFrames.find((frame) => frame.id === selectedId) ?? null;
  const selectedMeta = PROPERTIES.find((meta) => meta.id === track) ?? PROPERTIES[0];
  const dirty =
    saved !== JSON.stringify({ keyframes, duration });

  const setPlayheadSafe = (time: number) => {
    setPlaying(false);
    setPlayhead(Math.max(0, Math.min(duration, time)));
  };

  const addKeyframe = () => {
    const meta = PROPERTIES.find((entry) => entry.id === track);
    if (!meta) return;
    const id = `${track}-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const time = Number(playhead.toFixed(2));
    const existing = keyframes[track].find((frame) => Math.abs(frame.time - time) < 0.05);
    if (existing) {
      setSelectedId(existing.id);
      setAnnouncement(`Keyframe already exists at ${time.toFixed(2)} seconds.`);
      return;
    }
    const frame: Keyframe = {
      id,
      time,
      value: clampProperty(meta, values[track]),
      easing: "easeOut",
    };
    setKeyframes((current) => ({
      ...current,
      [track]: sorted([...current[track], frame]),
    }));
    setSelectedId(id);
    setAnnouncement(`Keyframe added to ${meta.label} at ${time.toFixed(2)} seconds.`);
  };

  const updateSelected = (patch: Partial<Keyframe>) => {
    if (!selected) return;
    setKeyframes((current) => ({
      ...current,
      [track]: sorted(
        current[track].map((frame) =>
          frame.id === selected.id ? { ...frame, ...patch } : frame,
        ),
      ),
    }));
  };

  const deleteSelected = () => {
    if (!selected) return;
    setKeyframes((current) => ({
      ...current,
      [track]: current[track].filter((frame) => frame.id !== selected.id),
    }));
    setSelectedId(null);
    setAnnouncement("Keyframe removed.");
  };

  const reset = () => {
    setKeyframes(initialKeyframes);
    setDuration(initialDuration);
    setPlayhead(0);
    setSelectedId(null);
    setPlaying(false);
    setSaved("");
    setAnnouncement("Timeline reset to the starting keyframes.");
  };

  const save = () => {
    setSaved(JSON.stringify({ keyframes, duration }));
    setAnnouncement(
      `Timeline saved with ${totalKeyframes} keyframes over ${duration.toFixed(1)} seconds.`,
    );
    onSave?.({ keyframes, duration });
  };

  const css = React.useMemo(() => {
    const times = new Set<number>([0, Number(duration.toFixed(3))]);
    PROPERTIES.forEach((meta) => {
      keyframes[meta.id].forEach((frame) => {
        times.add(Number(Math.min(duration, Math.max(0, frame.time)).toFixed(3)));
      });
    });
    const ordered = Array.from(times).sort((a, b) => a - b);
    const blocks = ordered.map((time) => {
      const percent = duration > 0 ? (time / duration) * 100 : 0;
      const frameValues = {} as Record<MotionProperty, number>;
      PROPERTIES.forEach((meta) => {
        frameValues[meta.id] = sample(keyframes[meta.id], time, meta.fallback);
      });
      return `  ${percent.toFixed(1)}% { transform: translate(${frameValues.x.toFixed(1)}px, ${frameValues.y.toFixed(1)}px) scale(${frameValues.scale.toFixed(2)}) rotate(${frameValues.rotate.toFixed(1)}deg); opacity: ${frameValues.opacity.toFixed(2)}; }`;
    });
    return `@keyframes studio-motion {\n${blocks.join("\n")}\n}\n\n.studio-layer {\n  animation: studio-motion ${duration.toFixed(2)}s both;\n}`;
  }, [duration, keyframes]);

  const copyCss = async () => {
    setShowCss(true);
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
      setAnnouncement("CSS copied to the clipboard.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setAnnouncement("CSS is visible below. Your browser blocked the clipboard.");
    }
  };

  const stageStyle = {
    transform: `translate(${values.x.toFixed(2)}px, ${values.y.toFixed(2)}px) scale(${values.scale.toFixed(3)}) rotate(${values.rotate.toFixed(2)}deg)`,
    opacity: Math.max(0, Math.min(1, values.opacity)),
  };

  return (
    <div
      data-slot="motion-keyframe-editor"
      data-playing={playing ? "true" : "false"}
      data-playhead={playhead.toFixed(2)}
      data-keyframes={totalKeyframes}
      data-selected={selected ? `${track}:${selected.id}` : ""}
      data-duration={duration}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Clapperboard className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyCss}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            Copy CSS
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="flex min-h-[20rem] flex-col gap-2" aria-label="Preview stage">
          <div className="relative flex min-h-[16rem] flex-1 items-center justify-center overflow-hidden rounded-xl border bg-[radial-gradient(circle_at_center,var(--muted)_1px,transparent_1px)] [background-size:16px_16px]">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-dashed border-border"
              aria-hidden="true"
            />
            <div
              className="relative z-10 flex size-24 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 text-white shadow-lg will-change-transform"
              style={stageStyle}
              aria-hidden="true"
            >
              <Clapperboard className="size-7" />
            </div>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border bg-background/90 px-2 py-1 text-[10px] text-muted-foreground backdrop-blur">
              <span className="tabular-nums">{playhead.toFixed(2)}s</span>
              <span className="text-border">/</span>
              <span className="tabular-nums">{duration.toFixed(1)}s</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-background p-2">
            <button
              type="button"
              onClick={() => {
                if (playing) {
                  setPlaying(false);
                } else {
                  if (playhead >= duration - 0.01) setPlayhead(0);
                  setPlaying(true);
                }
              }}
              aria-label={playing ? "Pause preview" : "Play preview"}
              className="inline-flex items-center gap-1.5 rounded-md bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {playing ? (
                <Pause className="size-3.5" aria-hidden="true" />
              ) : (
                <Play className="size-3.5" aria-hidden="true" />
              )}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => setPlayheadSafe(0)}
              aria-label="Rewind to start"
              className="grid size-8 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={loop}
              onClick={() => setLoop((value) => !value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                loop ? "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300" : "bg-background text-muted-foreground",
              )}
            >
              <Repeat className="size-3.5" aria-hidden="true" />
              Loop
            </button>
            <div className="ml-auto flex items-center gap-1.5">
              <label htmlFor="motion-duration" className="text-[11px] text-muted-foreground">
                Length
              </label>
              <input
                id="motion-duration"
                type="number"
                min={0.5}
                max={8}
                step={0.1}
                value={duration}
                onChange={(event) => {
                  const next = Math.max(0.5, Math.min(8, Number(event.target.value) || 0.5));
                  setDuration(next);
                  setPlayhead((current) => Math.min(current, next));
                }}
                className="w-16 rounded-md border bg-background px-2 py-1 text-right text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="text-[11px] text-muted-foreground">s</span>
            </div>
          </div>

          <div className="flex items-center gap-2 px-1">
            <input
              type="range"
              min={0}
              max={duration}
              step={0.01}
              value={playhead}
              onChange={(event) => setPlayheadSafe(Number(event.target.value))}
              aria-label="Playhead"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-violet-600"
            />
          </div>

          <div className="overflow-hidden rounded-xl border">
            <div className="flex items-center justify-between border-b bg-muted/40 px-2 py-1.5 text-[10px] text-muted-foreground">
              <span>Timeline</span>
              <span>{totalKeyframes} keyframes</span>
            </div>
            <div className="flex flex-col">
              {PROPERTIES.map((meta) => {
                const Icon = meta.icon;
                const frames = keyframes[meta.id];
                const active = track === meta.id;
                return (
                  <div
                    key={meta.id}
                    className={cn(
                      "flex items-center gap-2 border-b px-2 py-1.5 last:border-b-0",
                      active ? "bg-violet-500/[0.06]" : "bg-background",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTrack(meta.id);
                        setSelectedId(null);
                      }}
                      aria-label={`Select ${meta.label} track`}
                      aria-pressed={active}
                      className={cn(
                        "flex w-32 shrink-0 items-center gap-1.5 rounded px-1 py-0.5 text-left text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active ? "font-semibold" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Icon className="size-3" aria-hidden={true} />
                      {meta.label}
                      <span className="ml-auto rounded bg-muted px-1 text-[9px] tabular-nums">
                        {frames.length}
                      </span>
                    </button>
                    <div
                      role="presentation"
                      onClick={(event) => {
                        const rect = event.currentTarget.getBoundingClientRect();
                        const ratio = (event.clientX - rect.left) / Math.max(1, rect.width);
                        setPlayheadSafe(ratio * duration);
                        setTrack(meta.id);
                        setSelectedId(null);
                      }}
                      className="relative h-7 flex-1 cursor-crosshair rounded bg-muted/40"
                    >
                      <span
                        className="absolute top-0 h-full w-px bg-violet-500/60"
                        style={{ left: `${Math.min(100, (playhead / Math.max(0.01, duration)) * 100)}%` }}
                        aria-hidden="true"
                      />
                      {frames.map((frame) => {
                        const isSelected = selectedId === frame.id && track === meta.id;
                        return (
                          <button
                            key={frame.id}
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setTrack(meta.id);
                              setSelectedId(frame.id);
                            }}
                            aria-label={`${meta.label} keyframe at ${frame.time.toFixed(2)} seconds, value ${meta.format(frame.value)}`}
                            aria-pressed={isSelected}
                            className={cn(
                              "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] border transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              isSelected
                                ? "border-violet-700 bg-violet-600"
                                : "border-violet-500/70 bg-background",
                            )}
                            style={{
                              left: `${Math.min(100, (frame.time / Math.max(0.01, duration)) * 100)}%`,
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <aside className="flex flex-col gap-3" aria-label="Keyframe inspector">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold">Inspector</p>
            <button
              type="button"
              onClick={addKeyframe}
              className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Add keyframe to ${selectedMeta.label}`}
            >
              <Plus className="size-3" aria-hidden="true" />
              Add at {playhead.toFixed(2)}s
            </button>
          </div>

          <div className="rounded-xl border bg-background p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Current values
            </p>
            <dl className="mt-1.5 grid grid-cols-2 gap-1.5">
              {PROPERTIES.map((meta) => (
                <div key={meta.id} className="flex items-center justify-between rounded-md bg-muted/40 px-2 py-1">
                  <dt className="text-[10px] text-muted-foreground">{meta.short}</dt>
                  <dd className="text-[11px] font-medium tabular-nums">{meta.format(values[meta.id])}</dd>
                </div>
              ))}
            </dl>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                className="flex flex-col gap-2.5 rounded-xl border bg-background p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold">{selectedMeta.label} keyframe</p>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    aria-label="Delete keyframe"
                    className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>

                <label className="flex flex-col gap-1 text-[10px] font-medium text-muted-foreground">
                  Time
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={duration}
                      step={0.01}
                      value={selected.time}
                      aria-label="Keyframe time"
                      onChange={(event) => updateSelected({ time: Number(event.target.value) })}
                      className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-violet-600"
                    />
                    <span className="w-10 text-right text-[11px] tabular-nums text-foreground">
                      {selected.time.toFixed(2)}s
                    </span>
                  </div>
                </label>

                <label className="flex flex-col gap-1 text-[10px] font-medium text-muted-foreground">
                  Value
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={selectedMeta.min}
                      max={selectedMeta.max}
                      step={selectedMeta.step}
                      value={Number(selected.value.toFixed(2))}
                      aria-label="Keyframe value"
                      onChange={(event) =>
                        updateSelected({ value: clampProperty(selectedMeta, Number(event.target.value)) })
                      }
                      className="w-full rounded-md border bg-background px-2 py-1 text-right text-xs tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <span className="w-6 text-[10px] text-muted-foreground">{selectedMeta.unit}</span>
                  </div>
                </label>

                <label className="flex flex-col gap-1 text-[10px] font-medium text-muted-foreground">
                  Easing to next keyframe
                  <select
                    value={selected.easing}
                    aria-label="Keyframe easing"
                    onChange={(event) =>
                      updateSelected({ easing: event.target.value as KeyframeEasing })
                    }
                    className="rounded-md border bg-background px-2 py-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {EASINGS.map((easing) => (
                      <option key={easing} value={easing}>
                        {EASING_LABEL[easing]}
                      </option>
                    ))}
                  </select>
                </label>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-dashed bg-muted/20 p-3 text-[11px] leading-4 text-muted-foreground"
              >
                Select a diamond on the timeline or add a keyframe at the playhead to edit
                its time, value and easing.
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showCss ? (
              <motion.pre
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="max-h-48 overflow-auto rounded-xl border bg-muted/40 p-3 font-mono text-[10px] leading-4 text-foreground"
                aria-label="Generated CSS"
              >
                {css}
              </motion.pre>
            ) : null}
          </AnimatePresence>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">
          {dirty ? "Unsaved changes" : saved ? "Timeline saved" : "Not saved yet"}
        </span>
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <Save className="size-3.5" aria-hidden="true" />
          Save timeline
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default MotionKeyframeEditor;
