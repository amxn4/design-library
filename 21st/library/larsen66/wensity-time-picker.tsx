"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { IconClock } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export type TimePickerSize = "sm" | "md" | "lg";
export type TimePickerVariant = "field" | "inline";
export type TimePickerHourCycle = 12 | 24;

export interface TimePickerProps {
  /** Controlled value in 24 hour form: "HH:mm", or "HH:mm:ss" with `seconds`. `null` is empty. */
  value?: string | null;
  /** Uncontrolled starting value, same form as `value`. */
  defaultValue?: string;
  /** Fires with the 24 hour string, or `null` while any part is still empty. */
  onValueChange?: (value: string | null) => void;
  /** 12 shows an AM/PM part, 24 runs 00 to 23. The value is 24 hour either way. */
  hourCycle?: TimePickerHourCycle;
  /** Adds a seconds part. */
  seconds?: boolean;
  /** Minutes between options in the list and per arrow key press. Typing takes any minute. */
  minuteStep?: number;
  /** Seconds between options in the list and per arrow key press. */
  secondStep?: number;
  /** Earliest time, "HH:mm". Earlier options are disabled and typed times snap up on blur. */
  min?: string;
  /** Latest time, "HH:mm". Later options are disabled and typed times snap down on blur. */
  max?: string;
  /** `field` is a typeable field with a popover list, `inline` is the list on its own. */
  variant?: TimePickerVariant;
  size?: TimePickerSize;
  /** Rolls each digit up or down as the value changes. */
  rolling?: boolean;
  /** Controlled popover state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Submits the 24 hour string with a form through a hidden input. */
  name?: string;
  id?: string;
  fullWidth?: boolean;
  /** Accessible name for the clock button. */
  openLabel?: string;
  "aria-label"?: string;
  className?: string;
  popupClassName?: string;
}

/* ─── Time maths ───────────────────────────────────────────── */

type Period = "AM" | "PM";
type NumericPart = "hour" | "minute" | "second";
type PartKind = NumericPart | "period";

/** What the field shows. `hour` is the displayed hour: 1 to 12, or 0 to 23. */
type Parts = {
  hour: number | null;
  minute: number | null;
  second: number | null;
  period: Period | null;
};

const EMPTY: Parts = { hour: null, minute: null, second: null, period: null };
const DAY_END = 24 * 3600 - 1;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** Seconds since midnight, or null when the string is not a time. */
function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = match[3] ? Number(match[3]) : 0;
  if (h > 23 || m > 59 || s > 59) return null;
  return h * 3600 + m * 60 + s;
}

function formatTime(total: number, withSeconds: boolean) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const base = `${pad(h)}:${pad(m)}`;
  return withSeconds ? `${base}:${pad(total % 60)}` : base;
}

function displayHour(h24: number, cycle: TimePickerHourCycle) {
  if (cycle === 24) return { hour: h24, period: null };
  return { hour: h24 % 12 || 12, period: (h24 < 12 ? "AM" : "PM") as Period };
}

function hour24(parts: Parts, cycle: TimePickerHourCycle): number | null {
  if (parts.hour == null) return null;
  if (cycle === 24) return parts.hour;
  if (parts.period == null) return null;
  return (parts.hour % 12) + (parts.period === "PM" ? 12 : 0);
}

function partsFromSeconds(
  total: number | null,
  cycle: TimePickerHourCycle,
  withSeconds: boolean,
): Parts {
  if (total == null) return EMPTY;
  return {
    ...displayHour(Math.floor(total / 3600), cycle),
    minute: Math.floor((total % 3600) / 60),
    second: withSeconds ? total % 60 : null,
  };
}

/** Seconds since midnight once every shown part is filled. */
function secondsFromParts(
  parts: Parts,
  cycle: TimePickerHourCycle,
  withSeconds: boolean,
): number | null {
  const h = hour24(parts, cycle);
  if (h == null || parts.minute == null) return null;
  if (withSeconds && parts.second == null) return null;
  return h * 3600 + parts.minute * 60 + (withSeconds ? (parts.second ?? 0) : 0);
}

