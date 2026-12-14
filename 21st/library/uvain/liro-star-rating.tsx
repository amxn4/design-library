"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as LabelPrimitive from "@radix-ui/react-label";
import { Star } from "lucide-react";

/* Liro System · StarRating. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const FONT_STACK =
  'var(--font-sans, "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif)';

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

/* ======================================================= star-rating == */

/* ==========================================================================
   Star Rating

   Pick a rating from one to five stars, in whole or half stars, or show
   one read-only with its count.

     <StarRating value={rating} onValueChange={setRating} />
     <StarRating value={4.5} readOnly showValue count={128} />

   The decisions inside it:

   - Underneath it is a group of real radio buttons, one per star (two per
     star with `precision={0.5}`), so arrow keys, Tab and screen readers work
     the way they do for any radio group: "4 stars, 3 of 5".
   - Hovering previews the rating before you commit, and the preview goes
     away when the pointer leaves. On a phone there is no hover; a tap sets
     it straight away.
   - Pressing the star you already chose clears the rating. Without that,
     a rating chosen by accident can never be taken back.
   - Read-only is one image with a sentence ("Rated 4.5 out of 5, 128
     ratings"), not five separate stars a screen reader has to count.
   - The stars use the theme's warning fill, the gold every reader already
     knows as a rating, and pass any icon through `icon` (hearts, flames).
   ========================================================================== */

export interface StarRatingProps {
  /** The rating, 0 for none. Controlled. */
  value?: number;
  /** The starting rating when uncontrolled. Default 0. */
  defaultValue?: number;
  /** Called with the new rating, or 0 when cleared. */
  onValueChange?: (value: number) => void;
  /** How many stars. Default 5. */
  max?: number;
  /** Whole stars or half stars. Default 1. */
  precision?: 1 | 0.5;
  /** Shows the rating without letting it change. */
  readOnly?: boolean;
  /** sm 16px, md 20px, lg 28px stars. Default md. */
  size?: "sm" | "md" | "lg";
  /** A different shape, drawn in currentColor and filled. Default a star. */
  icon?: React.ReactNode;
  /** Shows the number after the stars, e.g. "4.5". */
  showValue?: boolean;
  /** How many ratings it is the average of, shown as "(128)". */
  count?: number;
  disabled?: boolean;
  /** The field's name inside a form. */
  name?: string;
  id?: string;
  className?: string;
  /** The group's name for screen readers, when it is not inside a Field with a label. */
  "aria-label"?: string;
  /** The id of a visible heading or label that names the group. */
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

const PX = { sm: 16, md: 20, lg: 28 } as const;

export const StarRating = React.forwardRef<HTMLDivElement, StarRatingProps>(function StarRating(
  {
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    max = 5,
    precision = 1,
    readOnly = false,
    size = "md",
    icon,
    showValue = false,
    count,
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
  });
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [hover, setHover] = React.useState<number | null>(null);
  const auto = React.useId();
  const group = name ?? `rating-${auto}`;
  const px = PX[size];

  const set = (n: number) => {
    if (valueProp === undefined) setInner(n);
    onValueChange?.(n);
  };

  const shown = hover ?? value;
  const fmt = (n: number) => (n % 1 === 0 ? String(n) : n.toFixed(1));
  const words = (n: number) => `${fmt(n)} ${n === 1 ? "star" : "stars"}`;
  const glyph = icon ?? <Star aria-hidden className="size-full" fill="currentColor" strokeWidth={1.5} />;

  const stars = Array.from({ length: max }, (_, i) => {
    const fill = Math.max(0, Math.min(1, shown - i));
    return (
      <span key={i} className="relative block shrink-0 has-[:focus-visible]:rounded-[4px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring" style={{ width: px, height: px }}>
        <span aria-hidden className="absolute inset-0 text-foreground/15 [&>svg]:size-full">
          {glyph}
        </span>
        <span aria-hidden className="absolute inset-0 overflow-hidden text-amber-700 dark:text-amber-300 [&>svg]:size-full" style={{ width: `${fill * 100}%` }}>
          <span className="block [&>svg]:size-full" style={{ width: px, height: px }}>
            {glyph}
          </span>
        </span>
        {!readOnly &&
          (precision === 0.5 ? [i + 0.5, i + 1] : [i + 1]).map((n, k, all) => (
            <label
              key={n}
              className={cn("absolute inset-y-0", disabled ? "cursor-not-allowed" : "cursor-pointer", all.length === 2 ? (k === 0 ? "left-0 w-1/2" : "right-0 w-1/2") : "inset-x-0")}
              onPointerEnter={() => !disabled && setHover(n)}
            >
              <input
                type="radio"
                name={group}
                value={n}
                checked={value === n}
                disabled={disabled}
                onChange={() => set(n)}
                onClick={() => {
                  /* Pressing the chosen star again clears it. onChange does
                     not fire for an already-checked radio, so this does. */
                  if (value === n) set(0);
                }}
                className="sr-only"
                aria-label={words(n)}
              />
            </label>
          ))}
      </span>
    );
  });

  const tail = (showValue || count !== undefined) && (
    <span aria-hidden={!readOnly || undefined} className="ml-1.5 text-[13.5px] text-muted-foreground tabular-nums">
      {showValue && <span className="font-medium text-foreground">{fmt(value)}</span>}
      {count !== undefined && <span>{showValue ? " " : ""}({count.toLocaleString()})</span>}
    </span>
  );

  if (readOnly) {
    const said = `Rated ${fmt(value)} out of ${max}${count !== undefined ? `, ${count.toLocaleString()} ratings` : ""}`;
    return (
      <div ref={ref} role="img" aria-label={said} style={{ fontFamily: FONT_STACK }} className={cn("inline-flex items-center gap-0.5", className)}>
        {stars}
        {tail && <span aria-hidden>{tail}</span>}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="radiogroup"
      id={field.id}
      aria-label={aria["aria-label"]}
      aria-labelledby={aria["aria-labelledby"]}
      aria-describedby={field["aria-describedby"]}
      aria-disabled={disabled || undefined}
      style={{ fontFamily: FONT_STACK }}
      onPointerLeave={() => setHover(null)}
      className={cn("inline-flex items-center gap-0.5", disabled && "opacity-50", className)}
    >
      {stars}
      {tail}
    </div>
  );
});

export { StarRating as Component };
export default StarRating;
