"use client";

import * as React from "react";
import { Moon, Sun, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const DAY = 24 * 60;
// The night a tone under the day, and a long dawn and dusk between them, so no edge shows.
const NIGHT =
  "color-mix(in oklab, var(--color-surface-sunk) 50%, var(--color-surface-raised))";
const DAY_LIGHT = `linear-gradient(to right, ${NIGHT} 0%, ${NIGHT} 14%, var(--color-surface-raised) 36%, var(--color-surface-raised) 66%, ${NIGHT} 88%, ${NIGHT} 100%)`;

const pad = (n: number) => String(n).padStart(2, "0");
const toMinutes = (t: string) =>
  Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const isDay = (m: number) => m >= 6 * 60 && m < 20 * 60;

/**
 * Internal: an icon that turns into another when `icon` changes, as transitions.dev swaps its
 * icons: the old one shrinks away as it blurs out and the new one grows in as it comes into
 * focus, both in the same place and at the same time. The first icon just shows. Ported from
 * the original's Vue <Transition>, which has no direct React equivalent, with timed CSS classes
 * producing the same crossfade.
 */
function IconSwap({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  const [current, setCurrent] = React.useState<LucideIcon>(Icon);
  const [incoming, setIncoming] = React.useState<LucideIcon | null>(null);
  const [phase, setPhase] = React.useState<"start" | "transitioning">("start");

  React.useEffect(() => {
    if (Icon === current) return;
    setIncoming(Icon);
    setPhase("start");
    const raf = requestAnimationFrame(() => setPhase("transitioning"));
    const timeout = setTimeout(() => {
      setCurrent(Icon);
      setIncoming(null);
    }, 250);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Icon]);

  const Current = current;
  const Incoming = incoming;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid size-4 shrink-0 place-items-center",
        className,
      )}
    >
      <Current
        className={cn(
          "[grid-area:1/1] size-full transition-[scale,opacity,filter] duration-[250ms] ease-in-out motion-reduce:transition-none",
          Incoming &&
            phase === "transitioning" &&
            "scale-25 opacity-0 blur-[2px]",
        )}
      />
      {Incoming && (
        <Incoming
          className={cn(
            "[grid-area:1/1] size-full transition-[scale,opacity,filter] duration-[250ms] ease-in-out motion-reduce:transition-none",
            phase === "start" && "scale-25 opacity-0 blur-[2px]",
          )}
        />
      )}
    </span>
  );
}

export interface DayStripProps {
  /** The strip's times, as "HH:MM", in order. Controlled: pair with `onValueChange`. */
  value?: string[];
  /** Uncontrolled initial times. */
  defaultValue?: string[];
  /** Fires on every change to the times, including while a knob is being dragged. */
  onValueChange?: (times: string[]) => void;
  /** Fires once a change has settled: a knob is let go, or a time is added or removed. */
  onChanged?: (times: string[]) => void;
  /** The most times the strip can hold. */
  max?: number;
  /** The minutes a knob snaps to, and the least gap kept between two of them. */
  step?: number;
  /** The strip's own name, read by screen readers. */
  label?: string;
  /** The name of the action that adds a time, read by screen readers. */
  addLabel?: string;
  className?: string;
}

/**
 * Times of a day on a strip of the day itself, the night a tone deeper than the daylight.
 * Each time is a knob you drag to its hour (every quarter), with its time over it; the sun or
 * the moon in it says which side of the day it is on. Press the strip, or "Add a time", to put
 * another (Enter on the strip does, from the keyboard); arrows move a knob by a quarter (Shift,
 * an hour), Delete takes it away. Times go in and out as "HH:MM", in order.
 *
 * Ported to React from Jose Estevez's elastic-ui Vue component (MIT).
 */