function cleanStep(step: number) {
  return Number.isFinite(step) ? Math.min(30, Math.max(1, Math.floor(step))) : 1;
}

/** 0 to 59 in steps, keeping an off-step current value in the list. */
function steppedOptions(step: number, current: number | null) {
  const list: number[] = [];
  for (let value = 0; value < 60; value += step) list.push(value);
  if (current != null && !list.includes(current)) {
    list.push(current);
    list.sort((a, b) => a - b);
  }
  return list;
}

function stepPart(current: number | null, dir: 1 | -1, lo: number, hi: number, step: number) {
  const last = lo + Math.floor((hi - lo) / step) * step;
  if (current == null) return dir > 0 ? lo : last;
  const next =
    dir > 0
      ? Math.floor(current / step) * step + step
      : Math.ceil(current / step) * step - step;
  if (next > hi) return lo;
  if (next < lo) return last;
  return next;
}

/* ─── Styles ───────────────────────────────────────────────── */

// Motion tiers shared by every primitive. No bounce anywhere.
const SPRING = {
  fast: { type: "spring", duration: 0.08, bounce: 0 },
  moderate: { type: "spring", duration: 0.16, bounce: 0 },
  slow: { type: "spring", duration: 0.24, bounce: 0 },
} as const;

const FIELD_HEIGHT: Record<TimePickerSize, string> = {
  sm: "h-[var(--primitive-control-height-sm)]",
  md: "h-[var(--primitive-control-height-md)]",
  lg: "h-[var(--primitive-control-height-lg)]",
};

// The clock button sits 3px inside the field rim.
const BUTTON_SIZE: Record<TimePickerSize, string> = {
  sm: "size-[calc(var(--primitive-control-height-sm)-8px)]",
  md: "size-[calc(var(--primitive-control-height-md)-8px)]",
  lg: "size-[calc(var(--primitive-control-height-lg)-8px)]",
};

const ICON_SIZE: Record<TimePickerSize, number> = { sm: 14, md: 15, lg: 17 };

const TEXT_SIZE: Record<TimePickerSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-[15px]",
};

const FIELD_PAD: Record<TimePickerSize, string> = {
  sm: "pl-1.5",
  md: "pl-2",
  lg: "pl-2.5",
};

const OPTION_SIZE: Record<TimePickerSize, string> = {
  sm: "h-7 w-11 text-xs",
  md: "h-8 w-12 text-[13px]",
  lg: "h-9 w-14 text-sm",
};

// Six and a half rows tall, so the cut-off row says the list scrolls.
const COLUMN_HEIGHT: Record<TimePickerSize, string> = {
  sm: "max-h-[194px]",
  md: "max-h-[220px]",
  lg: "max-h-[246px]",
};

const fieldClass = cn(
  "relative isolate inline-flex items-center justify-between gap-2 pr-[3px]",
  // Face, rim, lit top edge and depth come from data-surface="field".
  "rounded-[var(--primitive-radius-control)]",
  "transition-[box-shadow] duration-[var(--primitive-motion-fast)] ease-[var(--primitive-ease)]",
  "motion-reduce:transition-none",
);

const fieldFocus = cn(
  "has-[[role=spinbutton]:focus]:ring-2 has-[[role=spinbutton]:focus]:ring-[var(--primitive-ring)]",
  "has-[[role=spinbutton]:focus]:ring-offset-2 has-[[role=spinbutton]:focus]:ring-offset-[var(--background)]",
);

const fieldError = cn(
  "[--surface-rim:var(--primitive-destructive-border)] [--surface-rim-top:var(--primitive-destructive-border)]",
  "has-[[role=spinbutton]:focus]:ring-2 has-[[role=spinbutton]:focus]:ring-[color-mix(in_srgb,var(--primitive-destructive)_45%,transparent)]",
  "has-[[role=spinbutton]:focus]:ring-offset-2 has-[[role=spinbutton]:focus]:ring-offset-[var(--background)]",
);

