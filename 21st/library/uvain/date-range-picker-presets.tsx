"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as LabelPrimitive from "@radix-ui/react-label";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { format } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { DayPicker, type DateRange, type DayPickerProps } from "react-day-picker";

/* Layro System · DatePicker. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const CONTROL = {
  sm: "h-8 rounded-[9px] px-2.5 text-[12.5px]",
  md: "h-9 rounded-[10px] px-3 text-[13px]",
  lg: "h-10 rounded-[11px] px-3.5 text-[13.5px]",
} as const;

type ControlSize = keyof typeof CONTROL;

const FIELD =
  "bg-card text-foreground ring-1 ring-inset ring-input outline-none transition-[box-shadow,background-color] " +
  "placeholder:text-muted-foreground hover:ring-foreground/25 " +
  "focus-visible:ring-2 focus-visible:ring-ring " +
  "aria-invalid:ring-destructive/60 aria-invalid:focus-visible:ring-destructive/50 " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:ring-input";

const LAYER = {
  /** Dropdowns and popovers anchored to a trigger. */
  popover: 60,
  /** Dialog scrim and panel. */
  dialog: 70,
  /** Toasts, which must clear an open dialog. */
  toast: 80,
} as const;

/* ========================================================== calendar == */

/* ==========================================================================
   Calendar

   react-day-picker, dressed in the theme. It does the hard parts: a grid that
   reads correctly to a screen reader, arrow keys by day, Page Up/Down by
   month, Home/End by week, locale-aware week starts and month names.

   Today is marked with a dot rather than a fill, so it never competes with
   the selection. A range fills the days between its ends at low contrast and
   keeps the ends solid, so the start and the end read as the two decisions.
   ========================================================================== */

export type CalendarProps = DayPickerProps;

export function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-1 text-[13px]", className)}
      classNames={{
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "grid gap-3",
        month_caption: "flex h-8 items-center justify-center",
        caption_label: "text-[13px] font-semibold",
        nav: "absolute inset-x-0 top-0 flex h-8 items-center justify-between",
        button_previous:
          "grid size-8 cursor-pointer place-items-center rounded-[8px] text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        button_next:
          "grid size-8 cursor-pointer place-items-center rounded-[8px] text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        month_grid: "border-collapse",
        weekdays: "flex",
        weekday: "w-9 pb-1 text-center text-[11px] font-medium text-muted-foreground",
        week: "mt-0.5 flex",
        day: "group/day relative size-9 p-0 text-center",
        day_button: cn(
          "relative grid size-9 cursor-pointer place-items-center rounded-[9px] tabular-nums transition-colors",
          "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          "group-data-[selected=true]/day:bg-primary group-data-[selected=true]/day:text-primary-foreground",
        ),
        today:
          "[&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:left-1/2 [&>button]:after:size-1 [&>button]:after:-translate-x-1/2 [&>button]:after:rounded-full [&>button]:after:bg-current",
        selected: "",
        range_start: "bg-accent rounded-l-[9px]",
        range_middle: "bg-accent [&>button]:rounded-none [&>button]:bg-transparent! [&>button]:text-foreground!",
        range_end: "bg-accent rounded-r-[9px]",
        outside: "text-muted-foreground",
        disabled: "text-muted-foreground/40 [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? <ChevronLeft className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />,
      }}
      {...props}
    />
  );
}

/* =========================================================== popover == */

/* ==========================================================================
   Popover

   A small surface anchored to a trigger, for content that is richer than a
   tooltip and lighter than a dialog: a filter form, a date picker, a colour
   swatch grid, "who can see this". It is not modal — the page stays usable,
   Escape or a click outside closes it, and focus returns to the trigger.

     <Popover>
       <PopoverTrigger asChild><Button variant="outline">Filters</Button></PopoverTrigger>
       <PopoverContent align="start">…</PopoverContent>
     </Popover>
   ========================================================================== */

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;

