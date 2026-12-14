"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as LabelPrimitive from "@radix-ui/react-label";

/* Layro System · Textarea. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FIELD =
  "bg-card text-foreground ring-1 ring-inset ring-input outline-none transition-[box-shadow,background-color] " +
  "placeholder:text-muted-foreground hover:ring-foreground/25 " +
  "focus-visible:ring-2 focus-visible:ring-ring " +
  "aria-invalid:ring-destructive/60 aria-invalid:focus-visible:ring-destructive/50 " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:ring-input";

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

/* ========================================================== textarea == */

/* ==========================================================================
   Textarea

   Grows with what is typed, up to `maxRows`, then scrolls — a comment box that
   starts at one line and a description field that starts at four are the same
   component. With `maxLength`, a counter appears once the writer is within
   20% of the limit: counting from zero is noise, and a counter that appears
   only at the limit arrives too late to plan a sentence around.
   ========================================================================== */

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Grow with the content. Default true. */
  autoGrow?: boolean;
  /** Rows before it starts scrolling when `autoGrow` is on. Default 8. */
  maxRows?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { autoGrow = true, rows = 3, maxRows = 8, maxLength, className, onChange, ...props },
  ref,
) {
  const fieldProps = useFieldProps(props);
  const el = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(ref, () => el.current as HTMLTextAreaElement);
  const [length, setLength] = React.useState(() => String(props.value ?? props.defaultValue ?? "").length);
  const counterId = React.useId();

  const fit = React.useCallback(() => {
    const t = el.current;
    if (!t || !autoGrow) return;
    const cs = getComputedStyle(t);
    const line = parseFloat(cs.lineHeight) || 20;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    t.style.height = "auto";
    t.style.height = `${Math.min(t.scrollHeight, line * maxRows + pad)}px`;
  }, [autoGrow, maxRows]);

  React.useLayoutEffect(() => {
    fit();
    if (props.value !== undefined) setLength(String(props.value).length);
  }, [fit, props.value]);

  const near = maxLength !== undefined && length >= maxLength * 0.8;

  return (
    <div className="relative">
      <textarea
        ref={el}
        rows={rows}
        maxLength={maxLength}
        onChange={(e) => {
          setLength(e.target.value.length);
          fit();
          onChange?.(e);
        }}
        className={cn(
          "block w-full min-w-0 resize-none rounded-[10px] px-3 py-2 text-[13px] leading-[1.5]",
          !autoGrow && "resize-y",
          near && "pb-6",
          FIELD,
          SQUIRCLE,
          className,
        )}
        {...fieldProps}
        aria-describedby={[fieldProps["aria-describedby"], near ? counterId : null].filter(Boolean).join(" ") || undefined}
      />
      {near && (
        <span
          id={counterId}
          aria-live="polite"
          className={cn(
            "pointer-events-none absolute right-2.5 bottom-1.5 text-[11px] tabular-nums",
            length >= maxLength! ? "text-red-700 dark:text-red-400" : "text-muted-foreground",
          )}
        >
          {maxLength! - length} left
        </span>
      )}
    </div>
  );
});

export { Textarea as Component };
