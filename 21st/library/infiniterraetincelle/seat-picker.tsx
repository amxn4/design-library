"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Check,
  Clock3,
  Minus,
  Plus,
  RotateCcw,
  Ticket,
  X,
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
const HOLD_SECONDS = 600;

export type SeatTone = "sky" | "violet" | "amber" | "emerald" | "rose";
export type SeatStatus = "available" | "held" | "sold";

export type SeatTier = {
  id: string;
  label: string;
  price: number;
  tone?: SeatTone;
};

export type Seat = {
  id: string;
  number: number;
  tierId: string;
  status?: SeatStatus;
};

export type SeatRow = {
  row: string;
  seats: Seat[];
};

export type SeatPickerProps = React.ComponentProps<"div"> & {
  tiers: SeatTier[];
  rows: SeatRow[];
  currencySymbol?: string;
  /** Maximum number of seats per order. @default 6 */
  maxSeats?: number;
  /** Service fee percentage added to the subtotal. @default 12 */
  serviceFeePercent?: number;
  title?: string;
  description?: string;
  onConfirm?: (seats: Seat[], total: number) => void;
};

const TONES: Record<SeatTone, string> = {
  sky: "border-sky-500/40 bg-sky-500/15 text-sky-700 hover:bg-sky-500/25 dark:text-sky-200",
  violet: "border-violet-500/40 bg-violet-500/15 text-violet-700 hover:bg-violet-500/25 dark:text-violet-200",
  amber: "border-amber-500/40 bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-200",
  emerald: "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-200",
  rose: "border-rose-500/40 bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:text-rose-200",
};

const DOTS: Record<SeatTone, string> = {
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
};

const TONE_ORDER: SeatTone[] = ["sky", "violet", "amber", "emerald", "rose"];

