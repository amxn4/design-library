"use client";

import * as React from "react";
import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isAfter,
  isSameDay,
  isSameMonth,
  isSameYear,
  isValid,
  parse,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type DateRangeValue = { from: Date; to: Date };

export type DateRangePreset = {
  id: string;
  label: string;
  /** The range for a given today. */
  range: (today: Date) => DateRangeValue;
};

export type CompareMode = "period" | "year";

export type DateRangeResult = {
  range: DateRangeValue;
  /** The comparison range, when Compare is on. */
  compare: DateRangeValue | null;
};

/** Replace with the ranges your reports use. */
const PRESETS: DateRangePreset[] = [
  { id: "today", label: "Today", range: (today) => ({ from: today, to: today }) },
  {
    id: "7d",
    label: "Last 7 days",
    range: (today) => ({ from: subDays(today, 6), to: today }),
  },
  {
    id: "28d",
    label: "Last 28 days",
    range: (today) => ({ from: subDays(today, 27), to: today }),
  },
  {
    id: "90d",
    label: "Last 90 days",
    range: (today) => ({ from: subDays(today, 89), to: today }),
  },
  {
    id: "month",
    label: "This month",
    range: (today) => ({ from: startOfMonth(today), to: today }),
  },
  {
    id: "last-month",
    label: "Last month",
    range: (today) => {
      const month = subMonths(today, 1);
      return { from: startOfMonth(month), to: endOfMonth(month) };
    },
  },
  {
    id: "quarter",
    label: "This quarter",
    range: (today) => ({ from: startOfQuarter(today), to: today }),
  },
  {
    id: "year",
    label: "Year to date",
    range: (today) => ({ from: startOfYear(today), to: today }),
  },
];

const sameRange = (a: DateRangeValue, b: DateRangeValue) =>
  isSameDay(a.from, b.from) && isSameDay(a.to, b.to);

const days = (range: DateRangeValue) =>
  differenceInCalendarDays(range.to, range.from) + 1;

/** `1 to 28 Nov 2026`, repeating the month or year only where they differ. */
function describe(range: DateRangeValue) {
  if (isSameDay(range.from, range.to)) return format(range.from, "d MMM yyyy");
  const from = isSameYear(range.from, range.to)
    ? format(range.from, "d MMM")
    : format(range.from, "d MMM yyyy");
  return `${from} to ${format(range.to, "d MMM yyyy")}`;
}

function comparison(range: DateRangeValue, mode: CompareMode): DateRangeValue {
  if (mode === "year")
    return { from: subYears(range.from, 1), to: subYears(range.to, 1) };
  const length = days(range);
  return { from: subDays(range.from, length), to: subDays(range.from, 1) };
}

/**
 * A range's covered days, and where a covered run starts or ends: at the
 * weekend (the run wraps onto the next row), the month edge, or the range
 * itself. Those corners round, so every run reads as a pill rather than
 * ending in a hard square at the row or month boundary.
 */
function runsOf(value: DateRangeValue | null) {
  const inside = (date: Date) =>
    Boolean(value && !isAfter(value.from, date) && !isAfter(date, value.to));

  return {
    start: (date: Date) =>
      inside(date) &&
      (date.getDay() === 0 ||
        !inside(subDays(date, 1)) ||
        !isSameMonth(date, subDays(date, 1))),
    end: (date: Date) =>
      inside(date) &&
      (date.getDay() === 6 ||
        !inside(addDays(date, 1)) ||
        !isSameMonth(date, addDays(date, 1))),
  };
}

const FIELD_FORMAT = "d MMM yyyy";

/** Reads a typed date in the common spellings, or returns null. */
function read(text: string, today: Date) {
  for (const pattern of [
    FIELD_FORMAT,
    "d MMMM yyyy",
    "d MMM",
    "d/M/yyyy",
    "yyyy-MM-dd",
  ]) {
    const date = parse(text.trim(), pattern, today);
    if (isValid(date)) return startOfDay(date);
  }
  return null;
}

/** A date you can type. It commits on Enter or when focus leaves. */
function DateField({
  id,
  label,
  value,
  today,
  errorId,
  onCommit,
  onInvalid,
}: {
  id: string;
  label: string;
  value: Date | undefined;
  today: Date;
  /** The summary error a typed date points at while it is invalid. */
  errorId: string;
  onCommit: (date: Date) => void;
  onInvalid: () => void;
}) {
  const shown = value ? format(value, FIELD_FORMAT) : "";
  const [text, setText] = React.useState(shown);
  const [invalid, setInvalid] = React.useState(false);
  const [last, setLast] = React.useState(shown);

  // The calendar or a preset changed the date: show it.
  if (shown !== last) {
    setLast(shown);
    setText(shown);
    setInvalid(false);
  }

  const commit = () => {
    if (text.trim() === shown) return;
    const date = read(text, today);
    if (!date || isAfter(date, today)) {
      setInvalid(true);
      onInvalid();
      return;
    }
    setInvalid(false);
    onCommit(date);
  };

  return (
    <Field data-invalid={invalid || undefined} className="min-w-0 flex-1 gap-1.5">
      <FieldLabel htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </FieldLabel>
      <Input
        id={id}
        value={text}
        placeholder="7 Nov 2026"
        autoComplete="off"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          commit();
        }}
        className="tabular-nums"
      />
    </Field>
  );
}

