"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as LabelPrimitive from "@radix-ui/react-label";
import { Minus, Plus } from "lucide-react";

/* Liro System · NumberStepper. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const FONT_STACK =
  'var(--font-sans, "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif)';

const SQUIRCLE = "[corner-shape:squircle]";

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
        "text-[13.5px] leading-none font-medium text-foreground select-none",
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
 * The props a control inside a Field should carry. Every Liro control calls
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
            <p id={msgId} className={cn("col-start-2 text-[11.5px] leading-snug", error ? "text-red-700 dark:text-red-400" : "text-muted-foreground")}>
              {message}
            </p>
          )}
        </div>
      ) : (
        <div className={cn("grid gap-1.5", className)} {...rest}>
          {labelEl}
          {children}
          {message && (
            <p id={msgId} className={cn("text-[11.5px] leading-snug", error ? "text-red-700 dark:text-red-400" : "text-muted-foreground")}>
              {message}
            </p>
          )}
        </div>
      )}
    </FieldContext.Provider>
  );
}

/* ==================================================== number-stepper == */

/* ==========================================================================
   Number Stepper

   A number with − and + beside it: seats, quantities, a percentage, a price.

     <NumberStepper value={seats} onValueChange={setSeats} min={1} max={250} />
     <NumberStepper defaultValue={0.15} step={0.05} formatOptions={{ style: "percent" }} />

   The decisions inside it:

   - The middle is a real text field you can type into (turn it off with
     `allowInput={false}`). Typing is held as text until you leave the field
     or press Enter, then it is read, clamped to min and max, snapped to the
     step, and formatted. Nothing is clamped mid-keystroke, so typing 120
     into a field with a minimum of 10 does not turn the "1" into 10.
   - Hold − or + and it repeats, slowly for half a second, then faster, the
     way a stepper on a microwave works. Letting go anywhere stops it.
   - Keyboard: Up and Down step, Page Up and Page Down step by ten, Home and
     End go to the minimum and maximum. The buttons are skipped by Tab: the
     field already does everything they do, and one stop is faster.
   - `formatOptions` is Intl.NumberFormat, so currency, percent and units
     come out in the reader's own number style. The field shows the plain
     number while you edit it, and the formatted one otherwise.
   - Steps are added in whole multiples of the step, so 0.1 + 0.2 is 0.3 and
     not 0.30000000000000004.
   - A button at its limit is disabled, so you can see the edge before
     pressing into it.
   ========================================================================== */

export interface NumberStepperProps {
  /** The number. Controlled. */
  value?: number;
  /** The starting number when uncontrolled. Default min, or 0. */
  defaultValue?: number;
  /** Called with each new number, already clamped and snapped. */
  onValueChange?: (value: number) => void;
  /** Lowest allowed. */
  min?: number;
  /** Highest allowed. */
  max?: number;
  /** How much one press moves. Default 1. */
  step?: number;
  /** How the number is shown, e.g. { style: "currency", currency: "USD" }. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Allow typing in the middle. Default true. */
  allowInput?: boolean;
  /** sm 32px or md 36px tall. Default md. */
  size?: "sm" | "md";
  disabled?: boolean;
  /** The field's name inside a form. */
  name?: string;
  id?: string;
  className?: string;
  /** The name for screen readers, when it is not inside a Field with a label. */
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

const decimals = (n: number) => {
  const s = String(n);
  if (s.includes("e-")) return Number(s.split("e-")[1]);
  return s.split(".")[1]?.length ?? 0;
};

export const NumberStepper = React.forwardRef<HTMLInputElement, NumberStepperProps>(function NumberStepper(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    min = -Infinity,
    max = Infinity,
    step = 1,
    formatOptions,
    allowInput = true,
    size = "md",
    disabled = false,
    name,
    className,
    ...aria
  },
  ref,
) {
  const field = useFieldProps<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: unknown; required?: boolean }>({
    id: aria.id,
    "aria-describedby": aria["aria-describedby"],
    "aria-invalid": aria["aria-invalid"],
  });
  const [inner, setInner] = React.useState(defaultValue ?? (Number.isFinite(min) ? min : 0));
  const value = valueProp ?? inner;
  const [draft, setDraft] = React.useState<string | null>(null);
  const live = React.useRef(value);
  live.current = value;