export default function DayStrip({
  value,
  defaultValue = [],
  onValueChange,
  onChanged,
  max = 6,
  step = 15,
  label = "Times",
  addLabel = "Add a time",
  className,
}: DayStripProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const times = value ?? uncontrolled;
  const setTimes = React.useCallback(
    (next: string[]) => {
      setUncontrolled(next);
      onValueChange?.(next);
    },
    [onValueChange],
  );

  const minutes = React.useMemo(() => times.map(toMinutes), [times]);
  const track = React.useRef<HTMLDivElement>(null);
  const dragging = React.useRef(-1);
  const dragged = React.useRef(false);

  // A knob never crosses its neighbours, so each keeps its place in the order.
  const clamp = React.useCallback(
    (index: number, m: number) => {
      const list = minutes;
      const low = index > 0 ? list[index - 1] + step : 0;
      const high =
        index < list.length - 1 ? list[index + 1] - step : DAY - step;
      return Math.min(Math.max(m, low), Math.max(low, high));
    },
    [minutes, step],
  );
  const snap = React.useCallback(
    (m: number) => Math.round(m / step) * step,
    [step],
  );

  const set = React.useCallback(
    (index: number, m: number) => {
      const next = [...times];
      next[index] = toTime(clamp(index, snap(m)));
      if (next[index] === times[index]) return;
      setTimes(next);
      dragged.current = true;
    },
    [times, clamp, snap, setTimes],
  );

  const minutesAt = React.useCallback((x: number) => {
    const box = track.current!.getBoundingClientRect();
    return Math.min(Math.max((x - box.left) / box.width, 0), 1) * DAY;
  }, []);

  const add = React.useCallback(
    (m: number) => {
      if (times.length >= max) return;
      const at = snap(Math.min(m, DAY - step));
      if (minutes.includes(at)) return;
      const next = [...times, toTime(at)].sort();
      setTimes(next);
      onChanged?.(next);
    },
    [times, minutes, max, step, snap, setTimes, onChanged],
  );

  const remove = React.useCallback(
    (index: number) => {
      const next = times.filter((_, i) => i !== index);
      setTimes(next);
      onChanged?.(next);
    },
    [times, setTimes, onChanged],
  );

  const down = (event: React.PointerEvent<HTMLDivElement>, index: number) => {
    dragging.current = index;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: React.PointerEvent<HTMLDivElement>, index: number) => {
    if (dragging.current === index) set(index, minutesAt(event.clientX));
  };
  const up = React.useCallback(() => {
    dragging.current = -1;
    if (dragged.current) onChanged?.(times);
    dragged.current = false;
  }, [times, onChanged]);

  const key = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    const jump = event.shiftKey ? 60 : step;
    if (event.key === "ArrowRight" || event.key === "ArrowUp")
      set(index, minutes[index] + jump);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown")
      set(index, minutes[index] - jump);
    else if (event.key === "Delete" || event.key === "Backspace") remove(index);
    else return;
    event.preventDefault();
    // A key press is settled at once.
    if (dragged.current) up();
  };

  // The first free quarter after the last time, for "Add a time" without a pointer.
  const addNext = React.useCallback(() => {
    const last = minutes.length ? Math.max(...minutes) : 2 * 60 + 45;
    add((last + 60) % DAY);
  }, [minutes, add]);

  return (
    <div className={cn("w-full max-w-md", className)}>
      <div role="group" aria-label={label} className="relative pt-7">
        <div
          ref={track}
          tabIndex={0}
          aria-label={addLabel}
          className="relative h-12 cursor-copy rounded-lg"
          style={{ background: DAY_LIGHT }}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget)
              add(minutesAt(event.clientX));
          }}
          onKeyDown={(event) => {
            if (event.target === event.currentTarget && event.key === "Enter") {
              event.preventDefault();
              addNext();
            }
          }}
        >
          {times.map((time, i) => (
            <div
              key={time + i}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(minutes[i] / DAY) * 100}%` }}
            >
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 text-meta tabular-nums text-fg-secondary">
                {time}
              </span>
              <div
                role="slider"
                tabIndex={0}
                aria-label={`${label} ${i + 1}`}
                aria-valuemin={0}
                aria-valuemax={DAY - step}
                aria-valuenow={minutes[i]}
                aria-valuetext={time}
                className="flex size-6 cursor-grab touch-none items-center justify-center rounded-full border border-[color:var(--color-border-strong)] bg-[color:var(--color-bg)] text-fg shadow-soft transition-[border-color] duration-150 hover:border-[color:var(--color-fg-faint)] focus-ring active:cursor-grabbing"
                onPointerDown={(event) => down(event, i)}
                onPointerMove={(event) => move(event, i)}
                onPointerUp={up}
                onPointerCancel={up}
                onKeyDown={(event) => key(event, i)}
                onDoubleClick={() => remove(i)}
              >
                <IconSwap
                  icon={isDay(minutes[i]) ? Sun : Moon}
                  className="size-3.5"
                />
              </div>
            </div>
          ))}
        </div>
        <div
          className="mt-1.5 flex justify-between text-meta tabular-nums text-fg-faint"
          aria-hidden="true"
        >
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>24</span>
        </div>
      </div>
    </div>
  );
}
