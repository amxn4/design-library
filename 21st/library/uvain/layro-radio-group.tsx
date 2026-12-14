"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as LabelPrimitive from "@radix-ui/react-label";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";

/* Layro System · RadioGroup. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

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

/* ======================================================= radio-group == */

/* ==========================================================================
   Radio Group

   One of a few, all visible at once. Arrow keys move the choice; Tab enters
   and leaves the group as a single stop, which is the part hand-built radio
   rows miss.

   Two looks. Plain rows, for settings. Cards (`variant="card"`), for a choice
   that deserves a sentence each — a plan, a shipping speed, who can see this.

     <RadioGroup defaultValue="team" variant="card" aria-label="Plan">
       <RadioGroupItem value="team" label="Team" hint="Up to 20 people" />
       <RadioGroupItem value="scale" label="Scale" hint="Unlimited, SSO" />
     </RadioGroup>
   ========================================================================== */

type Variant = "plain" | "card";
const VariantContext = React.createContext<Variant>("plain");

/* Radix checks an item when an arrow key moves focus onto it, but it resets
   its "an arrow was pressed" flag on keyup, and roving focus can land after
   the keyup. So remember when the last arrow went down, and treat a focus
   arriving within a moment of it as keyboard navigation — arrows always
   select, as the ARIA radio pattern requires. */
const ArrowContext = React.createContext<React.MutableRefObject<number> | null>(null);
const ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

export interface RadioGroupProps extends React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root> {
  variant?: Variant;
}

export const RadioGroup = React.forwardRef<React.ElementRef<typeof RadioGroupPrimitive.Root>, RadioGroupProps>(
  function RadioGroup({ className, variant = "plain", ...props }, ref) {
    const fieldProps = useFieldProps(props);
    const arrow = React.useRef(0);
    React.useEffect(() => {
      const down = (e: KeyboardEvent) => {
        arrow.current = ARROWS.includes(e.key) ? performance.now() : 0;
      };
      window.addEventListener("keydown", down, true);
      return () => window.removeEventListener("keydown", down, true);
    }, []);
    return (
      <ArrowContext.Provider value={arrow}>
      <VariantContext.Provider value={variant}>
        <RadioGroupPrimitive.Root
          ref={ref}
          className={cn("grid", variant === "card" ? "gap-2" : "gap-2.5", className)}
          {...fieldProps}
        />
      </VariantContext.Provider>
      </ArrowContext.Provider>
    );
  },
);

export interface RadioGroupItemProps
  extends Omit<React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>, "children"> {
  /** The option's name. Omit it to render the bare dot and label it yourself. */
  label?: React.ReactNode;
  /** One line of consequence under the label. */
  hint?: React.ReactNode;
  /** Right-aligned detail in the card variant: a price, a count. */
  aside?: React.ReactNode;
}

function Dot() {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full bg-card ring-1 ring-inset ring-input transition-colors",
        "group-hover:ring-foreground/35 group-data-[state=checked]:bg-primary group-data-[state=checked]:ring-primary",
      )}
    >
      <span className="size-1.5 scale-0 rounded-full bg-primary-foreground transition-transform duration-150 group-data-[state=checked]:scale-100" />
    </span>
  );
}

export const RadioGroupItem = React.forwardRef<React.ElementRef<typeof RadioGroupPrimitive.Item>, RadioGroupItemProps>(
  function RadioGroupItem({ className, label, hint, aside, onFocus, ...props }, ref) {
    const variant = React.useContext(VariantContext);
    const arrow = React.useContext(ArrowContext);
    const hintId = React.useId();
    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      onFocus?.(e);
      const viaArrow = arrow && arrow.current > 0 && performance.now() - arrow.current < 400;
      if (viaArrow && e.currentTarget.getAttribute("aria-checked") !== "true") e.currentTarget.click();
    };

    if (!label) {
      return (
        <RadioGroupPrimitive.Item
          ref={ref}
          className={cn("group cursor-pointer rounded-full disabled:cursor-not-allowed disabled:opacity-50", FOCUS, className)}
          onFocus={handleFocus}
          {...props}
        >
          <Dot />
        </RadioGroupPrimitive.Item>
      );
    }

    return (
      <RadioGroupPrimitive.Item
        ref={ref}
        aria-describedby={hint ? hintId : undefined}
        onFocus={handleFocus}
        className={cn(
          "group flex cursor-pointer items-start gap-2.5 text-left disabled:cursor-not-allowed disabled:opacity-50",
          variant === "card"
            ? cn(
                "w-full rounded-[12px] bg-card px-3.5 py-3 ring-1 ring-inset ring-border transition-[box-shadow,background-color]",
                "hover:bg-accent/50 data-[state=checked]:ring-[1.5px] data-[state=checked]:ring-primary",
                SQUIRCLE,
              )
            : "rounded-[6px]",
          FOCUS,
          className,
        )}
        {...props}
      >
        <span className="pt-px">
          <Dot />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="text-[13px] leading-[1.3] font-medium text-foreground">{label}</span>
          {hint && (
            <span id={hintId} className="text-[12px] leading-snug text-muted-foreground">
              {hint}
            </span>
          )}
        </span>
        {aside && variant === "card" && (
          <span className="shrink-0 text-[13px] font-medium tabular-nums text-foreground">{aside}</span>
        )}
      </RadioGroupPrimitive.Item>
    );
  },
);

export { RadioGroup as Component };
