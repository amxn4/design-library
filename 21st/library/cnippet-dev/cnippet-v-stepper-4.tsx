"use client"

import * as React from "react"
import { useState } from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { CheckIcon } from "lucide-react"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/badge.tsx ----
export const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-transparent font-medium outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-3.5 sm:[&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [button&,a&]:cursor-pointer [button&,a&]:pointer-coarse:after:absolute [button&,a&]:pointer-coarse:after:size-full [button&,a&]:pointer-coarse:after:min-h-11 [button&,a&]:pointer-coarse:after:min-w-11",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default:
          "h-5.5 min-w-5.5 px-[calc(--spacing(1)-1px)] text-sm sm:h-4.5 sm:min-w-4.5 sm:text-xs",
        lg: "h-6.5 min-w-6.5 px-[calc(--spacing(1.5)-1px)] text-base sm:h-5.5 sm:min-w-5.5 sm:text-sm",
        sm: "h-5 min-w-5 rounded-[.25rem] px-[calc(--spacing(1)-1px)] text-xs sm:h-4 sm:min-w-4 sm:text-[.625rem]",
      },
      variant: {
        default:
          "bg-primary text-primary-foreground [button&,a&]:hover:bg-primary/90",
        destructive:
          "bg-destructive text-white [button&,a&]:hover:bg-destructive/90",
        error:
          "bg-destructive/8 text-destructive-foreground dark:bg-destructive/16",
        info: "bg-info/8 text-info-foreground dark:bg-info/16",
        outline:
          "border-input bg-background text-foreground dark:bg-input/32 [button&,a&]:hover:bg-accent/50 dark:[button&,a&]:hover:bg-input/48",
        secondary:
          "bg-secondary text-secondary-foreground [button&,a&]:hover:bg-secondary/90",
        success: "bg-success/8 text-success-foreground dark:bg-success/16",
        warning: "bg-warning/8 text-warning-foreground dark:bg-warning/16",
      },
    },
  },
);

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"];
  size?: VariantProps<typeof badgeVariants>["size"];
}

export function Badge({
  className,
  variant,
  size,
  render,
  ...props
}: BadgeProps): React.ReactElement {
  const defaultProps = {
    className: cn(badgeVariants({ className, size, variant })),
    "data-slot": "badge",
  };

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(defaultProps, props),
    render,
  });
}

// ---- inlined from registry/default/ui/stepper.tsx ----
type StepState = "completed" | "active" | "inactive";
type Orientation = "horizontal" | "vertical";

type StepperContextValue = {
  value: number;
  onValueChange?: (step: number) => void;
  orientation: Orientation;
};

const StepperContext = React.createContext<StepperContextValue | null>(null);

type StepperItemContextValue = {
  step: number;
  state: StepState;
  disabled: boolean;
};

const StepperItemContext = React.createContext<StepperItemContextValue | null>(
  null,
);

function useStepper() {
  const context = React.useContext(StepperContext);
  if (!context) throw new Error("Stepper parts must be used within <Stepper>.");
  return context;
}

function useStepperItem() {
  const context = React.useContext(StepperItemContext);
  if (!context) {
    throw new Error("Stepper item parts must be used within <StepperItem>.");
  }
  return context;
}

export function Stepper({
  value: valueProp,
  defaultValue = 1,
  onValueChange,
  orientation = "horizontal",
  className,
  ...props
}: Omit<React.ComponentProps<"ol">, "defaultValue"> & {
  /** The active step, starting at 1. Earlier steps show as completed. */
  value?: number;
  defaultValue?: number;
  /** Called when a step trigger is clicked. */
  onValueChange?: (step: number) => void;
  orientation?: Orientation;
}): React.ReactElement {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const value = valueProp ?? internalValue;

  const handleValueChange = (step: number) => {
    if (valueProp === undefined) setInternalValue(step);
    onValueChange?.(step);
  };

  return (
    <StepperContext.Provider
      value={{ onValueChange: handleValueChange, orientation, value }}
    >
      <ol
        className={cn(
          "group/stepper flex w-full",
          orientation === "horizontal" ? "items-start" : "flex-col",
          className,
        )}
        data-orientation={orientation}
        data-slot="stepper"
        {...props}
      />
    </StepperContext.Provider>
  );
}