export const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(function PopoverContent({ className, align = "center", sideOffset = 6, style, ...props }, ref) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        style={{ zIndex: LAYER.popover, ...style }}
        className={cn(
          "w-72 rounded-[14px] bg-popover p-3.5 text-popover-foreground shadow-lg ring-1 ring-border outline-none",
          "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95",
          "data-[side=top]:[--pop-y:4px]",
          SQUIRCLE,
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
});

/* ============================================================= field == */

/* ==========================================================================
   Field and Label

   The wiring every form control needs and most forms get wrong: the label
   points at the control, the hint and the error are announced with it, and an
   error marks the control invalid. Field does all three through context, so a
   control inside it needs no ids:

     <Field label="Work email" hint="We send the receipt here" error={err}>
       <Input type="email" />
     </Field>

   The error replaces the hint rather than stacking under it — two lines of
   grey-and-red text under one input is where people stop reading.
   ========================================================================== */

export const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(function Label({ className, ...props }, ref) {
  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn(
        "text-[12.5px] leading-none font-medium text-foreground select-none",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
});

interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/**
 * The props a control inside a Field should carry. Every Layro control calls
 * this; call it too if you put your own control in a Field.
 */
export function useFieldProps<T extends { id?: string; "aria-describedby"?: string; "aria-invalid"?: unknown; required?: boolean }>(
  props: T,
): T {
  const field = React.useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? field.id,
    "aria-describedby": [field.describedBy, props["aria-describedby"]].filter(Boolean).join(" ") || undefined,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
    required: props.required ?? (field.required || undefined),
  };
}

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  label: React.ReactNode;
  /** One line under the control. Replaced by `error` when there is one. */
  hint?: React.ReactNode;
  /** Marks the control invalid and is announced with it. */
  error?: React.ReactNode;
  /** Adds "Optional" beside the label; the rarer case gets the mark. */
  optional?: boolean;
  required?: boolean;
  /** Put the label beside the control instead of above — for checkboxes and switches. */
  inline?: boolean;
  children: React.ReactNode;
}

export function Field({
  label,
  hint,
  error,
  optional,
  required = false,
  inline = false,
  className,
  children,
  ...rest
}: FieldProps) {
  const id = React.useId();
  const msgId = `${id}-msg`;
  const message = error ?? hint;
  const value = React.useMemo<FieldContextValue>(
    () => ({ id, describedBy: message ? msgId : undefined, invalid: Boolean(error), required }),
    [id, msgId, message, error, required],
  );

  const labelEl = (
    <Label htmlFor={id} className="flex items-center gap-1.5">
      {label}
      {optional && <span className="font-normal text-muted-foreground">Optional</span>}
    </Label>
  );

  return (
    <FieldContext.Provider value={value}>
      {inline ? (
        /* Two columns: the control, then the label with its hint under it.
           The hint starts where the label starts, whatever the control's
           width: a checkbox, a switch or a large switch. */
        <div className={cn("grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1", className)} {...rest}>
          {children}
          {labelEl}
          {message && (
            <p id={msgId} className={cn("col-start-2 text-[12px] leading-snug", error ? "text-red-700 dark:text-red-400" : "text-muted-foreground")}>
              {message}
            </p>
          )}
        </div>
      ) : (
        <div className={cn("grid gap-1.5", className)} {...rest}>
          {labelEl}
          {children}
          {message && (
            <p id={msgId} className={cn("text-[12px] leading-snug", error ? "text-red-700 dark:text-red-400" : "text-muted-foreground")}>
              {message}
            </p>
          )}
        </div>
      )}
    </FieldContext.Provider>
  );
}

/* ======================================================= date-picker == */

/* ==========================================================================
   Date Picker and Date Range Picker

   A button that shows the chosen date and opens a Calendar. The button says
   the date in words ("14 Oct 2026"), not a numeric format that means one day
   in London and another in New York. A single date closes the popover when
   picked; a range stays open until the second end is chosen.

     <DatePicker value={due} onValueChange={setDue} placeholder="Due date" />
     <DateRangePicker value={range} onValueChange={setRange} presets={…} />

   `clearable` adds an × so an optional date can be taken back out — without
   it, the only way to unset a date is to reload the form.
   ========================================================================== */

