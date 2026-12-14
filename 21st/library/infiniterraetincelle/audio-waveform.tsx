"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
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

const DEFAULT_PEAKS = Array.from({ length: 64 }, (_, index) => {
  const wave =
    0.34 +
    0.26 * Math.sin(index * 0.55) +
    0.16 * Math.sin(index * 0.17 + 1.4) +
    0.1 * Math.cos(index * 0.31 + 0.6);
  const envelope = Math.sin((index / 63) * Math.PI) * 0.28 + 0.72;
  return Math.min(1, Math.max(0.16, Math.abs(wave) * envelope));
});

export type AudioWaveformProps = React.ComponentProps<"div"> & {
  /** Track title. */
  title: string;
  /** Artist or subtitle. */
  artist?: string;
  /** Track length in seconds. */
  duration: number;
  /** Normalised samples between 0 and 1. @default a deterministic 64-point wave */
  peaks?: number[];
  /** Initial playhead position in seconds. @default 0 */
  defaultTime?: number;
  /** Start playing on first render. @default false */
  autoPlay?: boolean;
  /** Multiplies the simulated playhead speed. @default 1 */
  speed?: number;
  /** Called as the playhead moves. */
  onTimeChange?: (time: number) => void;
  /** Called when playback starts or stops. */
  onPlayStateChange?: (playing: boolean) => void;
  /** Called when the playback rate changes. */
  onRateChange?: (rate: number) => void;
  /** Called when the volume or mute state changes, from 0 to 1. */
  onVolumeChange?: (volume: number) => void;
};

const RATES = [1, 1.5, 2];

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

/**
 * A visual audio player with a generated waveform, click-and-drag scrubbing, a
 * smooth playhead, transport controls, a playback-rate cycle, volume and mute,
 * elapsed and remaining time, and a pulsing equaliser. The waveform is a
 * keyboard slider; Space toggles playback and the arrow keys seek. Scrub
 * gestures pause the simulated clock so the playhead follows the pointer.
 * Reduced motion keeps every control but removes the pulsing and easing.
 *
 * @requires react, motion/react, lucide-react
 */