export type DateRange1Props = {
  presets?: DateRangePreset[];
  defaultPresetId?: string;
  defaultCompare?: boolean;
  defaultCompareMode?: CompareMode;
  /** The day the presets count from. Defaults to now. */
  today?: Date;
  onApply?: (result: DateRangeResult) => void;
  onCancel?: () => void;
};

/**
 * A report's date range: a preset or a custom range from the calendar, with an
 * optional comparison against the period before or the same days last year.
 * Put it in a popover behind the report's date button, or use it as is.
 */
export function DateRange1({
  presets = PRESETS,
  defaultPresetId = "28d",
  defaultCompare = true,
  defaultCompareMode = "period",
  today: todayProp,
  onApply,
  onCancel,
}: DateRange1Props = {}) {
  const [today] = React.useState(() => startOfDay(todayProp ?? new Date()));
  const [initial] = React.useState(() =>
    (presets.find((item) => item.id === defaultPresetId) ?? presets[0]).range(today)
  );

  const [applied, setApplied] = React.useState(initial);
  const [range, setRange] = React.useState<DateRange | undefined>(initial);
  const [month, setMonth] = React.useState(() => subMonths(startOfMonth(initial.to), 1));
  /** Two months from `md`; one below, where the selected start must be on screen. */
  const [wide, setWide] = React.useState(true);
  const [compare, setCompare] = React.useState(defaultCompare);
  const [mode, setMode] = React.useState<CompareMode>(defaultCompareMode);
  const [error, setError] = React.useState<string | null>(null);
  const id = React.useId();

  const complete: DateRangeValue | null =
    range?.from && range.to ? { from: range.from, to: range.to } : null;
  const preset = complete
    ? presets.find((item) => sameRange(item.range(today), complete))
    : undefined;
  const previous = complete && compare ? comparison(complete, mode) : null;

  /** The first month to show: the range's start on a phone, the month before its end from `md`. */
  const monthFor = (next: DateRangeValue) =>
    wide ? subMonths(startOfMonth(next.to), 1) : startOfMonth(next.from);

  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 48rem)");
    const update = () => {
      if (!query.matches) setMonth(startOfMonth(initial.from));
      setWide(query.matches);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [initial]);

  const apply = () => {
    if (!complete) {
      setError("Pick an end date");
      return;
    }
    setApplied(complete);
    onApply?.({ range: complete, compare: previous });
    toast("Report updated", {
      description: previous
        ? `${describe(complete)}, compared to ${describe(previous)}`
        : describe(complete),
    });
  };

  const show = (next: DateRangeValue) => {
    setRange(next);
    setMonth(monthFor(next));
    setError(null);
  };

  /** Moves the whole range earlier or later by its own length. */
  const shift = (direction: 1 | -1) => {
    if (!complete) return setError("Pick an end date");
    const length = days(complete);
    const to = addDays(complete.to, direction * length);
    if (isAfter(to, today)) {
      if (isSameDay(complete.to, today)) return setError("Reports end today");
      return show({ from: subDays(today, length - 1), to: today });
    }
    show({ from: addDays(complete.from, direction * length), to });
  };

  const length = complete ? days(complete) : 0;
  const unit = length === 1 ? "day" : "days";

  const mainRuns = runsOf(complete);
  /** The comparison range is tinted on whole cells, so its runs round the same way. */
  const compareRuns = runsOf(previous);

  const cancel = () => {
    show(applied);
    onCancel?.();
  };

  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <CardContent className="flex flex-col p-0 md:flex-row">
        {/* Presets: a row that scrolls on a phone, a column from `md`. */}
        <ToggleGroup
          type="single"
          size="sm"
          aria-label="Range"
          value={preset?.id ?? ""}
          onValueChange={(value) => {
            const item = presets.find((entry) => entry.id === value);
            if (item) show(item.range(today));
          }}
          className="flex w-full shrink-0 [scrollbar-width:none] gap-1 overflow-x-auto rounded-none border-b p-3 md:w-40 md:flex-col md:border-e md:border-b-0"
        >
          {presets.map((item) => (
            <ToggleGroupItem
              key={item.id}
              value={item.id}
              className="h-8 min-w-0 shrink-0 justify-start rounded-lg px-2.5 text-start text-sm whitespace-nowrap text-muted-foreground data-[state=on]:bg-accent data-[state=on]:font-medium data-[state=on]:text-accent-foreground data-[state=on]:hover:bg-accent md:w-full max-md:border max-md:data-[state=on]:border-transparent"
            >
              {item.label}
            </ToggleGroupItem>
          ))}
          <span
            className={cn(
              "flex h-8 shrink-0 items-center rounded-lg px-2.5 text-sm whitespace-nowrap text-muted-foreground md:w-full max-md:border",
              !preset && "font-medium text-foreground max-md:border-transparent"
            )}
          >
            Custom
          </span>
        </ToggleGroup>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-end gap-2 border-b p-4">
            <Button
              variant="outline"
              size="icon"
              aria-label={complete ? `Earlier by ${length} ${unit}` : "Earlier"}
              onClick={() => shift(-1)}
            >
              <IconPlaceholder
                lucide="ChevronLeft"
                tabler="IconChevronLeft"
                hugeicons="ArrowLeft01Icon"
                phosphor="CaretLeftIcon"
                remixicon="RiArrowLeftSLine"
                className="rtl:-scale-x-100"
              />
            </Button>
            <DateField
              id={`${id}-start`}
              label="Start"
              value={range?.from}
              today={today}
              errorId={`${id}-error`}
              onInvalid={() => setError("Type a date like 7 Nov 2026, today or earlier")}
              onCommit={(from) =>
                show({
                  from,
                  to: range?.to && !isAfter(from, range.to) ? range.to : from,
                })
              }
            />
            <DateField
              id={`${id}-end`}
              label="End"
              value={range?.to}
              today={today}
              errorId={`${id}-error`}
              onInvalid={() => setError("Type a date like 7 Nov 2026, today or earlier")}
              onCommit={(to) =>
                show({
                  from: range?.from && !isAfter(range.from, to) ? range.from : to,
                  to,
                })
              }
            />
            <Button
              variant="outline"
              size="icon"
              aria-label={complete ? `Later by ${length} ${unit}` : "Later"}
              onClick={() => shift(1)}
            >
              <IconPlaceholder
                lucide="ChevronRight"
                tabler="IconChevronRight"
                hugeicons="ArrowRight01Icon"
                phosphor="CaretRightIcon"
                remixicon="RiArrowRightSLine"
                className="rtl:-scale-x-100"
              />
            </Button>
          </div>
          <Calendar
            mode="range"
            numberOfMonths={2}
            // Each day shows once: a range that crosses months reads as one run.
            showOutsideDays={false}
            month={month}
            onMonthChange={setMonth}
            selected={range}
            onSelect={(next) => {
              setRange(next);
              setError(null);
            }}
            disabled={{ after: today }}
            modifiers={{
              ...(previous ? { compare: previous } : {}),
              runStart: mainRuns.start,
              runEnd: mainRuns.end,
              compareRunStart: compareRuns.start,
              compareRunEnd: compareRuns.end,
            }}
            modifiersClassNames={{
              compare: "bg-chart-1/25 rounded-none",
              runStart: "[&>button[data-selected=true]]:rounded-s-(--cell-radius)",
              runEnd: "[&>button[data-selected=true]]:rounded-e-(--cell-radius)",
              compareRunStart: "[&.rdp-day]:rounded-s-(--cell-radius)",
              compareRunEnd: "[&.rdp-day]:rounded-e-(--cell-radius)",
            }}
            // The focused day rises above its neighbours so its ring is whole,
            // with an offset gap so a filled neighbour never hides a side of it.
            className="mx-auto p-4 [--cell-size:--spacing(9)] md:[--cell-size:--spacing(8.5)] [&_button:focus-visible]:ring-offset-2 [&_button:focus-visible]:ring-offset-background [&_td:has(button:focus-visible)]:z-20 [&_td[data-focused=true]]:z-20"
            classNames={{ month: "flex w-full flex-col gap-4 max-md:last:hidden" }}
          />

          <div className="flex flex-col gap-3 border-t p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Switch checked={compare} onCheckedChange={setCompare} />
                Compare
              </label>
              {compare ? (
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  spacing={0}
                  value={mode}
                  onValueChange={(value) => {
                    if (value) setMode(value as CompareMode);
                  }}
                  aria-label="Compare to"
                  className="w-full sm:ms-auto sm:w-fit"
                >
                  <ToggleGroupItem value="period" className="flex-1 sm:flex-initial">
                    Previous period
                  </ToggleGroupItem>
                  <ToggleGroupItem value="year" className="flex-1 sm:flex-initial">
                    Previous year
                  </ToggleGroupItem>
                </ToggleGroup>
              ) : null}
            </div>

            <dl aria-live="polite" className="grid gap-1.5 text-sm tabular-nums">
              <div className="flex items-center gap-2">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <span aria-hidden className="size-2.5 rounded-lg bg-primary" />
                  <span className="sr-only">Range</span>
                </dt>
                <dd className="font-medium">
                  {error ? (
                    <span id={`${id}-error`} className="text-destructive">
                      {error}
                    </span>
                  ) : complete ? (
                    <>
                      {describe(complete)}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {length} {unit}
                      </span>
                    </>
                  ) : (
                    "Pick an end date"
                  )}
                </dd>
              </div>
              {previous ? (
                <div className="flex items-center gap-2">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <span aria-hidden className="size-2.5 rounded-lg bg-chart-1/60" />
                    <span className="sr-only">Compared to</span>
                  </dt>
                  <dd className="text-muted-foreground">{describe(previous)}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </CardContent>

      <CardFooter className="justify-end gap-2 border-t p-3">
        <Button variant="ghost" onClick={cancel}>
          Cancel
        </Button>
        <Button onClick={apply}>Apply</Button>
      </CardFooter>
    </Card>
  );
}