export function StepperItem({
  step,
  completed,
  disabled = false,
  className,
  ...props
}: React.ComponentProps<"li"> & {
  step: number;
  /** Force the completed state, e.g. for a step finished out of order. */
  completed?: boolean;
  disabled?: boolean;
}): React.ReactElement {
  const { value, orientation } = useStepper();
  const state: StepState =
    completed || step < value
      ? "completed"
      : step === value
        ? "active"
        : "inactive";

  return (
    <StepperItemContext.Provider value={{ disabled, state, step }}>
      <li
        aria-current={state === "active" ? "step" : undefined}
        className={cn(
          "group/step relative flex not-last:flex-1",
          orientation === "horizontal"
            ? "flex-row items-start"
            : "flex-col items-stretch",
          className,
        )}
        data-disabled={disabled || undefined}
        data-slot="stepper-item"
        data-state={state}
        {...props}
      />
    </StepperItemContext.Provider>
  );
}

export function StepperTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<"button">): React.ReactElement {
  const { onValueChange, orientation } = useStepper();
  const { step, disabled } = useStepperItem();

  return (
    <button
      className={cn(
        "flex shrink-0 cursor-pointer gap-3 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-default disabled:opacity-64",
        orientation === "horizontal"
          ? "flex-col items-center text-center"
          : "items-start",
        className,
      )}
      data-slot="stepper-trigger"
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onValueChange?.(step);
      }}
      type="button"
      {...props}
    />
  );
}

export function StepperIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  const { step, state } = useStepperItem();

  return (
    <span
      className={cn(
        "relative flex size-7 shrink-0 items-center justify-center rounded-full border border-muted-foreground/32 bg-background font-medium text-muted-foreground text-xs tabular-nums transition-colors",
        "group-data-[state=active]/step:border-primary group-data-[state=active]/step:text-foreground group-data-[state=active]/step:ring-3 group-data-[state=active]/step:ring-primary/16",
        "group-data-[state=completed]/step:border-primary group-data-[state=completed]/step:bg-primary group-data-[state=completed]/step:text-primary-foreground",
        className,
      )}
      data-slot="stepper-indicator"
      {...props}
    >
      {children ??
        (state === "completed" ? (
          <CheckIcon aria-hidden="true" className="size-3.5" />
        ) : (
          step
        ))}
    </span>
  );
}

export function StepperTitle({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      className={cn(
        "block font-medium text-muted-foreground text-sm group-data-[state=active]/step:text-foreground group-data-[state=completed]/step:text-foreground",
        className,
      )}
      data-slot="stepper-title"
      {...props}
    />
  );
}

export function StepperDescription({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      className={cn("block text-muted-foreground text-xs", className)}
      data-slot="stepper-description"
      {...props}
    />
  );
}

export function StepperSeparator({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  const { orientation } = useStepper();

  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted-foreground/24 transition-colors group-last/step:hidden group-data-[state=completed]/step:bg-primary",
        orientation === "horizontal"
          ? "mx-2 mt-3.5 h-px flex-1"
          : "my-1 ms-3.5 min-h-6 w-px flex-1",
        className,
      )}
      data-slot="stepper-separator"
      {...props}
    />
  );
}

// title: Jump back to finished steps
"use client";

const steps = ["Details", "Pricing", "Media", "Publish"];

export default function Particle() {
  const [step, setStep] = useState(2);
  // Steps the user has already finished stay reachable after going back.
  const [furthest, setFurthest] = useState(3);

  return (
    <div className="flex w-full max-w-lg flex-col gap-5">
      <Stepper
        onValueChange={(next) => {
          setStep(next);
          setFurthest((f) => Math.max(f, next));
        }}
        value={step}
      >
        {steps.map((title, i) => (
          <StepperItem
            completed={i + 1 < furthest && i + 1 !== step}
            disabled={i + 1 > furthest}
            key={title}
            step={i + 1}
          >
            <StepperTrigger className="flex-row gap-2">
              <StepperIndicator />
              <StepperTitle className="max-sm:sr-only">{title}</StepperTitle>
            </StepperTrigger>
            <StepperSeparator />
          </StepperItem>
        ))}
      </Stepper>
      <div className="flex items-center justify-between rounded-xl border p-4 text-sm">
        <span>
          Editing <span className="font-medium">{steps[step - 1]}</span>
        </span>
        <Badge variant="outline">
          {furthest - 1} of {steps.length} done
        </Badge>
      </div>
      <p className="text-muted-foreground text-xs">
        Click any finished step to jump back to it.
      </p>
    </div>
  );
}
