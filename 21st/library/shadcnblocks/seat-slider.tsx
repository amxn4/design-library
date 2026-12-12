"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

import { cn } from "cn";

export interface SeatMember {
  name: string;
  avatar: string;
}

export interface SeatSliderProps {
  /** Faces shown for the first seats. */
  members: SeatMember[];
  /** Controlled seat count. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (seats: number) => void;
  min?: number;
  max?: number;
  /** Price per seat per month. */
  seatPrice: number;
  /** Lower per-seat price from `discountThreshold` seats up. */
  discountPrice?: number;
  discountThreshold?: number;
  /** ISO currency code. */
  currency?: string;
  locale?: string;
  /** Billing period shown after the total. */
  period?: string;
  /** Most avatars to show before a "+N" chip. */
  maxAvatars?: number;
  className?: string;
}

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/**
 * A team size slider for seat-based pricing. Dragging adds or removes avatars
 * and updates the total live, switching to a lower seat price past a
 * threshold. Works with arrow keys, Home and End. Springs are skipped under
 * reduced motion.
 */
export const SeatSlider = ({
  members,
  value,
  defaultValue = 5,
  onValueChange,
  min = 1,
  max = 30,
  seatPrice,
  discountPrice,
  discountThreshold,
  currency = "USD",
  locale = "en-US",
  period = "/mo",
  maxAvatars = 8,
  className,
}: SeatSliderProps) => {
  const reduce = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(clamp(defaultValue, min, max));
  const seats = clamp(value ?? inner, min, max);

  const set = (next: number) => {
    const v = clamp(next, min, max);
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };

  const discounted =
    discountPrice !== undefined &&
    discountThreshold !== undefined &&
    seats >= discountThreshold;
  const perSeat = discounted ? (discountPrice ?? seatPrice) : seatPrice;
  const total = perSeat * seats;
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
    }).format(n);

  const pct = ((seats - min) / (max - min || 1)) * 100;
  const shown = Math.min(seats, maxAvatars, members.length);
  const overflow = seats - shown;
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 300, damping: 32 };

  const fromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = clamp((clientX - r.left) / r.width, 0, 1);
    set(min + Math.round(t * (max - min)));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: seats + 1,
      ArrowUp: seats + 1,
      ArrowLeft: seats - 1,
      ArrowDown: seats - 1,
      PageUp: seats + 5,
      PageDown: seats - 5,
      Home: min,
      End: max,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    set(map[e.key]);
  };

  return (
    <div className={cn("w-full max-w-md", className)}>
      <div className="flex h-12 items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {members.slice(0, shown).map((m, i) => (
            <motion.img
              key={m.avatar}
              src={m.avatar}
              alt={m.name}
              layout={!reduce}
              initial={reduce ? false : { scale: 0, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { scale: 0, y: 12, opacity: 0 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 500, damping: 28 }
              }
              className={cn(
                "size-10 shrink-0 rounded-full border-[3px] border-background bg-muted object-cover",
                i > 0 && "-ml-3",
              )}
              style={{ zIndex: shown - i }}
            />
          ))}
          {overflow > 0 && (
            <motion.span
              key="more"
              layout={!reduce}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="-ml-3 grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-background bg-muted text-xs font-medium text-foreground tabular-nums"
            >
              +{overflow}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          <span className="block text-4xl font-semibold tracking-tight text-foreground tabular-nums">
            {seats}
          </span>
          {seats === 1 ? "seat" : "seats"}
        </p>
        <p className="text-right text-sm text-muted-foreground" aria-live="polite">
          <span className="block text-2xl font-semibold text-foreground tabular-nums">
            {money(total)}
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              {period}
            </span>
          </span>
          {money(perSeat)} per seat
          {discounted ? " with the team rate" : ""}
        </p>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Team size"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={seats}
        aria-valuetext={`${seats} ${seats === 1 ? "seat" : "seats"}, ${money(total)} ${period}`}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e.clientX);
        }}
        onKeyDown={onKeyDown}
        className="relative mt-5 h-8 cursor-pointer touch-none rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" />
        {discountThreshold !== undefined && discountThreshold > min && discountThreshold <= max && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-muted-foreground/50"
            style={{ left: `${((discountThreshold - min) / (max - min || 1)) * 100}%` }}
          />
        )}
        <motion.span
          className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full bg-foreground"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={spring}
        />
        <motion.span
          className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground bg-background shadow-sm"
          initial={false}
          animate={{ left: `${pct}%` }}
          transition={spring}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};
