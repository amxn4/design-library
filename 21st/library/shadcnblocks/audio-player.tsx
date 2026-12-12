"use client";

import { Pause, Play, Volume1, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ComponentRef } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "cn";

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/** Formats seconds as `m:ss`, or `h:mm:ss` once past an hour. */
export const formatTime = (seconds: number) => {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

/* -------------------------------------------------------------------------- */
/*                               useAudioPlayback                             */
/* -------------------------------------------------------------------------- */

export interface UseAudioPlaybackOptions {
  /** Track length in seconds. Replaced by the file's real length once `src` loads. */
  duration: number;
  /** Audio file URL. Without it playback runs on a simulated clock, so the UI works with no media. */
  src?: string;
  /** Playback speed multiplier. */
  rate?: number;
  /** Volume from 0 to 1. */
  volume?: number;
  /** Silences output without losing the volume level. */
  muted?: boolean;
  /** Start position in seconds. */
  initialTime?: number;
  /** Starts playing on mount (simulated clock only, skipped for reduced motion). */
  autoPlay?: boolean;
  /** Jumps back to the start instead of stopping at the end. */
  loop?: boolean;
  /** Called when playback reaches the end. */
  onEnded?: () => void;
}

/**
 * Playback state for an audio player. Drives a hidden `<audio>` element when
 * `src` is set, otherwise a requestAnimationFrame clock. Render `audio` once
 * anywhere in the player.
 */
const PLAY_EVENT = "shadcnblocks:audio-play";

export function useAudioPlayback({
  duration: durationProp,
  src,
  rate = 1,
  volume = 1,
  muted = false,
  initialTime = 0,
  autoPlay = false,
  loop = false,
  onEnded,
}: UseAudioPlaybackOptions) {
  const audioRef = useRef<ComponentRef<"audio">>(null);
  const timeRef = useRef(initialTime);
  const endedRef = useRef(onEnded);
  const [time, setTime] = useState(initialTime);
  const [playing, setPlaying] = useState(false);
  const [loadedDuration, setLoadedDuration] = useState<number | null>(null);
  const duration = loadedDuration ?? durationProp;

  useEffect(() => {
    endedRef.current = onEnded;
  }, [onEnded]);

  // Simulated clock.
  useEffect(() => {
    if (!playing || src) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      let next = timeRef.current + ((now - last) / 1000) * rate;
      last = now;
      if (next >= duration) {
        if (loop) {
          next = 0;
        } else {
          timeRef.current = duration;
          setTime(duration);
          setPlaying(false);
          endedRef.current?.();
          return;
        }
      }
      timeRef.current = next;
      setTime(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration, src, rate, loop]);

  // Real audio element: a new file starts from the top with its own length.
  const lastSrcRef = useRef(src);
  useEffect(() => {
    if (lastSrcRef.current === src) return;
    lastSrcRef.current = src;
    timeRef.current = 0;
    setTime(0);
    setLoadedDuration(null);
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (!playing) {
      audio.pause();
      return;
    }
    audio.play().catch(() => setPlaying(false));
    // Only one player on the page plays at a time.
    const onOtherPlay = (event: Event) => {
      if (Reflect.get(event, "detail") !== audio) setPlaying(false);
    };
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: audio }));
    window.addEventListener(PLAY_EVENT, onOtherPlay);
    // Read the element every frame so progress moves smoothly.
    let raf = 0;
    const tick = () => {
      timeRef.current = audio.currentTime;
      setTime(audio.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener(PLAY_EVENT, onOtherPlay);
    };
  }, [playing, src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
    audio.volume = clamp(volume, 0, 1);
    audio.muted = muted;
  }, [rate, volume, muted, src]);

  useEffect(() => {
    if (!autoPlay || src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setPlaying(true), 400);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const seek = useCallback(
    (seconds: number) => {
      const next = clamp(seconds, 0, duration);
      timeRef.current = next;
      setTime(next);
      if (src && audioRef.current) audioRef.current.currentTime = next;
    },
    [duration, src],
  );

  const play = useCallback(() => {
    if (timeRef.current >= duration) seek(0);
    setPlaying(true);
    // Restart the element directly too: when a track ends and the next one
    // uses the same file, `playing` flips false → true in one render and the
    // effect above would not run again.
    const audio = audioRef.current;
    // An AbortError only means a new file is loading; the effect plays it.
    if (src && audio?.paused) {
      audio.play().catch((error: unknown) => {
        if (Reflect.get(Object(error), "name") !== "AbortError")
          setPlaying(false);
      });
    }
  }, [duration, seek, src]);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(
    () => (playing ? pause() : play()),
    [playing, play, pause],
  );
  const skip = useCallback(
    (delta: number) => seek(timeRef.current + delta),
    [seek],
  );

  const audio = src ? (
    <audio
      ref={audioRef}
      src={src}
      preload="metadata"
      loop={loop}
      className="hidden"
      onLoadedMetadata={(e) => {
        const el = e.currentTarget;
        if (Number.isFinite(el.duration)) setLoadedDuration(el.duration);
        el.currentTime = timeRef.current;
        el.playbackRate = rate;
      }}
      onTimeUpdate={(e) => {
        timeRef.current = e.currentTarget.currentTime;
        setTime(e.currentTarget.currentTime);
      }}
      onEnded={() => {
        setPlaying(false);
        endedRef.current?.();
      }}
    />
  ) : null;

  return {
    /** Current position in seconds. */
    time,
    /** Track length in seconds. */
    duration,
    /** 0–1 share of the track played. */
    progress: duration > 0 ? time / duration : 0,
    playing,
    setPlaying,
    play,
    pause,
    toggle,
    seek,
    skip,
    /** Hidden `<audio>` element (null when simulated). */
    audio,
  };
}

/* -------------------------------------------------------------------------- */
/*                         Shared pointer-capture slider                      */
/* -------------------------------------------------------------------------- */

const usePointerValue = (max: number, onCommit: (value: number) => void) => {
  const ref = useRef<ComponentRef<"div">>(null);
  const [drag, setDrag] = useState<number | null>(null);

  const fromClientX = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return clamp((clientX - rect.left) / rect.width, 0, 1) * max;
  };

  const handlers: Pick<
    ComponentProps<"div">,
    "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel"
  > = {
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag(fromClientX(e.clientX));
    },
    onPointerMove: (e) => {
      if (drag !== null) setDrag(fromClientX(e.clientX));
    },
    onPointerUp: (e) => {
      if (drag === null) return;
      onCommit(fromClientX(e.clientX));
      setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
  };

  return { ref, drag, handlers };
};

const sliderKeys = (
  e: { key: string; preventDefault: () => void },
  value: number,
  max: number,
  step: number,
  bigStep: number,
  onChange: (value: number) => void,
) => {
  const steps: Record<string, number> = {
    ArrowLeft: -step,
    ArrowDown: -step,
    ArrowRight: step,
    ArrowUp: step,
    PageDown: -bigStep,
    PageUp: bigStep,
  };
  if (e.key in steps) onChange(clamp(value + steps[e.key], 0, max));
  else if (e.key === "Home") onChange(0);
  else if (e.key === "End") onChange(max);
  else return;
  e.preventDefault();
};

/* -------------------------------------------------------------------------- */
/*                                AudioScrubber                               */
/* -------------------------------------------------------------------------- */

export interface AudioChapter {
  title: string;
  /** Chapter start in seconds. */
  start: number;
}

export interface AudioScrubberProps
  extends Omit<ComponentProps<"div">, "onChange" | "children"> {
  /** Current position in seconds. */
  value: number;
  /** Track length in seconds. */
  max: number;
  /** Called when the user releases a drag, clicks or uses the keyboard. */
  onSeek: (seconds: number) => void;
  /** Called with the live position while dragging (null when released). */
  onScrub?: (seconds: number | null) => void;
  /** Splits the track into segments with a small gap between chapters. */
  chapters?: AudioChapter[];
  /** Seconds moved per arrow key. */
  step?: number;
  /** Shows a round thumb (always, or on hover/focus with "hover"). */
  thumb?: boolean | "hover";
  label?: string;
}

/** A seek bar with pointer capture, keyboard steps and optional chapter segments. */
export function AudioScrubber({
  value,
  max,
  onSeek,
  onScrub,
  chapters,
  step = 5,
  thumb = "hover",
  label = "Seek",
  className,
  ...props
}: AudioScrubberProps) {
  const { ref, drag, handlers } = usePointerValue(max, onSeek);
  const shown = drag ?? value;
  const pct = max > 0 ? clamp(shown / max, 0, 1) * 100 : 0;
  const scrubbing = drag !== null;

  const onScrubRef = useRef(onScrub);
  useEffect(() => {
    onScrubRef.current = onScrub;
  }, [onScrub]);
  useEffect(() => {
    onScrubRef.current?.(drag);
  }, [drag]);

  const sorted = chapters?.length
    ? [...chapters].sort((a, b) => a.start - b.start)
    : null;
  const current = sorted
    ? [...sorted].reverse().find((c) => shown >= c.start)
    : undefined;

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(shown)}
      aria-valuetext={`${formatTime(shown)} of ${formatTime(max)}${current ? `, ${current.title}` : ""}`}
      data-scrubbing={scrubbing || undefined}
      className={cn(
        "group/scrubber relative flex h-5 w-full cursor-pointer touch-none items-center rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      {...handlers}
      onKeyDown={(e) => sliderKeys(e, value, max, step, step * 6, onSeek)}
      {...props}
    >
      {sorted ? (
        <div className="flex w-full items-center gap-[3px]">
          {sorted.map((chapter, i) => {
            const end = sorted[i + 1]?.start ?? max;
            const length = Math.max(1, end - chapter.start);
            const fill = clamp((shown - chapter.start) / length, 0, 1);
            return (
              <div
                key={chapter.title + i}
                className="relative h-1.5 overflow-hidden rounded-full bg-border transition-[height] group-hover/scrubber:h-2 group-data-scrubbing/scrubber:h-2"
                style={{ flexGrow: length, flexBasis: 0 }}
              >
                <div
                  className="absolute inset-y-0 left-0 bg-foreground"
                  style={{ width: `${fill * 100}%` }}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-border transition-[height] group-hover/scrubber:h-2 group-data-scrubbing/scrubber:h-2">
          <div
            className="absolute inset-y-0 left-0 bg-foreground"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      {thumb ? (
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground shadow-sm transition-opacity",
            thumb === "hover" &&
              "opacity-0 group-hover/scrubber:opacity-100 group-focus-visible/scrubber:opacity-100 group-data-scrubbing/scrubber:opacity-100",
          )}
          style={{ left: `${pct}%` }}
        />
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  PlayButton                                */
/* -------------------------------------------------------------------------- */

const RING_RADIUS = 22;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const playSizes = {
  sm: "size-8 [&_svg:not([data-ring])]:size-3.5",
  default: "size-10 [&_svg:not([data-ring])]:size-4",
  lg: "size-12 [&_svg:not([data-ring])]:size-5",
};

const playVariants = {
  solid: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border bg-background text-foreground hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
};

export interface PlayButtonProps
  extends Omit<ComponentProps<"button">, "children"> {
  playing: boolean;
  /** 0–1. Draws a progress ring around the button when set. */
  progress?: number;
  size?: keyof typeof playSizes;
  variant?: keyof typeof playVariants;
  /** Accessible name, defaults to "Play" / "Pause". */
  label?: string;
}

/** A round play/pause toggle with an optional progress ring. */
export function PlayButton({
  playing,
  progress,
  size = "default",
  variant = "solid",
  label,
  className,
  ...props
}: PlayButtonProps) {
  const reduce = useReducedMotion();
  const hasRing = progress !== undefined;
  return (
    <button
      type="button"
      aria-label={label ?? (playing ? "Pause" : "Play")}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
        playSizes[size],
        hasRing ? "text-foreground hover:bg-muted" : playVariants[variant],
        className,
      )}
      {...props}
    >
      {hasRing ? (
        <svg
          aria-hidden
          data-ring
          viewBox="0 0 48 48"
          className="pointer-events-none absolute inset-0 size-full -rotate-90"
        >
          <circle
            cx="24"
            cy="24"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="2.5"
            className="stroke-border"
          />
          <circle
            cx="24"
            cy="24"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - clamp(progress, 0, 1))}
            className={cn("stroke-foreground", progress <= 0 && "opacity-0")}
          />
        </svg>
      ) : null}
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={playing ? "pause" : "play"}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="relative flex items-center justify-center"
        >
          {playing ? (
            <Pause className="fill-current" />
          ) : (
            <Play className="translate-x-px fill-current" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  SpeedMenu                                 */
/* -------------------------------------------------------------------------- */

const DEFAULT_SPEEDS = [0.75, 1, 1.25, 1.5, 2];

const speedLabel = (rate: number) => `${rate}×`;

export interface SpeedMenuProps
  extends Omit<ComponentProps<"div">, "onChange" | "children"> {
  value: number;
  onValueChange: (rate: number) => void;
  /** Available speeds. */
  speeds?: number[];
  /** "cycle" is one button that steps through speeds; "segmented" shows every option. */
  variant?: "cycle" | "segmented";
}

/** Playback speed picker, as a cycling pill or a segmented row. */
export function SpeedMenu({
  value,
  onValueChange,
  speeds = DEFAULT_SPEEDS,
  variant = "cycle",
  className,
  ...props
}: SpeedMenuProps) {
  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        aria-label="Playback speed"
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full bg-muted p-0.5",
          className,
        )}
        {...props}
      >
        {speeds.map((rate) => {
          const active = rate === value;
          return (
            <button
              key={rate}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onValueChange(rate)}
              onKeyDown={(e) => {
                const dir =
                  e.key === "ArrowRight" || e.key === "ArrowDown"
                    ? 1
                    : e.key === "ArrowLeft" || e.key === "ArrowUp"
                      ? -1
                      : 0;
                if (!dir) return;
                e.preventDefault();
                const i = speeds.indexOf(value);
                const next =
                  speeds[(Math.max(0, i) + dir + speeds.length) % speeds.length];
                onValueChange(next);
                const buttons =
                  e.currentTarget.parentElement?.querySelectorAll("button");
                buttons?.[speeds.indexOf(next)]?.focus();
              }}
              className={cn(
                "h-7 min-w-11 rounded-full px-2 text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {speedLabel(rate)}
            </button>
          );
        })}
      </div>
    );
  }

  const i = speeds.indexOf(value);
  const next = speeds[(i + 1) % speeds.length];
  return (
    <div className={cn("inline-flex", className)} {...props}>
      <button
        type="button"
        onClick={() => onValueChange(next)}
        aria-label={`Playback speed ${speedLabel(value)}, change to ${speedLabel(next)}`}
        className="h-8 min-w-12 rounded-full border bg-background px-2.5 text-xs font-medium tabular-nums transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        {speedLabel(value)}
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                VolumeControl                               */
/* -------------------------------------------------------------------------- */

export interface VolumeControlProps
  extends Omit<
    ComponentProps<"div">,
    "onChange" | "onVolumeChange" | "children"
  > {
  /** Level from 0 to 1. */
  volume: number;
  muted: boolean;
  onVolumeChange: (volume: number) => void;
  onMutedChange: (muted: boolean) => void;
  /** Hides the level slider until the control is hovered or focused. */
  collapsible?: boolean;
  /** Width class for the level slider. */
  sliderClassName?: string;
}

/** A mute toggle with a pointer-capture level slider. */
export function VolumeControl({
  volume,
  muted,
  onVolumeChange,
  onMutedChange,
  collapsible = false,
  sliderClassName,
  className,
  ...props
}: VolumeControlProps) {
  const setLevel = (v: number) => {
    const next = Math.round(clamp(v, 0, 1) * 100) / 100;
    onVolumeChange(next);
    if (next > 0 && muted) onMutedChange(false);
    if (next === 0 && !muted) onMutedChange(true);
  };
  const { ref, drag, handlers } = usePointerValue(1, setLevel);
  const level = muted ? 0 : (drag ?? volume);
  const silent = muted || volume === 0;
  const Icon = silent ? VolumeX : level < 0.5 ? Volume1 : Volume2;

  useEffect(() => {
    if (drag !== null) setLevel(drag);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag]);

  return (
    <div
      className={cn("group/volume flex items-center gap-2", className)}
      {...props}
    >
      <button
        type="button"
        aria-label={silent ? "Unmute" : "Mute"}
        aria-pressed={silent}
        onClick={() => {
          if (silent && volume === 0) {
            onVolumeChange(0.5);
            onMutedChange(false);
          } else onMutedChange(!muted);
        }}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
      >
        <Icon />
      </button>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(level * 100)}
        aria-valuetext={silent ? "Muted" : `${Math.round(level * 100)}%`}
        className={cn(
          "group/level relative flex h-5 w-24 cursor-pointer touch-none items-center rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          collapsible &&
            "w-0 opacity-0 transition-[width,opacity] duration-200 group-focus-within/volume:w-24 group-focus-within/volume:opacity-100 group-hover/volume:w-24 group-hover/volume:opacity-100 motion-reduce:transition-none",
          sliderClassName,
        )}
        {...handlers}
        onKeyDown={(e) => sliderKeys(e, level, 1, 0.05, 0.2, setLevel)}
      >
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="absolute inset-y-0 left-0 bg-foreground"
            style={{ width: `${level * 100}%` }}
          />
        </div>
        <span
          aria-hidden
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground opacity-0 shadow-sm transition-opacity group-hover/level:opacity-100 group-focus-visible/level:opacity-100"
          style={{ left: `${level * 100}%` }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                EqualiserBars                               */
/* -------------------------------------------------------------------------- */

const EQ_SPEEDS = [0.9, 0.65, 1.1, 0.8, 1.25];
const EQ_REST = [0.45, 0.8, 0.6, 0.35, 0.7];

export interface EqualiserBarsProps extends ComponentProps<"span"> {
  /** Bars move while true and rest at fixed heights otherwise. */
  playing: boolean;
  /** Number of bars, 2–5. */
  bars?: number;
  barClassName?: string;
}

/** Small "now playing" bars. Static when paused or for reduced motion. */
export function EqualiserBars({
  playing,
  bars = 3,
  className,
  barClassName,
  ...props
}: EqualiserBarsProps) {
  const reduce = useReducedMotion();
  const count = clamp(Math.round(bars), 2, 5);
  const animate = playing && !reduce;
  return (
    <span
      aria-hidden
      className={cn("inline-flex h-3.5 items-end gap-[3px]", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, i) => (
        <motion.span
          key={i}
          className={cn(
            "h-full w-[3px] origin-bottom rounded-full bg-primary",
            barClassName,
          )}
          initial={false}
          animate={
            animate
              ? { scaleY: [0.25, 1, 0.5, 0.85, 0.3] }
              : { scaleY: EQ_REST[i] }
          }
          transition={
            animate
              ? {
                  duration: EQ_SPEEDS[i] * 1.6,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                  delay: i * -0.3,
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </span>
  );
}

/** Convenience wrapper so examples can label a time pair. */
export function AudioTime({
  time,
  duration,
  remaining = false,
  className,
}: {
  time: number;
  duration: number;
  /** Shows the end as negative time left. */
  remaining?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex justify-between text-xs text-muted-foreground tabular-nums",
        className,
      )}
    >
      <span>{formatTime(time)}</span>
      <span>
        {remaining
          ? `-${formatTime(Math.max(0, duration - time))}`
          : formatTime(duration)}
      </span>
    </div>
  );
}
