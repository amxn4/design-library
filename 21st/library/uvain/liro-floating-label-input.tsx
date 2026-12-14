"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as LabelPrimitive from "@radix-ui/react-label";
import { AlertCircle } from "lucide-react";

/* Liro System · FloatingLabelInput. Composed from the Liro UI source into one file.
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

/* ============================================== floating-label-input == */

/* ==========================================================================
   Floating Label Input

   A text field whose label sits inside it like a placeholder and moves up
   to the top edge when you type, so the field is compact and the label is
   never lost.

     <FloatingLabelInput label="Work email" type="email" autoComplete="email" />
     <FloatingLabelInput label="Amount" prefix="$" suffix="USD" error="Enter an amount above $0." />

   The decisions inside it:

   - The label is a real <label> for the input, not a placeholder. A
     placeholder disappears as you type and is not read as the field's name.
   - It floats on focus, on any value, and on browser autofill. Autofill
     sets a value without an input event, so the field also listens for the
     browser's autofill animation and checks the value then; without that a
     password manager's email sits under the label.
   - With a prefix (a $ or an icon) the label floats from the start, so it
     never has to slide across the prefix.
   - The error replaces the hint, is tied to the input with
     aria-describedby, and turns the outline red, so it is said and seen.
   - "outline" is a hairline box; "filled" is a soft grey well that reads
     better on a white card.
   - Inside a Liro Field it takes the Field's id, hint and error state,
     but keeps its own label inside the box, so pass `label` here and use
     Field only for grouping.
   ========================================================================== */

export interface FloatingLabelInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix" | "size"> {
  /** The field's name, inside the box until it floats. */
  label: string;
  /** Replaces the hint, marks the field invalid and is announced with it. */
  error?: string;
  /** One line under the field. */
  hint?: string;
  /** Before the text: a symbol or an icon. Makes the label float from the start. */
  prefix?: React.ReactNode;
  /** After the text: a unit, a button or an icon. */
  suffix?: React.ReactNode;
  /** A hairline box or a soft filled well. Default outline. */
  variant?: "outline" | "filled";
}

/* The theme's red is tuned for 4.5:1 at body size; at 12px on a dark card it
   lands just under, so small red text is mixed a little toward the ink. */
const RED = "text-red-700 dark:text-red-400 dark:text-[color-mix(in_oklab,var(--color-destructive)_78%,var(--color-foreground))]";

export const FloatingLabelInput = React.forwardRef<HTMLInputElement, FloatingLabelInputProps>(function FloatingLabelInput(
  { label, error, hint, prefix, suffix, variant = "outline", className, id: idProp, onChange, onAnimationStart, disabled, value, defaultValue, ...props },
  ref,
) {
  const auto = React.useId();
  const field = useFieldProps<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: unknown; required?: boolean }>({
    id: idProp,
    "aria-describedby": props["aria-describedby"],
    "aria-invalid": props["aria-invalid"] ?? (error ? true : undefined),
    required: props.required,
  });
  const id = field.id ?? auto;
  const noteId = `${id}-note`;
  const inner = React.useRef<HTMLInputElement | null>(null);
  const [filled, setFilled] = React.useState(() => String(value ?? defaultValue ?? "") !== "");

  React.useEffect(() => {
    if (value !== undefined) setFilled(String(value) !== "");
  }, [value]);
  /* A value the browser restored before hydration. */
  React.useEffect(() => {
    if (inner.current?.value) setFilled(true);
  }, []);

  const setRef = (el: HTMLInputElement | null) => {
    inner.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  const invalid = Boolean(field["aria-invalid"]);
  const note = error ?? hint;
  const describedBy = [note ? noteId : null, field["aria-describedby"]].filter(Boolean).join(" ") || undefined;

  return (
    <div style={{ fontFamily: FONT_STACK }} className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      <div
        data-filled={filled || prefix ? "" : undefined}
        className={cn(
          "group/fl relative flex h-12 w-full items-center gap-2 rounded-[12px] px-3 transition-[box-shadow,background-color]",
          variant === "filled" ? "bg-foreground/[0.045] ring-1 ring-transparent ring-inset hover:bg-foreground/[0.06]" : "bg-card ring-1 ring-input ring-inset hover:ring-foreground/25",
          "focus-within:ring-2 focus-within:ring-ring",
          invalid && "ring-destructive/60 hover:ring-destructive/60 focus-within:ring-destructive/50",
          disabled && "cursor-not-allowed opacity-50",
          SQUIRCLE,
        )}
      >
        {prefix && <span className="mt-3.5 shrink-0 text-[13.5px] text-muted-foreground [&>svg]:size-4">{prefix}</span>}
        <div className="relative flex h-full min-w-0 flex-1 flex-col justify-end pb-1.5">
          <input
            ref={setRef}
            id={id}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            {...props}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            required={field.required}
            placeholder={props.placeholder ?? " "}
            onChange={(e) => {
              setFilled(e.target.value !== "");
              onChange?.(e);
            }}
            onAnimationStart={(e) => {
              /* Browsers start an animation named for autofill; see the
                 [&:-webkit-autofill] rule below. */
              if (e.animationName === "liro-autofill") setFilled(true);
              onAnimationStart?.(e);
            }}
            className={cn(
              "peer w-full min-w-0 bg-transparent text-[13.5px] leading-5 text-foreground outline-none placeholder:text-transparent focus:placeholder:text-muted-foreground disabled:cursor-not-allowed",
              "[&:-webkit-autofill]:[animation-name:liro-autofill] [&:-webkit-autofill]:[animation-duration:1ms]",
              "[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-foreground)] [&:-webkit-autofill]:[transition:background-color_9999s]",
            )}
          />
          <label
            htmlFor={id}
            className={cn(
              "pointer-events-none absolute left-0 origin-left truncate text-muted-foreground transition-[top,font-size,transform] duration-150 ease-out motion-reduce:transition-none",
              "top-1/2 -translate-y-1/2 text-[13.5px]",
              "peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[12px]",
              "group-data-[filled]/fl:top-2 group-data-[filled]/fl:translate-y-0 group-data-[filled]/fl:text-[12px]",
              invalid && "peer-focus:text-red-700 peer-focus:dark:text-red-400",
            )}
            style={{ maxWidth: "100%" }}
          >
            {label}
            {field.required && <span aria-hidden> *</span>}
          </label>
        </div>
        {suffix && <span className="mt-3.5 flex shrink-0 items-center text-[13.5px] text-muted-foreground [&>svg]:size-4">{suffix}</span>}
        {invalid && !suffix && <AlertCircle aria-hidden className="size-4 shrink-0 text-red-700 dark:text-red-400" />}
      </div>
      {note && (
        <p id={noteId} className={cn("px-1 text-[11.5px] leading-snug", error ? RED : "text-muted-foreground")}>
          {note}
        </p>
      )}
      <style>{"@keyframes liro-autofill{from{}to{}}"}</style>
    </div>
  );
});

export { FloatingLabelInput as Component };
export default FloatingLabelInput;