function AnimatedMoney({
  value,
  format,
  reduce,
  className,
}: {
  value: number;
  format: (amount: number) => string;
  reduce: boolean;
  className?: string;
}) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) => format(latest));

  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.4, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);

  return <motion.span className={className}>{text}</motion.span>;
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function SeatPicker({
  tiers,
  rows,
  currencySymbol = "$",
  maxSeats = 6,
  serviceFeePercent = 12,
  title = "Choose your seats",
  description = "Pick up to six seats. The hold starts as soon as you select the first one.",
  onConfirm,
  className,
  ...props
}: SeatPickerProps) {
  const reduce = useHydratedReducedMotion();
  const format = React.useMemo(() => {
    const number = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return (amount: number) => `${currencySymbol}${number.format(amount)}`;
  }, [currencySymbol]);

  const tierMap = React.useMemo(() => {
    const map = new Map<string, SeatTier & { tone: SeatTone }>();
    tiers.forEach((tier, index) => {
      map.set(tier.id, {
        ...tier,
        tone: tier.tone ?? TONE_ORDER[index % TONE_ORDER.length] ?? "sky",
      });
    });
    return map;
  }, [tiers]);

  const allSeats = React.useMemo(
    () =>
      rows.flatMap((row) =>
        row.seats.map((seat) => ({ ...seat, row: row.row })),
      ),
    [rows],
  );

  const firstAvailable = allSeats.find((seat) => (seat.status ?? "available") === "available");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [focusedId, setFocusedId] = React.useState<string | null>(firstAvailable?.id ?? null);
  const [highlightTier, setHighlightTier] = React.useState<string | null>(null);
  const [holdLeft, setHoldLeft] = React.useState(HOLD_SECONDS);
  const [confirmation, setConfirmation] = React.useState<{ code: string; total: number; count: number } | null>(null);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const seatRefs = React.useRef(new Map<string, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  React.useEffect(() => {
    if (selected.size === 0) setHoldLeft(HOLD_SECONDS);
  }, [selected.size]);

  React.useEffect(() => {
    if (selected.size === 0 || confirmation) return;
    const timer = window.setInterval(() => {
      setHoldLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [selected.size === 0, confirmation]);

  React.useEffect(() => {
    if (holdLeft !== 0 || selected.size === 0) return;
    setSelected(new Set());
    setNotice("The seat hold expired. Select your seats again.");
  }, [holdLeft, selected.size]);

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3400);
  };

  const selectedSeats = allSeats.filter((seat) => selected.has(seat.id));
  const subtotal = selectedSeats.reduce(
    (sum, seat) => sum + (tierMap.get(seat.tierId)?.price ?? 0),
    0,
  );
  const serviceFee = subtotal * (serviceFeePercent / 100);
  const total = subtotal + serviceFee;

  const toggleSeat = (seat: Seat & { row: string }) => {
    const status = seat.status ?? "available";
    if (status !== "available") return;
    const tier = tierMap.get(seat.tierId);
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(seat.id)) {
        next.delete(seat.id);
        announce(`Row ${seat.row} seat ${seat.number} removed.`);
        return next;
      }
      if (next.size >= maxSeats) {
        announce(`You can select up to ${maxSeats} seats per order.`);
        return current;
      }
      next.add(seat.id);
      announce(
        `Row ${seat.row} seat ${seat.number} added${tier ? `, ${tier.label}` : ""}.`,
      );
      return next;
    });
  };

  const removeSeat = (id: string) => {
    const seat = allSeats.find((entry) => entry.id === id);
    setSelected((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    if (seat) announce(`Row ${seat.row} seat ${seat.number} removed.`);
  };

  const clearAll = () => {
    setSelected(new Set());
    setHighlightTier(null);
    setConfirmation(null);
    announce("Seat selection cleared.");
  };

  const confirm = () => {
    if (selected.size === 0) return;
    const code = `SEAT-${String(selected.size).padStart(2, "0")}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    setConfirmation({ code, total, count: selected.size });
    announce(`${selected.size} seats reserved. Reference ${code}.`);
    onConfirm?.(selectedSeats, total);
  };

  const moveFocus = (
    event: React.KeyboardEvent,
    rowIndex: number,
    seatIndex: number,
  ) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const currentRow = rows[rowIndex];
    if (!currentRow) return;
    let nextRow = rowIndex;
    let nextSeat = seatIndex;
    if (event.key === "ArrowRight") nextSeat = Math.min(seatIndex + 1, currentRow.seats.length - 1);
    else if (event.key === "ArrowLeft") nextSeat = Math.max(seatIndex - 1, 0);
    else if (event.key === "Home") nextSeat = 0;
    else if (event.key === "End") nextSeat = currentRow.seats.length - 1;
    else if (event.key === "ArrowDown") nextRow = Math.min(rowIndex + 1, rows.length - 1);
    else if (event.key === "ArrowUp") nextRow = Math.max(rowIndex - 1, 0);

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const targetRow = rows[nextRow];
      if (!targetRow) return;
      nextSeat = Math.min(seatIndex, targetRow.seats.length - 1);
    }
    const targetSeat = rows[nextRow]?.seats[nextSeat];
    if (!targetSeat) return;
    setFocusedId(targetSeat.id);
    window.requestAnimationFrame(() => seatRefs.current.get(targetSeat.id)?.focus());
  };

  const selectedTotal = selected.size;
  const isFull = selectedTotal >= maxSeats;

  return (
    <div
      data-slot="seat-picker"
      data-selected-count={selectedTotal}
      data-total={total.toFixed(2)}
      className={cn(
        "flex w-full max-w-6xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Ticket className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {tiers.map((tier, index) => {
            const tone = tier.tone ?? TONE_ORDER[index % TONE_ORDER.length] ?? "sky";
            const active = highlightTier === tier.id;
            const available = allSeats.filter(
              (seat) => seat.tierId === tier.id && (seat.status ?? "available") === "available",
            ).length;
            return (
              <button
                key={tier.id}
                type="button"
                aria-pressed={active}
                onClick={() => setHighlightTier(active ? null : tier.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary/40 bg-primary/10 text-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                <span className={cn("size-2 rounded-full", DOTS[tone])} aria-hidden="true" />
                {tier.label}
                <span className="tabular-nums opacity-70">
                  {currencySymbol}
                  {tier.price}
                </span>
                <span className="rounded-full bg-muted px-1 tabular-nums">{available}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_290px] lg:items-start">
        <section className="min-w-0 rounded-xl border border-border bg-background p-3 sm:p-4">
          <div className="mx-auto mb-5 w-3/4 max-w-sm">
            <div className="h-6 rounded-t-[100%] border border-b-0 border-border bg-gradient-to-b from-muted/60 to-transparent" />
            <p className="text-center text-[9px] font-semibold uppercase tracking-[0.35em] text-muted-foreground">
              Stage
            </p>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="mx-auto flex w-max flex-col gap-1.5">
              {rows.map((row, rowIndex) => (
                <div key={row.row} className="flex items-center justify-center gap-1">
                  <span className="w-4 shrink-0 text-right text-[10px] font-medium tabular-nums text-muted-foreground">
                    {row.row}
                  </span>
                  <div className="flex items-center gap-1">
                    {row.seats.map((seat, seatIndex) => {
                      const status = seat.status ?? "available";
                      const tier = tierMap.get(seat.tierId);
                      const tone = tier?.tone ?? "sky";
                      const isSelected = selected.has(seat.id);
                      const dimmed = highlightTier !== null && highlightTier !== seat.tierId;
                      const unavailable = status !== "available";
                      return (
                        <button
                          key={seat.id}
                          ref={(node) => {
                            if (node) seatRefs.current.set(seat.id, node);
                            else seatRefs.current.delete(seat.id);
                          }}
                          type="button"
                          disabled={unavailable}
                          aria-pressed={isSelected}
                          aria-label={`Row ${row.row} seat ${seat.number}, ${tier?.label ?? "Unknown"}, ${format(tier?.price ?? 0)}, ${status}`}
                          tabIndex={focusedId === seat.id ? 0 : -1}
                          title={`${row.row}${seat.number} · ${tier?.label ?? ""} · ${status}`}
                          onFocus={() => setFocusedId(seat.id)}
                          onClick={() => toggleSeat({ ...seat, row: row.row })}
                          onKeyDown={(event) => moveFocus(event, rowIndex, seatIndex)}
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-t-md border text-[9px] font-semibold tabular-nums transition-[background-color,border-color,opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                            isSelected
                              ? "scale-105 border-primary bg-primary text-primary-foreground shadow-sm"
                              : status === "sold"
                                ? "cursor-not-allowed border-transparent bg-muted text-muted-foreground/35 line-through"
                                : status === "held"
                                  ? "cursor-not-allowed border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300"
                                  : TONES[tone],
                            dimmed && !isSelected && !unavailable ? "opacity-35" : "",
                          )}
                        >
                          {seat.number}
                        </button>
                      );
                    })}
                  </div>
                  <span className="w-4 shrink-0 text-[10px] font-medium tabular-nums text-muted-foreground">
                    {row.row}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-muted-foreground/30" aria-hidden="true" />
              Sold
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
              On hold
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              Selected
            </span>
            <span className="hidden sm:inline">Arrow keys move between seats, Space selects.</span>
          </div>
        </section>

        <aside className="space-y-3 rounded-xl border border-border bg-background p-3.5">
          <AnimatePresence mode="wait" initial={false}>
            {confirmation ? (
              <motion.div
                key="confirmation"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold">Seats reserved</h4>
                    <p className="text-[11px] text-muted-foreground">Reference {confirmation.code}</p>
                  </div>
                </div>
                <ul className="space-y-1">
                  {selectedSeats.map((seat) => {
                    const tier = tierMap.get(seat.tierId);
                    return (
                      <li key={seat.id} className="flex items-center justify-between gap-2 text-[11px]">
                        <span>
                          Row {seat.row} · Seat {seat.number}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {tier?.label} {format(tier?.price ?? 0)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center justify-between border-t border-border pt-2 text-sm font-semibold">
                  <span>Total paid</span>
                  <span className="tabular-nums">{format(confirmation.total)}</span>
                </div>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Start over
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="summary"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Your order
                  </h4>
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
                    <Clock3 className="size-3" aria-hidden="true" />
                    {formatClock(holdLeft)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Seats</span>
                  <span className="font-medium tabular-nums">
                    {selectedTotal} / {maxSeats}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  <AnimatePresence initial={false}>
                    {selectedSeats.length === 0 ? (
                      <motion.p
                        key="empty"
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="rounded-md border border-dashed border-border px-2 py-2 text-[10px] text-muted-foreground"
                      >
                        Tap a seat in the map to start the hold.
                      </motion.p>
                    ) : (
                      selectedSeats.map((seat) => (
                        <motion.span
                          key={seat.id}
                          layout={reduce ? false : true}
                          initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                          transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium tabular-nums"
                        >
                          {seat.row}
                          {seat.number}
                          <button
                            type="button"
                            onClick={() => removeSeat(seat.id)}
                            aria-label={`Remove row ${seat.row} seat ${seat.number}`}
                            className="grid size-3.5 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <X className="size-2.5" aria-hidden="true" />
                          </button>
                        </motion.span>
                      ))
                    )}
                  </AnimatePresence>
                </div>

                <dl className="space-y-1 text-[11px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="tabular-nums">
                      <AnimatedMoney value={subtotal} format={format} reduce={reduce} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Service fee ({serviceFeePercent}%)</dt>
                    <dd className="tabular-nums">
                      <AnimatedMoney value={serviceFee} format={format} reduce={reduce} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-border pt-2 text-sm font-semibold">
                    <dt>Total</dt>
                    <dd className="tabular-nums">
                      <AnimatedMoney value={total} format={format} reduce={reduce} />
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={confirm}
                  disabled={selectedTotal === 0}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Reserve {selectedTotal > 0 ? selectedTotal : ""} seats
                </button>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={clearAll}
                    disabled={selectedTotal === 0}
                    className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Clear
                  </button>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-medium",
                      isFull ? "text-amber-600 dark:text-amber-300" : "text-muted-foreground",
                    )}
                  >
                    <Plus className="size-3" aria-hidden="true" />
                    <Minus className="size-3" aria-hidden="true" />
                    {isFull ? "Seat limit reached" : `${maxSeats - selectedTotal} left`}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default SeatPicker;