  const places = Math.max(decimals(step), Number.isFinite(min) ? decimals(min) : 0);
  const fmt = React.useMemo(() => new Intl.NumberFormat(undefined, formatOptions), [formatOptions]);
  const percent = formatOptions?.style === "percent";

  const fit = (n: number) => {
    const base = Number.isFinite(min) ? min : 0;
    const snapped = base + Math.round((n - base) / step) * step;
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(places));
  };

  const set = (n: number) => {
    const next = fit(n);
    if (next === live.current) return;
    live.current = next;
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };
  const by = (k: number) => set(live.current + k * step);

  /* Hold to repeat: a pause, then faster and faster. */
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  React.useEffect(() => stop, [stop]);
  const hold = (k: number) => (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    by(k);
    let delay = 450;
    const again = () => {
      by(k);
      delay = Math.max(40, delay * 0.82);
      timer.current = setTimeout(again, delay);
    };
    timer.current = setTimeout(again, delay);
    const up = () => {
      stop();
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const commit = () => {
    if (draft === null) return;
    const cleaned = draft.replace(/[^\d.,\-]/g, "").replace(/,(?=\d{3}\b)/g, "").replace(",", ".");
    const n = Number(cleaned);
    if (cleaned !== "" && Number.isFinite(n)) set(percent ? n / 100 : n);
    setDraft(null);
  };

  const shown = draft ?? fmt.format(value);
  const editing = String(percent ? Number((value * 100).toFixed(Math.max(0, places - 2))) : value);
  const h = size === "sm" ? "h-8" : "h-9";
  const btn = cn(
    "grid aspect-square h-full shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors select-none touch-none",
    "hover:bg-foreground/[0.05] hover:text-foreground active:bg-foreground/[0.08] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
  );

  return (
    <div
      role="group"
      aria-label={aria["aria-label"]}
      style={{ fontFamily: FONT_STACK }}
      className={cn(
        "inline-flex w-fit items-stretch justify-self-start self-start overflow-hidden rounded-[10px] bg-card ring-1 ring-input ring-inset transition-shadow focus-within:ring-2 focus-within:ring-ring",
        field["aria-invalid"] ? "ring-destructive/60" : "",
        disabled && "opacity-50",
        h,
        SQUIRCLE,
        className,
      )}
    >
      <button type="button" tabIndex={-1} aria-label="Decrease" disabled={disabled || value <= min} onPointerDown={hold(-1)} onPointerLeave={stop} className={cn(btn, "rounded-l-[8px]")}>
        <Minus aria-hidden className="size-3.5" />
      </button>
      <input
        ref={ref}
        id={field.id}
        name={name}
        type="text"
        inputMode={step % 1 === 0 && min >= 0 && !percent ? "numeric" : "decimal"}
        role="spinbutton"
        aria-label={aria["aria-label"]}
        aria-describedby={field["aria-describedby"]}
        aria-invalid={field["aria-invalid"] ? true : undefined}
        aria-valuenow={value}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={fmt.format(value)}
        autoComplete="off"
        disabled={disabled}
        readOnly={!allowInput}
        value={shown}
        onFocus={() => allowInput && setDraft(editing)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          const k: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
          if (e.key in k) {
            e.preventDefault();
            setDraft(null);
            by(k[e.key]);
          } else if (e.key === "Home" && Number.isFinite(min)) {
            e.preventDefault();
            setDraft(null);
            set(min);
          } else if (e.key === "End" && Number.isFinite(max)) {
            e.preventDefault();
            setDraft(null);
            set(max);
          } else if (e.key === "Enter") {
            commit();
          } else if (e.key === "Escape" && draft !== null) {
            setDraft(editing);
          }
        }}
        style={{ width: `${Math.max(3, shown.length + 1)}ch` }}
        className={cn(
          "min-w-0 bg-transparent px-1 text-center text-[13.5px] font-medium text-foreground tabular-nums outline-none",
          !allowInput && "cursor-default",
        )}
      />
      <button type="button" tabIndex={-1} aria-label="Increase" disabled={disabled || value >= max} onPointerDown={hold(1)} onPointerLeave={stop} className={cn(btn, "rounded-r-[8px]")}>
        <Plus aria-hidden className="size-3.5" />
      </button>
    </div>
  );
});

export { NumberStepper as Component };
export default NumberStepper;