const segmentClass = cn(
  "relative inline-flex h-[1.7em] min-w-[calc(2ch+8px)] items-center justify-center px-1",
  "rounded-[calc(var(--primitive-radius-control)-4px)] font-medium tabular-nums",
  "cursor-text select-none outline-none",
  "transition-[background-color] duration-[var(--primitive-motion-fast)] ease-[var(--primitive-ease)]",
  "focus:bg-[var(--primitive-surface-selected)]",
  "motion-reduce:transition-none",
  // 16px on touch screens, matching the other fields.
  "pointer-coarse:text-base",
);

const triggerClass = cn(
  "grid shrink-0 place-items-center select-none touch-manipulation",
  // Painted by data-surface="flat": no face, a tint on hover and press.
  "rounded-[calc(var(--primitive-radius-control)-3px)] text-[var(--muted-foreground)]",
  "transition-[color,background-color] duration-[var(--primitive-motion-fast)] ease-[var(--primitive-ease)]",
  "hover:text-[var(--foreground)] data-[popup-open]:text-[var(--foreground)]",
  "data-[popup-open]:[--surface-tint:var(--primitive-tint-press)]",
  "motion-reduce:transition-none",
  "outline-none focus-visible:ring-2 focus-visible:ring-[var(--primitive-ring)]",
  "disabled:cursor-not-allowed disabled:hover:text-[var(--muted-foreground)]",
);

const popupClass = cn(
  "rounded-[var(--primitive-radius-popup)] p-1.5 text-[var(--foreground)]",
  "origin-[var(--transform-origin)] transform-gpu outline-none",
  "transition-[opacity,scale] duration-[var(--primitive-motion-fast)] ease-[var(--primitive-ease,cubic-bezier(0.23,1,0.32,1))]",
  "data-[ending-style]:duration-[var(--primitive-motion-fast-exit)]",
  "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
  "data-[starting-style]:scale-[0.96] data-[ending-style]:scale-[0.96]",
  "motion-reduce:transition-none motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
);

const columnClass = cn(
  "relative flex flex-col gap-0.5 overflow-y-auto overscroll-contain outline-none",
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
);

const optionClass = cn(
  "grid shrink-0 place-items-center font-medium tabular-nums select-none touch-manipulation",
  // flat when idle, fill when selected: the role paints face, rim and hover.
  "rounded-[var(--primitive-radius-item)] text-[var(--muted-foreground)]",
  "transition-[color] duration-[var(--primitive-motion-fast)] ease-[var(--primitive-ease)]",
  "hover:text-[var(--foreground)]",
  "aria-selected:text-[var(--primitive-control-solid-foreground)] aria-selected:hover:text-[var(--primitive-control-solid-foreground)]",
  "motion-reduce:transition-none",
  "outline-none focus-visible:ring-2 focus-visible:ring-[var(--primitive-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--background)]",
  "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-[var(--muted-foreground)]",
);

/* ─── Rolling digits ───────────────────────────────────────── */