export function AudioWaveform({
  title,
  artist,
  duration,
  peaks = DEFAULT_PEAKS,
  defaultTime = 0,
  autoPlay = false,
  speed = 1,
  onTimeChange,
  onPlayStateChange,
  onRateChange,
  onVolumeChange,
  className,
  ...props
}: AudioWaveformProps) {
  const reduce = useHydratedReducedMotion();
  const waveformRef = React.useRef<HTMLDivElement>(null);
  const scrubbing = React.useRef(false);
  const [time, setTime] = React.useState(() =>
    Math.min(Math.max(0, defaultTime), duration),
  );
  const [playing, setPlaying] = React.useState(autoPlay);
  const [volume, setVolume] = React.useState(0.75);
  const [previousVolume, setPreviousVolume] = React.useState(0.75);
  const [rate, setRate] = React.useState(1);
  const [hoverRatio, setHoverRatio] = React.useState<number | null>(null);
  const [showRemaining, setShowRemaining] = React.useState(false);

  const safeDuration = Math.max(1, duration);
  const ratio = Math.min(1, Math.max(0, time / safeDuration));
  const remaining = Math.max(0, safeDuration - time);

  React.useEffect(() => {
    setTime((previous) => Math.min(previous, safeDuration));
  }, [safeDuration]);

  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTime((previous) =>
        scrubbing.current
          ? previous
          : Math.min(safeDuration, previous + 0.2 * rate * Math.max(0.2, speed)),
      );
    }, 200);
    return () => window.clearInterval(timer);
  }, [playing, rate, safeDuration, speed]);

  React.useEffect(() => {
    if (playing && time >= safeDuration) {
      setPlaying(false);
      onPlayStateChange?.(false);
    }
  }, [onPlayStateChange, playing, safeDuration, time]);

  React.useEffect(() => {
    onTimeChange?.(time);
  }, [onTimeChange, time]);

  const seekFromClientX = (clientX: number) => {
    const node = waveformRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nextRatio = Math.min(
      1,
      Math.max(0, (clientX - rect.left) / rect.width),
    );
    setTime(nextRatio * safeDuration);
  };

  const toggle = () => {
    const next = !playing;
    if (next && time >= safeDuration) setTime(0);
    setPlaying(next);
    onPlayStateChange?.(next);
  };

  const skip = (delta: number) => {
    setTime((previous) =>
      Math.min(safeDuration, Math.max(0, previous + delta)),
    );
  };

  const cycleRate = () => {
    const index = RATES.indexOf(rate);
    const next = RATES[(index + 1) % RATES.length] ?? 1;
    setRate(next);
    onRateChange?.(next);
  };

  const changeVolume = (next: number) => {
    const clamped = Math.min(1, Math.max(0, next));
    setVolume(clamped);
    if (clamped > 0) setPreviousVolume(clamped);
    onVolumeChange?.(clamped);
  };

  const toggleMute = () => {
    if (volume > 0) {
      setPreviousVolume(volume);
      changeVolume(0);
    } else {
      changeVolume(previousVolume > 0 ? previousVolume : 0.75);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggle();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      skip(-5);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      skip(5);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      skip(-10);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      skip(10);
    } else if (event.key === "Home") {
      event.preventDefault();
      setTime(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setTime(safeDuration);
    }
  };

  return (
    <div
      data-slot="audio-waveform"
      data-playing={playing ? "true" : "false"}
      data-rate={rate}
      data-muted={volume === 0 ? "true" : "false"}
      className={cn(
        "flex w-full max-w-xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/25 via-violet-500/20 to-sky-500/20 text-primary">
          <Music2 className="size-6" aria-hidden="true" />
          <div className="absolute bottom-1.5 right-1.5 flex h-3 items-end gap-0.5">
            {[0, 1, 2].map((bar) => (
              <motion.span
                key={bar}
                className="w-0.5 rounded-full bg-primary"
                style={{
                  transformOrigin: "bottom",
                  height: `${5 + bar * 3}px`,
                }}
                animate={
                  playing && !reduce
                    ? { scaleY: [0.35, 1, 0.4, 0.8, 0.35] }
                    : { scaleY: bar === 1 ? 0.8 : 0.45 }
                }
                transition={
                  playing && !reduce
                    ? {
                        duration: 1.1,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: bar * 0.14,
                        ease: "easeInOut",
                      }
                    : { duration: 0 }
                }
                initial={false}
              />
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-base font-semibold tracking-[-0.01em]">
            {title}
          </p>
          {artist ? (
            <p className="truncate text-sm text-muted-foreground">{artist}</p>
          ) : null}
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span
              className={cn(
                "size-1.5 rounded-full",
                playing ? "bg-emerald-500" : "bg-muted-foreground/40",
              )}
              aria-hidden="true"
            />
            {playing ? "Playing" : "Paused"}
            <span aria-hidden="true">·</span>
            {rate}× speed
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div
          ref={waveformRef}
          role="slider"
          tabIndex={0}
          aria-label={`Seek within ${title}`}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={Math.round(safeDuration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatTime(time)} of ${formatTime(safeDuration)}`}
          onKeyDown={handleKeyDown}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            scrubbing.current = true;
            event.currentTarget.focus();
            event.currentTarget.setPointerCapture(event.pointerId);
            seekFromClientX(event.clientX);
          }}
          onPointerMove={(event) => {
            const node = waveformRef.current;
            if (node) {
              const rect = node.getBoundingClientRect();
              if (rect.width > 0) {
                setHoverRatio(
                  Math.min(
                    1,
                    Math.max(0, (event.clientX - rect.left) / rect.width),
                  ),
                );
              }
            }
            if (scrubbing.current) seekFromClientX(event.clientX);
          }}
          onPointerUp={(event) => {
            scrubbing.current = false;
            try {
              event.currentTarget.releasePointerCapture(event.pointerId);
            } catch {
              // The browser may already have released the pointer.
            }
          }}
          onPointerCancel={() => {
            scrubbing.current = false;
          }}
          onPointerLeave={() => setHoverRatio(null)}
          className="group relative flex h-20 cursor-pointer touch-none items-center gap-[2px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {peaks.map((peak, index) => {
            const filled = (index + 0.5) / peaks.length <= ratio;
            const hovered =
              hoverRatio !== null &&
              (index + 0.5) / peaks.length <= hoverRatio &&
              !filled;
            return (
              <span
                key={`peak-${index}`}
                className={cn(
                  "min-w-0 flex-1 rounded-full",
                  filled
                    ? "bg-primary"
                    : hovered
                      ? "bg-primary/[0.35]"
                      : "bg-foreground/[0.15]",
                  reduce ? "transition-none" : "transition-colors duration-150",
                )}
                style={{ height: `${Math.max(8, peak * 100)}%` }}
                aria-hidden="true"
              />
            );
          })}

          <span
            className={cn(
              "pointer-events-none absolute inset-y-0 w-px bg-foreground/25",
              reduce ? "" : "transition-[left] duration-150",
            )}
            style={{ left: `${ratio * 100}%` }}
            aria-hidden="true"
          />
          <span
            className={cn(
              "pointer-events-none absolute top-0 size-2 -translate-x-1/2 rounded-full bg-primary shadow-sm",
              reduce ? "" : "transition-[left] duration-150",
            )}
            style={{ left: `${ratio * 100}%` }}
            aria-hidden="true"
          />

          {hoverRatio !== null ? (
            <span
              className="pointer-events-none absolute inset-y-0 w-px bg-foreground/[0.35]"
              style={{ left: `${hoverRatio * 100}%` }}
              aria-hidden="true"
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-background">
                {formatTime(hoverRatio * safeDuration)}
              </span>
            </span>
          ) : null}
        </div>

        <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-muted-foreground">
          <span>{formatTime(time)}</span>
          <button
            type="button"
            onClick={() => setShowRemaining((value) => !value)}
            aria-label={
              showRemaining ? "Show total duration" : "Show remaining time"
            }
            title={
              showRemaining ? "Show total duration" : "Show remaining time"
            }
            className="rounded px-1 py-0.5 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showRemaining ? `-${formatTime(remaining)}` : formatTime(safeDuration)}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => skip(-10)}
            aria-label="Back 10 seconds"
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SkipBack className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:hover:scale-105 motion-safe:active:scale-95"
          >
            {playing ? (
              <Pause className="size-4" aria-hidden="true" />
            ) : (
              <Play className="size-4 translate-x-px" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => skip(10)}
            aria-label="Forward 10 seconds"
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SkipForward className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={cycleRate}
            aria-label={`Playback speed ${rate} times`}
            className="ml-1 rounded-md border px-1.5 py-1 text-[11px] font-semibold tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {rate}×
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={volume > 0 ? "Mute" : "Unmute"}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {volume > 0 ? (
              <Volume2 className="size-4" aria-hidden="true" />
            ) : (
              <VolumeX className="size-4" aria-hidden="true" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            onChange={(event) =>
              changeVolume(Number(event.target.value) / 100)
            }
            aria-label="Volume"
            className="h-1 w-24 cursor-pointer accent-primary"
          />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {playing ? "Playing" : "Paused"} at {rate} times speed, volume{" "}
        {Math.round(volume * 100)} percent.
      </p>
    </div>
  );
}

export default AudioWaveform;
