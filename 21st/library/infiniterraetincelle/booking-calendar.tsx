"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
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
const DEFAULT_WEEKDAYS = [1, 2, 3, 4, 5];
const DEFAULT_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
];

type View = { year: number; month: number };
type DateParts = { year: number; month: number; day: number };

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function parseKey(key: string): DateParts {
  const [year, month, day] = key.split("-").map(Number);
  return {
    year: year ?? new Date().getFullYear(),
    month: (month ?? 1) - 1,
    day: day ?? 1,
  };
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function addDays(date: DateParts, delta: number): DateParts {
  const next = new Date(date.year, date.month, date.day + delta);
  return {
    year: next.getFullYear(),
    month: next.getMonth(),
    day: next.getDate(),
  };
}

function unavailableDate(
  date: DateParts,
  minDate: string,
  weekdays: number[],
) {
  const key = dateKey(date.year, date.month, date.day);
  if (key < minDate) return true;
  return !weekdays.includes(new Date(date.year, date.month, date.day).getDay());
}

export type BookingCalendarProps = React.ComponentProps<"div"> & {
  /** Card heading. @default "Book a session" */
  title?: string;
  /** Sentence under the heading. */
  description?: string;
  /** Service name shown in the summary. @default "Session" */
  service?: string;
  /** Initial visible month, from 0 to 11. */
  defaultMonth?: number;
  /** Initial visible year. */
  defaultYear?: number;
  /** Pre-selected date as yyyy-mm-dd. */
  defaultDate?: string;
  /** Pre-selected time. */
  defaultTime?: string;
  /** Dates before this ISO date are disabled. @default today */
  minDate?: string;
  /** Highlighted date as yyyy-mm-dd. @default today */
  today?: string;
  /** Weekdays accepting appointments, 0 is Sunday. @default Monday to Friday */
  availableWeekdays?: number[];
  /** Time slots offered each day. */
  slots?: string[];
  /** Booked slots keyed by yyyy-mm-dd. */
  booked?: Record<string, string[]>;
  /** Appointment length in minutes. @default 30 */
  duration?: number;
  /** Disable days whose slots are all booked. @default true */
  disableFullDays?: boolean;
  /** Line under the available times. @default "Times shown in your local time" */
  timezoneNote?: string;
  /** BCP 47 locale used for date labels. @default "en-US" */
  locale?: string;
  /** Called when the selected date changes. */
  onDateChange?: (date: string) => void;
  /** Called when the selected time changes, or is cleared. */
  onTimeChange?: (time: string | null) => void;
  /** Called when the booking is confirmed. */
  onConfirm?: (date: string, time: string) => void;
};

/**
 * An appointment booking card with a keyboard-navigable month grid, animated
 * month and slot transitions, availability and fully-booked markers, a legend,
 * booked-slot handling, a selection summary and an animated confirmation panel.
 * Arrow keys move by day, PageUp and PageDown change month, and the slots
 * behave as a radio group. Fully booked days are removed from the roving focus
 * order unless `disableFullDays` is turned off.
 *
 * @requires react, motion/react, lucide-react
 */
export function BookingCalendar({
  title = "Book a session",
  description,
  service = "Session",
  defaultMonth,
  defaultYear,
  defaultDate,
  defaultTime,
  minDate,
  today,
  availableWeekdays = DEFAULT_WEEKDAYS,
  slots = DEFAULT_SLOTS,
  booked = {},
  duration = 30,
  disableFullDays = true,
  timezoneNote = "Times shown in your local time",
  locale = "en-US",
  onDateChange,
  onTimeChange,
  onConfirm,
  className,
  ...props
}: BookingCalendarProps) {
  const reduce = useHydratedReducedMotion();
  const uid = React.useId().replace(/[^a-zA-Z0-9-]/g, "");
  const parsedDefault = defaultDate ? parseKey(defaultDate) : null;
  const now = new Date();
  const initialView: View = parsedDefault
    ? { year: parsedDefault.year, month: parsedDefault.month }
    : {
        year: defaultYear ?? now.getFullYear(),
        month: defaultMonth ?? now.getMonth(),
      };
  const todayValue = today ?? dateKey(now.getFullYear(), now.getMonth(), now.getDate());
  const minValue = minDate ?? todayValue;

  const isFull = (date: DateParts) => {
    if (!disableFullDays || slots.length === 0) return false;
    const taken = booked[dateKey(date.year, date.month, date.day)] ?? [];
    return slots.every((slot) => taken.includes(slot));
  };

  const unavailable = (date: DateParts) =>
    unavailableDate(date, minValue, availableWeekdays) || isFull(date);

  const firstEnabledDate = (target: View): DateParts => {
    const total = daysInMonth(target.year, target.month);
    for (let day = 1; day <= total; day++) {
      const date = { year: target.year, month: target.month, day };
      if (!unavailable(date)) return date;
    }
    return { year: target.year, month: target.month, day: 1 };
  };

  const lastEnabledDate = (target: View): DateParts => {
    const total = daysInMonth(target.year, target.month);
    for (let day = total; day >= 1; day--) {
      const date = { year: target.year, month: target.month, day };
      if (!unavailable(date)) return date;
    }
    return { year: target.year, month: target.month, day: total };
  };

  const initialSelectedDate =
    parsedDefault && !unavailable(parsedDefault) ? (defaultDate ?? null) : null;
  const initialSelectedTime =
    initialSelectedDate && defaultTime
      ? (booked[initialSelectedDate] ?? []).includes(defaultTime)
        ? null
        : defaultTime
      : null;

  const [view, setView] = React.useState<View>(initialView);
  const [selectedDate, setSelectedDate] = React.useState<string | null>(
    initialSelectedDate,
  );
  const [selectedTime, setSelectedTime] = React.useState<string | null>(
    initialSelectedTime,
  );
  const [focusedKey, setFocusedKey] = React.useState<string>(() => {
    const initial =
      parsedDefault && !unavailable(parsedDefault)
        ? parsedDefault
        : firstEnabledDate(initialView);
    return dateKey(initial.year, initial.month, initial.day);
  });
  const [direction, setDirection] = React.useState(1);
  const [confirmed, setConfirmed] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const dayRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const slotRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingFocus = React.useRef(false);

  const monthFormatter = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale],
  );
  const longFormatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [locale],
  );
  const weekdayLabels = React.useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
          new Date(2024, 0, 7 + index),
        ),
      ),
    [locale],
  );

  React.useEffect(() => {
    if (!pendingFocus.current) return;
    const node = dayRefs.current[focusedKey];
    if (node) node.focus({ preventScroll: true });
    pendingFocus.current = false;
  }, [focusedKey, view]);

  const bookedSlots = selectedDate ? (booked[selectedDate] ?? []) : [];
  const firstEnabledSlot = slots.find((slot) => !bookedSlots.includes(slot));

  const formattedDate = (key: string) => {
    const parts = parseKey(key);
    return longFormatter.format(new Date(parts.year, parts.month, parts.day));
  };

  const focusDate = (date: DateParts) => {
    if (date.year !== view.year || date.month !== view.month) {
      setDirection(
        date.year * 12 + date.month > view.year * 12 + view.month ? 1 : -1,
      );
      setView({ year: date.year, month: date.month });
    }
    setFocusedKey(dateKey(date.year, date.month, date.day));
    pendingFocus.current = true;
  };

  const changeMonth = (delta: number, day?: number) => {
    const target = new Date(view.year, view.month + delta, 1);
    const nextView: View = {
      year: target.getFullYear(),
      month: target.getMonth(),
    };
    setDirection(delta > 0 ? 1 : -1);
    setView(nextView);
    let nextDate: DateParts;
    if (day !== undefined) {
      const clamped = Math.min(day, daysInMonth(nextView.year, nextView.month));
      nextDate = {
        year: nextView.year,
        month: nextView.month,
        day: clamped,
      };
      if (unavailable(nextDate)) {
        nextDate = firstEnabledDate(nextView);
      }
      pendingFocus.current = true;
    } else {
      nextDate = firstEnabledDate(nextView);
      pendingFocus.current = false;
    }
    setFocusedKey(dateKey(nextDate.year, nextDate.month, nextDate.day));
  };

  const selectTime = (value: string | null) => {
    setSelectedTime(value);
    onTimeChange?.(value);
  };

  const selectDate = (date: DateParts) => {
    const key = dateKey(date.year, date.month, date.day);
    setSelectedDate(key);
    selectTime(null);
    setFocusedKey(key);
    onDateChange?.(key);
    setAnnouncement(`Selected ${formattedDate(key)}.`);
  };

  const handleDayKey = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    date: DateParts,
  ) => {
    const step =
      event.key === "ArrowLeft"
        ? -1
        : event.key === "ArrowRight"
          ? 1
          : event.key === "ArrowUp"
            ? -7
            : event.key === "ArrowDown"
              ? 7
              : null;

    if (step !== null) {
      event.preventDefault();
      let candidate = date;
      for (let attempt = 1; attempt <= 62; attempt++) {
        candidate = addDays(date, step * attempt);
        if (!unavailable(candidate)) break;
      }
      if (!unavailable(candidate)) focusDate(candidate);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusDate(firstEnabledDate(view));
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      focusDate(lastEnabledDate(view));
      return;
    }
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      changeMonth(event.key === "PageUp" ? -1 : 1, date.day);
    }
  };

  const handleSlotKey = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    slot: string,
  ) => {
    const enabled = slots.filter((entry) => !bookedSlots.includes(entry));
    if (enabled.length === 0) return;
    const index = enabled.indexOf(slot);
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % enabled.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + enabled.length) % enabled.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = enabled.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const next = enabled[nextIndex];
    if (!next) return;
    selectTime(next);
    window.requestAnimationFrame(() => {
      slotRefs.current[next]?.focus();
    });
  };

  const confirm = () => {
    if (!selectedDate || !selectedTime) return;
    setConfirmed(true);
    onConfirm?.(selectedDate, selectedTime);
    setAnnouncement(
      `Booking confirmed for ${formattedDate(selectedDate)} at ${selectedTime}.`,
    );
  };

  const lead = new Date(view.year, view.month, 1).getDay();
  const total = daysInMonth(view.year, view.month);
  const cells: (DateParts | null)[] = [];
  for (let index = 0; index < lead; index++) cells.push(null);
  for (let day = 1; day <= total; day++) {
    cells.push({ year: view.year, month: view.month, day });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div
      data-slot="booking-calendar"
      data-state={confirmed ? "confirmed" : "selecting"}
      data-view={`${view.year}-${pad(view.month + 1)}`}
      data-selected-date={selectedDate ?? undefined}
      className={cn(
        "flex w-full max-w-2xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-semibold tracking-[-0.01em]">{title}</h3>
          {description ? (
            <p className="text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {duration} min
          </span>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {service}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {confirmed && selectedDate && selectedTime ? (
          <motion.div
            key="confirmed"
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 24 }
            }
            className="flex flex-col items-center gap-4 rounded-xl border bg-muted/20 px-4 py-8 text-center"
            aria-live="polite"
          >
            <motion.span
              initial={reduce ? false : { scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 16, delay: 0.08 }
              }
              className="flex size-14 items-center justify-center rounded-full bg-emerald-500/[0.12] text-emerald-600 dark:text-emerald-400"
            >
              <Check className="size-7" aria-hidden="true" />
            </motion.span>
            <div className="flex flex-col gap-1">
              <h4 className="text-lg font-semibold tracking-[-0.02em]">
                Booking confirmed
              </h4>
              <p className="text-sm text-muted-foreground">
                A confirmation has been sent to your inbox.
              </p>
            </div>
            <dl className="grid w-full max-w-sm gap-2 rounded-lg border bg-background p-3 text-left text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Service</dt>
                <dd className="font-medium">{service}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Date</dt>
                <dd className="font-medium">{formattedDate(selectedDate)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Time</dt>
                <dd className="font-medium tabular-nums">
                  {selectedTime} · {duration} min
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => {
                setConfirmed(false);
                selectTime(null);
                setAnnouncement("Ready for another booking.");
              }}
              className="rounded-lg border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              Book another time
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="selecting"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className="grid gap-5 md:grid-cols-[1.05fr_0.95fr]"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="rounded-md border p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <h4 className="text-sm font-semibold" aria-live="polite">
                  {monthFormatter.format(new Date(view.year, view.month, 1))}
                </h4>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="rounded-md border p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div
                role="grid"
                aria-label={monthFormatter.format(
                  new Date(view.year, view.month, 1),
                )}
                className="flex flex-col gap-1"
              >
                <div role="row" className="grid grid-cols-7 gap-1">
                  {weekdayLabels.map((label) => (
                    <div
                      key={label}
                      role="columnheader"
                      className="py-1 text-center text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
                    >
                      {label.slice(0, 2)}
                    </div>
                  ))}
                </div>

                <motion.div
                  key={`${view.year}-${view.month}`}
                  role="rowgroup"
                  initial={reduce ? false : { opacity: 0, x: direction * 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                  className="flex flex-col gap-1"
                >
                  {Array.from({ length: Math.ceil(cells.length / 7) }).map(
                    (_, weekIndex) => (
                      <div
                        role="row"
                        key={`week-${weekIndex}`}
                        className="grid grid-cols-7 gap-1"
                      >
                        {cells
                          .slice(weekIndex * 7, weekIndex * 7 + 7)
                          .map((date, cellIndex) => {
                            if (!date) {
                              return (
                                <span
                                  key={`blank-${weekIndex}-${cellIndex}`}
                                  role="gridcell"
                                  aria-hidden="true"
                                />
                              );
                            }
                            const key = dateKey(
                              date.year,
                              date.month,
                              date.day,
                            );
                            const closed = unavailableDate(
                              date,
                              minValue,
                              availableWeekdays,
                            );
                            const full = !closed && isFull(date);
                            const disabled = closed || full;
                            const selected = selectedDate === key;
                            const isToday = todayValue === key;

                            return (
                              <button
                                key={key}
                                ref={(node) => {
                                  dayRefs.current[key] = node;
                                }}
                                type="button"
                                role="gridcell"
                                disabled={disabled}
                                tabIndex={focusedKey === key ? 0 : -1}
                                aria-selected={selected}
                                aria-current={isToday ? "date" : undefined}
                                aria-label={`${formattedDate(key)}${full ? ", fully booked" : ""}`}
                                onFocus={() => setFocusedKey(key)}
                                onClick={() => selectDate(date)}
                                onKeyDown={(event) =>
                                  handleDayKey(event, date)
                                }
                                className={cn(
                                  "relative flex h-9 items-center justify-center rounded-lg text-sm transition-colors",
                                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                                  disabled &&
                                    "cursor-not-allowed text-muted-foreground/40",
                                  !disabled &&
                                    !selected &&
                                    "text-foreground hover:bg-muted",
                                  !selected &&
                                    isToday &&
                                    "ring-1 ring-inset ring-primary/40",
                                )}
                              >
                                {selected ? (
                                  <motion.span
                                    layoutId={`booking-day-${uid}`}
                                    className="absolute inset-0 rounded-lg bg-primary"
                                    transition={
                                      reduce
                                        ? { duration: 0 }
                                        : {
                                            type: "spring",
                                            stiffness: 480,
                                            damping: 38,
                                          }
                                    }
                                  />
                                ) : null}
                                <span
                                  className={cn(
                                    "relative z-10 tabular-nums",
                                    selected && "font-medium text-primary-foreground",
                                  )}
                                >
                                  {date.day}
                                </span>
                                {!closed && !selected ? (
                                  <span
                                    className={cn(
                                      "absolute bottom-1 size-1 rounded-full",
                                      full
                                        ? "bg-muted-foreground/40"
                                        : "bg-primary/60",
                                    )}
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </button>
                            );
                          })}
                      </div>
                    ),
                  )}
                </motion.div>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span
                    className="size-1.5 rounded-full bg-primary/60"
                    aria-hidden="true"
                  />
                  Open
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="size-1.5 rounded-full bg-muted-foreground/40"
                    aria-hidden="true"
                  />
                  Fully booked
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="size-2 rounded-sm ring-1 ring-inset ring-primary/40"
                    aria-hidden="true"
                  />
                  Today
                </span>
              </div>
            </div>

            <div className="flex min-h-56 flex-col gap-3 border-t pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
              <div className="flex flex-col gap-0.5">
                <h4 className="text-sm font-semibold">Available times</h4>
                <p className="text-xs text-muted-foreground">
                  {selectedDate
                    ? formattedDate(selectedDate)
                    : "Choose a date to see open slots."}
                </p>
              </div>

              {!selectedDate ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-8 text-center">
                  <CalendarDays
                    className="size-5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p className="text-xs text-muted-foreground">
                    Pick a day from the calendar.
                  </p>
                </div>
              ) : slots.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed px-3 py-8 text-center text-xs text-muted-foreground">
                  No times are offered on this day.
                </div>
              ) : (
                <motion.div
                  key={selectedDate}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                  role="radiogroup"
                  aria-label={`Times on ${formattedDate(selectedDate)}`}
                  className="grid grid-cols-2 gap-2"
                >
                  {slots.map((slot) => {
                    const taken = bookedSlots.includes(slot);
                    const active = selectedTime === slot;
                    const focusable = active
                      ? true
                      : !selectedTime && slot === firstEnabledSlot;
                    return (
                      <button
                        key={slot}
                        ref={(node) => {
                          slotRefs.current[slot] = node;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={taken ? `${slot}, booked` : slot}
                        disabled={taken}
                        tabIndex={focusable ? 0 : -1}
                        onClick={() => selectTime(slot)}
                        onKeyDown={(event) => handleSlotKey(event, slot)}
                        className={cn(
                          "rounded-lg border px-2 py-2 text-sm font-medium tabular-nums transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                          taken &&
                            "cursor-not-allowed border-dashed text-muted-foreground/50 line-through",
                          !taken &&
                            !active &&
                            "text-foreground hover:bg-muted",
                          active &&
                            "border-primary bg-primary text-primary-foreground",
                        )}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </motion.div>
              )}

              <p className="mt-auto text-[11px] text-muted-foreground">
                {timezoneNote}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!confirmed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <div className="flex min-w-0 flex-col gap-0.5 text-sm">
            <span className="text-xs text-muted-foreground">Selected</span>
            <span className="truncate font-medium">
              {selectedDate ? formattedDate(selectedDate) : "No date yet"}
              {selectedTime ? ` · ${selectedTime}` : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={confirm}
            disabled={!selectedDate || !selectedTime}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-40"
          >
            Confirm booking
            <Check className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default BookingCalendar;