function RollingUnit({
  text,
  direction,
}: {
  text: string;
  direction: number;
}) {
  return (
    <span className="relative inline-flex h-[1lh] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]">
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={text}
          custom={direction}
          variants={{
            enter: (dir: number) => ({
              transform: dir >= 0 ? "translateY(100%)" : "translateY(-100%)",
              opacity: 0,
            }),
            center: { transform: "translateY(0%)", opacity: 1 },
            exit: (dir: number) => ({
              transform: dir >= 0 ? "translateY(-100%)" : "translateY(100%)",
              opacity: 0,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={SPRING.moderate}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ─── Option column ────────────────────────────────────────── */

type ColumnOption<T> = { value: T; text: string; disabled: boolean };

function OptionColumn<T extends string | number>({
  label,
  options,
  selected,
  onPick,
  onMove,
  onAdvance,
  size,
  locked,
  reduceMotion,
}: {
  label: string;
  options: ColumnOption<T>[];
  selected: T | null;
  onPick: (value: T) => void;
  /** Left and right arrows walk between columns. */
  onMove: (from: HTMLElement, dir: 1 | -1) => void;
  /** Enter picks, then steps to the next column or closes on the last. */
  onAdvance: (from: HTMLElement) => void;
  size: TimePickerSize;
  locked: boolean;
  reduceMotion: boolean;
}) {
  const listRef = React.useRef<HTMLDivElement>(null);
  const settled = React.useRef(false);
  // Rows fade out at an edge only while more rows sit past it.
  const [fade, setFade] = React.useState({ top: false, bottom: false });

  const measureFade = React.useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const top = list.scrollTop > 1;
    const bottom = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
    setFade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, []);

  // Centre the selected row: at once when the list appears, eased after that.
  React.useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !row) return;
    const top = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
    list.scrollTo({ top, behavior: settled.current && !reduceMotion ? "smooth" : "auto" });
  }, [selected, reduceMotion]);

  React.useEffect(() => {
    measureFade();
  }, [measureFade, options.length]);

  React.useEffect(() => {
    settled.current = true;
    return () => {
      settled.current = false;
    };
  }, []);

  const selectedOption = options.find((option) => option.value === selected);
  const tabStop =
    selectedOption && !selectedOption.disabled
      ? selectedOption.value
      : options.find((option) => !option.disabled)?.value;

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const list = event.currentTarget;
    const rows = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)'),
    );
    const index = rows.indexOf(event.target as HTMLButtonElement);
    let target: HTMLButtonElement | undefined;
    switch (event.key) {
      case "ArrowDown":
        target = rows[Math.min(rows.length - 1, index + 1)];
        break;
      case "ArrowUp":
        target = rows[Math.max(0, index - 1)];
        break;
      case "Home":
        target = rows[0];
        break;
      case "End":
        target = rows[rows.length - 1];
        break;
      case "ArrowRight":
        event.preventDefault();
        onMove(list, 1);
        return;
      case "ArrowLeft":
        event.preventDefault();
        onMove(list, -1);
        return;
      case "Enter":
        event.preventDefault();
        if (index >= 0) rows[index].click();
        onAdvance(list);
        return;
      default:
        return;
    }
    event.preventDefault();
    target?.focus();
  }

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      data-slot="time-picker-column"
      onKeyDown={handleKeyDown}
      onScroll={measureFade}
      style={
        fade.top || fade.bottom
          ? {
              maskImage: `linear-gradient(to bottom, ${fade.top ? "transparent" : "#000"}, #000 22px, #000 calc(100% - 22px), ${fade.bottom ? "transparent" : "#000"})`,
            }
          : undefined
      }
      className={cn(columnClass, COLUMN_HEIGHT[size])}
    >
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={isSelected}
            data-surface={isSelected ? "fill" : "flat"}
            tabIndex={option.value === tabStop ? 0 : -1}
            disabled={option.disabled || locked}
            onClick={() => onPick(option.value)}
            className={cn(optionClass, OPTION_SIZE[size])}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}

/* ─── <TimePicker> ─────────────────────────────────────────── */

const PART_LABEL: Record<PartKind, string> = {
  hour: "Hours",
  minute: "Minutes",
  second: "Seconds",
  period: "AM or PM",
};