interface BaseProps {
  placeholder?: string;
  size?: ControlSize;
  disabled?: boolean;
  clearable?: boolean;
  /** date-fns format for the button text. Default "d MMM yyyy". */
  displayFormat?: string;
  /** Dates that cannot be picked: `{ before: new Date() }`, `[{ dayOfWeek: [0, 6] }]`… */
  disabledDays?: React.ComponentProps<typeof Calendar>["disabled"];
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

function Trigger({
  text,
  empty,
  size,
  onClear,
  className,
  ...props
}: {
  text: string;
  empty: boolean;
  size: ControlSize;
  onClear?: () => void;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <div className="relative w-full">
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full min-w-0 cursor-pointer items-center gap-2 text-left",
            CONTROL[size],
            FIELD,
            SQUIRCLE,
            empty && "text-muted-foreground",
            onClear && !empty && "pr-9",
            className,
          )}
          {...props}
        >
          <CalendarDays aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{text}</span>
        </button>
      </PopoverTrigger>
      {onClear && !empty && (
        <button
          type="button"
          aria-label="Clear date"
          onClick={onClear}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-[6px] text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- single -- */

export interface DatePickerProps extends BaseProps {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date | undefined) => void;
}

export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pick a date",
  size = "md",
  disabled,
  clearable = false,
  displayFormat = "d MMM yyyy",
  disabledDays,
  className,
  ...aria
}: DatePickerProps) {
  const fieldProps = useFieldProps(aria);
  const [inner, setInner] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const date = value ?? inner;
  const set = (d: Date | undefined) => {
    if (value === undefined) setInner(d);
    onValueChange?.(d);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Trigger
        text={date ? format(date, displayFormat) : placeholder}
        empty={!date}
        size={size}
        disabled={disabled}
        onClear={clearable ? () => set(undefined) : undefined}
        className={className}
        {...fieldProps}
      />
      <PopoverContent align="start" aria-label="Choose a date" className="w-auto p-2">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date}
          disabled={disabledDays}
          onSelect={(d) => {
            set(d);
            if (d) setOpen(false);
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------------------------------------- range -- */

export interface DateRangePreset {
  label: string;
  range: () => DateRange;
}

export interface DateRangePickerProps extends BaseProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange | undefined) => void;
  /** Shortcuts shown beside the calendar: "Last 7 days", "This month". */
  presets?: DateRangePreset[];
  /** Months shown side by side on wider screens. Default 2. */
  numberOfMonths?: number;
}

export function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pick a range",
  size = "md",
  disabled,
  clearable = false,
  displayFormat = "d MMM yyyy",
  disabledDays,
  presets,
  numberOfMonths = 2,
  className,
  ...aria
}: DateRangePickerProps) {
  const fieldProps = useFieldProps(aria);
  const [inner, setInner] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const range = value ?? inner;
  const set = (r: DateRange | undefined) => {
    if (value === undefined) setInner(r);
    onValueChange?.(r);
  };

  const sameYear = range?.from && range?.to && range.from.getFullYear() === range.to.getFullYear();
  const text = range?.from
    ? range.to
      ? `${format(range.from, sameYear ? "d MMM" : displayFormat)} – ${format(range.to, displayFormat)}`
      : `${format(range.from, displayFormat)} – …`
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Trigger
        text={text}
        empty={!range?.from}
        size={size}
        disabled={disabled}
        onClear={clearable ? () => set(undefined) : undefined}
        className={className}
        {...fieldProps}
      />
      <PopoverContent align="start" aria-label="Choose a date range" className="flex w-auto flex-col gap-2 p-2 sm:flex-row">
        {presets && presets.length > 0 && (
          <div className="flex gap-1 overflow-x-auto border-border pb-2 sm:w-36 sm:flex-col sm:border-r sm:pr-2 sm:pb-0">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  set(p.range());
                  setOpen(false);
                }}
                className="cursor-pointer rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px] whitespace-nowrap text-foreground/80 hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
        <Calendar
          mode="range"
          selected={range}
          defaultMonth={range?.from}
          numberOfMonths={numberOfMonths}
          disabled={disabledDays}
          onSelect={(r) => {
            set(r);
            if (r?.from && r?.to && r.from.getTime() !== r.to.getTime()) setOpen(false);
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}

export type { DateRange };

export { DatePicker as Component };
