"use client";

import type { ComponentProps, ComponentRef } from "react";
import { useMemo, useRef, useState } from "react";
import { cn } from "cn";

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const formatTime = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Builds natural looking bar heights (0.08–1) from a seed, so the same seed
 * draws the same waveform on the server and the client.
 */
export const generateWaveform = (seed: number, count = 64) => {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const bars: number[] = [];
  let prev = 0.5;
  for (let i = 0; i < count; i++) {
    const phrase = 0.55 + 0.45 * Math.sin(i / 6.5 + rand() * 0.8);
    const raw = 0.15 + rand() * 0.85 * phrase;
    prev = prev * 0.35 + raw * 0.65;
    const pause = rand() < 0.06 ? 0.3 : 1;
    bars.push(clamp(prev * pause, 0.08, 1));
  }
  return bars;
};

export interface WaveformProps
  extends Omit<ComponentProps<"div">, "onChange" | "children"> {
  /** Bar heights from 0 to 1. When omitted, bars are generated from `seed`. */
  values?: number[];
  /** Seed for generated bars. */
  seed?: number;
  /** Number of generated bars. */
  bars?: number;
  /** Current position (seconds, or any unit matching `max`). */
  value: number;
  max: number;
  /** Makes the waveform a seekable slider. Without it the waveform is display only. */
  onSeek?: (value: number) => void;
  /** Step per arrow key, in the same unit as `value`. */
  step?: number;
  /** Draws a thin line at the current position. */
  playhead?: boolean;
  /** Tints the bars under the pointer ahead of the playhead on hover. */
  hoverPreview?: boolean;
  /** Formats `aria-valuetext`. Defaults to `m:ss of m:ss`. */
  formatValue?: (value: number, max: number) => string;
  /** Classes for every bar (unplayed colour). */
  barClassName?: string;
  /** Classes for the played bars. */
  playedClassName?: string;
  label?: string;
}

/**
 * A bar waveform whose played portion is revealed with a clip-path. Click or
 * drag to seek (pointer capture), arrow keys to step.
 */
export function Waveform({
  values,
  seed = 1,
  bars = 64,
  value,
  max,
  onSeek,
  step = 5,
  playhead = false,
  hoverPreview = true,
  formatValue = (v, m) => `${formatTime(v)} of ${formatTime(m)}`,
  barClassName,
  playedClassName,
  label = "Seek",
  className,
  ...props
}: WaveformProps) {
  const ref = useRef<ComponentRef<"div">>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const heights = useMemo(
    () => values ?? generateWaveform(seed, bars),
    [values, seed, bars],
  );

  const shown = drag ?? value;
  const pct = max > 0 ? clamp(shown / max, 0, 1) * 100 : 0;
  const hoverPct =
    hover !== null && max > 0 ? clamp(hover / max, 0, 1) * 100 : null;
  const interactive = Boolean(onSeek);

  const fromClientX = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return clamp((clientX - rect.left) / rect.width, 0, 1) * max;
  };

  const row = (cls?: string) => (
    <div className="absolute inset-0 flex items-center gap-[2px]">
      {heights.map((h, i) => (
        <span
          key={i}
          className={cn("min-w-0 flex-1 rounded-full", cls)}
          style={{ height: `${clamp(h, 0.04, 1) * 100}%` }}
        />
      ))}
    </div>
  );

  const sliderProps: ComponentProps<"div"> = interactive
    ? {
        role: "slider",
        tabIndex: 0,
        "aria-label": label,
        "aria-valuemin": 0,
        "aria-valuemax": Math.round(max),
        "aria-valuenow": Math.round(shown),
        "aria-valuetext": formatValue(shown, max),
        onPointerDown: (e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag(fromClientX(e.clientX));
        },
        onPointerMove: (e) => {
          const v = fromClientX(e.clientX);
          if (drag !== null) setDrag(v);
          if (hoverPreview && e.pointerType === "mouse") setHover(v);
        },
        onPointerLeave: () => setHover(null),
        onPointerUp: (e) => {
          if (drag === null) return;
          onSeek?.(fromClientX(e.clientX));
          setDrag(null);
        },
        onPointerCancel: () => setDrag(null),
        onKeyDown: (e) => {
          const steps: Record<string, number> = {
            ArrowLeft: -step,
            ArrowDown: -step,
            ArrowRight: step,
            ArrowUp: step,
            PageDown: -step * 6,
            PageUp: step * 6,
          };
          let next: number | null = null;
          if (e.key in steps) next = value + steps[e.key];
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = max;
          if (next === null) return;
          e.preventDefault();
          onSeek?.(clamp(next, 0, max));
        },
      }
    : { role: "img", "aria-label": `${label}, ${formatValue(shown, max)}` };

  return (
    <div
      ref={ref}
      data-scrubbing={drag !== null || undefined}
      className={cn(
        "relative h-12 w-full touch-none rounded-md outline-none select-none",
        interactive &&
          "cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
      {...sliderProps}
      {...props}
    >
      {row(cn("bg-border", barClassName))}
      {hoverPct !== null && hoverPct > pct ? (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - hoverPct}% 0 ${pct}%)` }}
        >
          {row(cn("bg-foreground opacity-30", playedClassName))}
        </div>
      ) : null}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      >
        {row(cn("bg-foreground", playedClassName))}
      </div>
      {playhead ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-y-1 w-px -translate-x-1/2 bg-foreground"
          style={{ left: `${pct}%` }}
        />
      ) : null}
    </div>
  );
}