export const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      hourCycle = 12,
      seconds = false,
      minuteStep = 5,
      secondStep = 5,
      min,
      max,
      variant = "field",
      size = "md",
      rolling = true,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      label,
      hint,
      error,
      disabled = false,
      readOnly = false,
      required,
      name,
      id,
      fullWidth = false,
      openLabel = "Choose time",
      "aria-label": ariaLabel,
      className,
      popupClassName,
    },
    ref,
  ) => {
    const reduceMotion = useReducedMotion() ?? false;
    const reactId = React.useId();
    const baseId = id ?? `wensity-time-${reactId}`;
    const labelId = label ? `${baseId}-label` : undefined;
    const hintId = hint ? `${baseId}-hint` : undefined;
    const errorId = error ? `${baseId}-error` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

    const locked = disabled || readOnly;
    const minuteJump = cleanStep(minuteStep);
    const secondJump = cleanStep(secondStep);
    const minSeconds = parseTime(min) ?? 0;
    const maxSeconds = parseTime(max) ?? DAY_END;

    const isControlled = valueProp !== undefined;
    const external = isControlled ? parseTime(valueProp) : null;

    const [parts, setParts] = React.useState<Parts>(() =>
      partsFromSeconds(
        parseTime(isControlled ? valueProp : defaultValue),
        hourCycle,
        seconds,
      ),
    );
    const [shape, setShape] = React.useState({ hourCycle, seconds });
    // +1 rolls digits up, -1 rolls them down.
    const [direction, setDirection] = React.useState(1);

    // Keep the parts in step with the props during render: a new hour cycle
    // or seconds setting re-expresses the same time, and a controlled value
    // that disagrees with the parts wins.
    let synced = parts;
    if (shape.hourCycle !== hourCycle || shape.seconds !== seconds) {
      const h = hour24(parts, shape.hourCycle);
      synced = {
        ...parts,
        ...(h == null ? { hour: null, period: null } : displayHour(h, hourCycle)),
        second: seconds ? (parts.second ?? (parts.minute != null ? 0 : null)) : null,
      };
      setShape({ hourCycle, seconds });
    }
    if (isControlled) {
      const shown = secondsFromParts(synced, hourCycle, seconds);
      const wanted = external == null ? null : seconds ? external : external - (external % 60);
      if (shown !== wanted) synced = partsFromSeconds(wanted, hourCycle, seconds);
    }
    if (synced !== parts) setParts(synced);

    const current = secondsFromParts(synced, hourCycle, seconds);
    const currentValue = current == null ? null : formatTime(current, seconds);

    const [openInner, setOpenInner] = React.useState(defaultOpen);
    const open = (openProp ?? openInner) && !locked;
    const setOpen = React.useCallback(
      (next: boolean) => {
        if (openProp === undefined) setOpenInner(next);
        onOpenChange?.(next);
      },
      [openProp, onOpenChange],
    );

    const update = (next: Parts, dir: number) => {
      setDirection(dir);
      setParts(next);
      const total = secondsFromParts(next, hourCycle, seconds);
      const nextValue = total == null ? null : formatTime(total, seconds);
      if (nextValue !== currentValue) onValueChange?.(nextValue);
    };

    /* ── Field: typing and arrow keys ── */

    const fieldRef = React.useRef<HTMLDivElement | null>(null);
    const typed = React.useRef("");
    const lastPointer = React.useRef("mouse");

    const kinds: PartKind[] = ["hour", "minute"];
    if (seconds) kinds.push("second");
    if (hourCycle === 12) kinds.push("period");

    const focusPart = (kind: PartKind | undefined) => {
      if (!kind) return;
      fieldRef.current
        ?.querySelector<HTMLElement>(`[data-part="${kind}"]`)
        ?.focus();
    };
    const sibling = (kind: PartKind, dir: 1 | -1) => kinds[kinds.indexOf(kind) + dir];

    const bounds = (kind: NumericPart) => {
      if (kind !== "hour") return { lo: 0, hi: 59, step: kind === "minute" ? minuteJump : secondJump };
      return hourCycle === 12 ? { lo: 1, hi: 12, step: 1 } : { lo: 0, hi: 23, step: 1 };
    };

    const typeDigit = (kind: NumericPart, digit: string) => {
      const { lo, hi } = bounds(kind);
      let buffer = typed.current + digit;
      let next = Number(buffer);
      if (buffer.length > 2 || next > hi) {
        buffer = digit;
        next = Number(digit);
      }
      typed.current = buffer;
      if (next < lo) {
        // A leading zero on a 12 hour clock: wait for the next digit, and
        // read "00" as twelve.
        if (buffer.length < 2) return;
        next = hi;
      }
      update({ ...synced, [kind]: next }, 1);
      if (buffer.length >= 2 || next * 10 > hi) {
        typed.current = "";
        focusPart(sibling(kind, 1));
      }
    };

    const handlePartKeyDown = (kind: PartKind, event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key;

      if (key === "ArrowLeft" || key === "ArrowRight") {
        event.preventDefault();
        typed.current = "";
        focusPart(sibling(kind, key === "ArrowRight" ? 1 : -1));
        return;
      }
      if (locked) return;

      if (key === "ArrowUp" || key === "ArrowDown") {
        event.preventDefault();
        typed.current = "";
        const dir = key === "ArrowUp" ? 1 : -1;
        if (kind === "period") {
          const next: Period =
            synced.period == null ? (dir > 0 ? "AM" : "PM") : synced.period === "AM" ? "PM" : "AM";
          update({ ...synced, period: next }, dir);
        } else {
          const { lo, hi, step } = bounds(kind);
          update({ ...synced, [kind]: stepPart(synced[kind], dir, lo, hi, step) }, dir);
        }
        return;
      }

      if (key === "Backspace" || key === "Delete") {
        event.preventDefault();
        typed.current = "";
        if (synced[kind] == null) {
          if (key === "Backspace") focusPart(sibling(kind, -1));
        } else {
          update({ ...synced, [kind]: null }, -1);
        }
        return;
      }

      if (kind === "period") {
        const letter = key.toLowerCase();
        if (letter === "a" || letter === "p") {
          event.preventDefault();
          const next: Period = letter === "a" ? "AM" : "PM";
          if (next !== synced.period) update({ ...synced, period: next }, next === "PM" ? 1 : -1);
        }
        return;
      }

      if (key === "Home" || key === "End") {
        event.preventDefault();
        typed.current = "";
        const { lo, hi } = bounds(kind);
        update({ ...synced, [kind]: key === "Home" ? lo : hi }, key === "Home" ? -1 : 1);
        return;
      }
      if (key === ":" || key === ".") {
        event.preventDefault();
        typed.current = "";
        focusPart(sibling(kind, 1));
        return;
      }
      if (key.length === 1 && key >= "0" && key <= "9") {
        event.preventDefault();
        typeDigit(kind, key);
      }
    };

    // Leaving the field snaps a finished time back inside min and max.
    const handleFieldBlur = (event: React.FocusEvent<HTMLDivElement>) => {
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      typed.current = "";
      if (current == null || locked) return;
      const clamped = Math.min(maxSeconds, Math.max(minSeconds, current));
      if (clamped !== current) {
        update(partsFromSeconds(clamped, hourCycle, seconds), clamped > current ? 1 : -1);
      }
    };

    /* ── List: picking from the columns ── */

    const pick = (change: Partial<Parts>) => {
      // One pick is enough for a full time: empty parts start at the top.
      const filled: Parts = {
        hour: synced.hour ?? (hourCycle === 12 ? 12 : 0),
        minute: synced.minute ?? 0,
        second: seconds ? (synced.second ?? 0) : null,
        period: hourCycle === 12 ? (synced.period ?? "AM") : null,
        ...change,
      };
      const total = secondsFromParts(filled, hourCycle, seconds) ?? 0;
      const clamped = Math.min(maxSeconds, Math.max(minSeconds, total));
      const next = clamped === total ? filled : partsFromSeconds(clamped, hourCycle, seconds);
      update(next, current == null || clamped >= current ? 1 : -1);
    };

    const within = (from: number, to: number) => to >= minSeconds && from <= maxSeconds;
    const shownHour24 = hour24(synced, hourCycle);

    const hourOptions: ColumnOption<number>[] = (
      hourCycle === 12
        ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
        : Array.from({ length: 24 }, (_, index) => index)
    ).map((value) => {
      const candidates =
        hourCycle === 24
          ? [value]
          : synced.period == null
            ? [value % 12, (value % 12) + 12]
            : [(value % 12) + (synced.period === "PM" ? 12 : 0)];
      return {
        value,
        text: pad(value),
        disabled: !candidates.some((h) => within(h * 3600, h * 3600 + 3599)),
      };
    });

    const minuteOptions: ColumnOption<number>[] = steppedOptions(minuteJump, synced.minute).map(
      (value) => {
        const from = (shownHour24 ?? 0) * 3600 + value * 60;
        return {
          value,
          text: pad(value),
          disabled: shownHour24 != null && !within(from, from + 59),
        };
      },
    );

    const secondOptions: ColumnOption<number>[] = steppedOptions(secondJump, synced.second).map(
      (value) => {
        const at = (shownHour24 ?? 0) * 3600 + (synced.minute ?? 0) * 60 + value;
        return {
          value,
          text: pad(value),
          disabled: shownHour24 != null && synced.minute != null && !within(at, at),
        };
      },
    );

    const periodOptions: ColumnOption<Period>[] = [
      { value: "AM", text: "AM", disabled: !within(0, 12 * 3600 - 1) },
      { value: "PM", text: "PM", disabled: !within(12 * 3600, DAY_END) },
    ];

    const moveColumn = (from: HTMLElement, dir: 1 | -1) => {
      const columns = Array.from(
        from.parentElement?.querySelectorAll<HTMLElement>('[role="listbox"]') ?? [],
      );
      columns[columns.indexOf(from) + dir]
        ?.querySelector<HTMLElement>('[tabindex="0"]')
        ?.focus();
    };

    const advanceColumn = (from: HTMLElement) => {
      const columns = Array.from(
        from.parentElement?.querySelectorAll<HTMLElement>('[role="listbox"]') ?? [],
      );
      const next = columns[columns.indexOf(from) + 1];
      if (next) next.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      else if (variant === "field") setOpen(false);
    };

    const columnProps = {
      onMove: moveColumn,
      onAdvance: advanceColumn,
      size,
      locked,
      reduceMotion,
    };

    const columns = (
      <div className="flex gap-1" data-slot="time-picker-columns">
        <OptionColumn
          label={PART_LABEL.hour}
          options={hourOptions}
          selected={synced.hour}
          onPick={(hour) => pick({ hour })}
          {...columnProps}
        />
        <OptionColumn
          label={PART_LABEL.minute}
          options={minuteOptions}
          selected={synced.minute}
          onPick={(minute) => pick({ minute })}
          {...columnProps}
        />
        {seconds ? (
          <OptionColumn
            label={PART_LABEL.second}
            options={secondOptions}
            selected={synced.second}
            onPick={(second) => pick({ second })}
            {...columnProps}
          />
        ) : null}
        {hourCycle === 12 ? (
          <OptionColumn
            label={PART_LABEL.period}
            options={periodOptions}
            selected={synced.period}
            onPick={(period) => pick({ period })}
            {...columnProps}
          />
        ) : null}
      </div>
    );

    /* ── Render ── */

    const renderPart = (kind: PartKind) => {
      const raw = synced[kind];
      const text = raw == null ? "--" : typeof raw === "number" ? pad(raw) : raw;
      const numeric = kind === "period" ? null : bounds(kind);
      const roll = rolling && !reduceMotion && raw != null;
      // Digits roll one at a time, AM and PM roll as a word.
      const units = kind === "period" ? [text] : Array.from(text);

      return (
        <div
          key={kind}
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          data-part={kind}
          aria-label={PART_LABEL[kind]}
          aria-valuenow={typeof raw === "number" ? raw : raw == null ? undefined : raw === "AM" ? 0 : 1}
          aria-valuetext={raw == null ? "Empty" : text}
          aria-valuemin={numeric ? numeric.lo : 0}
          aria-valuemax={numeric ? numeric.hi : 1}
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onKeyDown={(event) => handlePartKeyDown(kind, event)}
          onFocus={() => {
            typed.current = "";
          }}
          className={cn(
            segmentClass,
            // Wide enough for AM and PM, so filling it in never moves the clock.
            kind === "period" && "min-w-[calc(3ch+8px)]",
            raw == null
              ? "font-normal text-[var(--primitive-text-placeholder)]"
              : readOnly
                ? "text-[var(--muted-foreground)]"
                : "text-[var(--foreground)]",
            disabled && "cursor-not-allowed",
          )}
        >
          {roll
            ? units.map((unit, index) => (
                <RollingUnit key={index} text={unit} direction={direction} />
              ))
            : text}
        </div>
      );
    };

    const field = (
      <div
        ref={(node) => {
          fieldRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="group"
        id={baseId}
        aria-labelledby={labelId}
        aria-label={label ? undefined : ariaLabel}
        data-surface="field"
        data-slot="time-picker"
        data-disabled={disabled ? "" : undefined}
        onBlur={handleFieldBlur}
        onPointerDown={(event) => {
          lastPointer.current = event.pointerType;
        }}
        onMouseDown={(event) => {
          // A press on the padding lands on the first part.
          if (event.target === event.currentTarget && !disabled) {
            event.preventDefault();
            focusPart("hour");
          }
        }}
        onClick={(event) => {
          // No hardware keys on touch, so a tap on the time opens the list.
          const onPart = (event.target as HTMLElement).closest("[data-part]");
          if (onPart && lastPointer.current === "touch" && !locked && !open) setOpen(true);
        }}
        className={cn(
          fieldClass,
          FIELD_HEIGHT[size],
          FIELD_PAD[size],
          TEXT_SIZE[size],
          fullWidth ? "flex w-full" : "w-fit",
          !disabled && (error ? fieldError : fieldFocus),
          disabled && "cursor-not-allowed opacity-45",
          readOnly && "[--surface-face:var(--muted)]",
        )}
      >
        <div className="flex items-center">
          {kinds.map((kind, index) => (
            <React.Fragment key={kind}>
              {index > 0 && kind !== "period" ? (
                <span aria-hidden="true" className="text-[var(--muted-foreground)]">
                  :
                </span>
              ) : null}
              {renderPart(kind)}
            </React.Fragment>
          ))}
        </div>

        <Popover.Trigger
          data-surface="flat"
          data-slot="time-picker-trigger"
          aria-label={openLabel}
          disabled={locked}
          className={cn(triggerClass, BUTTON_SIZE[size])}
        >
          <IconClock size={ICON_SIZE[size]} stroke={1.75} aria-hidden="true" />
        </Popover.Trigger>
      </div>
    );

    return (
      <div
        data-wensity-primitive=""
        className={cn("flex flex-col gap-2", fullWidth ? "w-full" : "w-fit", className)}
      >
        {label ? (
          <span
            id={labelId}
            onClick={() => {
              if (variant === "field" && !disabled) focusPart("hour");
            }}
            className="w-fit text-[13px] font-medium leading-none tracking-[-0.01em] text-[var(--foreground)]"
          >
            {label}
          </span>
        ) : null}

        {variant === "inline" ? (
          <div
            ref={ref}
            role="group"
            id={baseId}
            aria-labelledby={labelId}
            aria-label={label ? undefined : ariaLabel}
            aria-describedby={describedBy}
            data-surface="frame"
            data-slot="time-picker"
            data-disabled={disabled ? "" : undefined}
            className={cn(
              "w-fit rounded-[var(--primitive-radius-popup)] p-1.5",
              error &&
                "[--surface-rim:var(--primitive-destructive-border)] [--surface-rim-top:var(--primitive-destructive-border)]",
              disabled && "cursor-not-allowed opacity-45",
            )}
          >
            {columns}
          </div>
        ) : (
          <Popover.Root open={open} onOpenChange={(next) => setOpen(next)}>
            {field}
            <Popover.Portal>
              <Popover.Positioner
                anchor={fieldRef}
                side="bottom"
                align="start"
                sideOffset={6}
                collisionPadding={12}
                className="z-[var(--primitive-z-popover)] outline-none"
              >
                <Popover.Popup
                  data-wensity-primitive=""
                  data-surface="overlay"
                  aria-label={openLabel}
                  className={cn(popupClass, popupClassName)}
                >
                  {columns}
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        )}

        {error ? (
          <p id={errorId} className="text-[12px] leading-[1.45] text-[var(--primitive-destructive)]">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-[12px] leading-[1.45] text-[var(--primitive-text-secondary)]">
            {hint}
          </p>
        ) : null}

        {name ? <input type="hidden" name={name} value={currentValue ?? ""} disabled={disabled} /> : null}
      </div>
    );
  },
);

TimePicker.displayName = "TimePicker";

export default TimePicker;
