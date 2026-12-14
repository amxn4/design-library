"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cva, type VariantProps } from "class-variance-authority"
import { StarIcon } from "lucide-react"
import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/rating.tsx ----
const ratingStarVariants = cva("shrink-0", {
  defaultVariants: {
    size: "default",
  },
  variants: {
    size: {
      default: "size-5",
      lg: "size-7",
      sm: "size-4",
    },
  },
});

// Rating stars stay amber in every theme, like the stars people know from reviews.
const FILLED = "fill-amber-400 text-amber-400";
const EMPTY = "fill-muted-foreground/16 text-muted-foreground/32";

export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  size,
  className,
  disabled,
  readOnly,
  ...props
}: Omit<
  RadioGroupPrimitive.Props<number>,
  "value" | "defaultValue" | "onValueChange"
> &
  VariantProps<typeof ratingStarVariants> & {
    /** Selected rating from 1 to `max`; 0 means none yet. */
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    max?: number;
  }): React.ReactElement {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [hovered, setHovered] = React.useState<number | null>(null);
  const value = valueProp ?? internalValue;
  const shown = hovered ?? value;
  const interactive = !disabled && !readOnly;

  return (
    <RadioGroupPrimitive<number>
      className={cn(
        "inline-flex items-center gap-0.5 data-disabled:opacity-64",
        className,
      )}
      data-slot="rating"
      disabled={disabled}
      onPointerLeave={() => setHovered(null)}
      onValueChange={(next) => {
        if (valueProp === undefined) setInternalValue(next);
        onValueChange?.(next);
      }}
      readOnly={readOnly}
      value={value}
      {...props}
    >
      {Array.from({ length: max }, (_, i) => {
        const star = i + 1;
        return (
          <RadioPrimitive.Root
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            className={cn(
              "rounded-sm outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
              interactive && "cursor-pointer hover:scale-110",
            )}
            data-slot="rating-item"
            key={star}
            onPointerEnter={() => interactive && setHovered(star)}
            value={star}
          >
            <StarIcon
              aria-hidden="true"
              className={cn(
                ratingStarVariants({ size }),
                "transition-colors",
                star <= shown ? FILLED : EMPTY,
              )}
            />
          </RadioPrimitive.Root>
        );
      })}
    </RadioGroupPrimitive>
  );
}

/** Read-only display that can show fractions, e.g. an average of 4.6. */
export function RatingDisplay({
  value,
  max = 5,
  size,
  className,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof ratingStarVariants> & {
    value: number;
    max?: number;
  }): React.ReactElement {
  return (
    <div
      aria-label={`${value} out of ${max} stars`}
      className={cn("inline-flex items-center gap-0.5", className)}
      data-slot="rating-display"
      role="img"
      {...props}
    >
      {Array.from({ length: max }, (_, i) => {
        const fill = Math.min(Math.max(value - i, 0), 1);
        return (
          <span className="relative inline-flex" key={String(i)}>
            <StarIcon
              aria-hidden="true"
              className={cn(ratingStarVariants({ size }), EMPTY)}
            />
            {fill > 0 && (
              <span
                className="absolute inset-y-0 start-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <StarIcon
                  aria-hidden="true"
                  className={cn(ratingStarVariants({ size }), FILLED)}
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

// title: Rating sizes, disabled and fractional read-only

export default function Particle() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex items-center gap-3">
        <Rating aria-label="Small" defaultValue={3} size="sm" />
        <span className="text-muted-foreground">Small</span>
      </div>
      <div className="flex items-center gap-3">
        <Rating aria-label="Default" defaultValue={4} />
        <span className="text-muted-foreground">Default</span>
      </div>
      <div className="flex items-center gap-3">
        <Rating aria-label="Large" defaultValue={5} size="lg" />
        <span className="text-muted-foreground">Large</span>
      </div>
      <div className="flex items-center gap-3">
        <Rating aria-label="Disabled" defaultValue={2} disabled />
        <span className="text-muted-foreground">Disabled</span>
      </div>
      <div className="flex items-center gap-3">
        <RatingDisplay value={3.7} />
        <span className="text-muted-foreground">3.7, read-only</span>
      </div>
    </div>
  );
}
