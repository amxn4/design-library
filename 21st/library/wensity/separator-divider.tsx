"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type SeparatorOrientation = "horizontal" | "vertical";
export type SeparatorVariant = "default" | "gradient" | "dashed";
export type SeparatorLabelPosition = "start" | "center" | "end";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: SeparatorOrientation;
  variant?: SeparatorVariant;
  label?: React.ReactNode;
  labelPosition?: SeparatorLabelPosition;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    {
      className,
      orientation = "horizontal",
      variant = "default",
      label,
      labelPosition = "center",
      ...props
    },
    ref
  ) => {
    const isHorizontal = orientation === "horizontal";

    // Style builders for line elements
    const getLineStyles = (isFirst: boolean) => {
      return cn(
        isHorizontal ? "h-px w-full" : "w-px h-full self-stretch",
        // Default Solid Styling
        variant === "default" && "bg-[var(--border)]",
        // Gradient Styling
        variant === "gradient" && [
          isHorizontal
            ? isFirst
              ? "bg-gradient-to-r from-transparent via-[var(--border)] to-[var(--border)]"
              : "bg-gradient-to-r from-[var(--border)] via-[var(--border)] to-transparent"
            : isFirst
            ? "bg-gradient-to-b from-transparent via-[var(--border)] to-[var(--border)]"
            : "bg-gradient-to-b from-[var(--border)] via-[var(--border)] to-transparent",
        ],
        // Dashed Styling (Uses border rather than background fill)
        variant === "dashed" && [
          isHorizontal
            ? "border-t border-dashed border-[var(--border)]"
            : "border-l border-dashed border-[var(--border)]",
        ]
      );
    };

    // If no label, render a single straight line
    if (!label) {
      return (
        <div data-wensity-primitive=""
          ref={ref}
          role="separator"
          aria-orientation={orientation}
          className={cn(
            isHorizontal ? "h-px w-full" : "w-px h-full self-stretch",
            // Single line background config
            variant === "default" && "bg-[var(--border)]",
            variant === "gradient" && [
              isHorizontal
                ? "bg-gradient-to-r from-transparent via-[var(--border)] to-transparent"
                : "bg-gradient-to-b from-transparent via-[var(--border)] to-transparent",
            ],
            variant === "dashed" && [
              isHorizontal
                ? "border-t border-dashed border-[var(--border)]"
                : "border-l border-dashed border-[var(--border)]",
            ],
            className
          )}
          {...props}
        />
      );
    }

    // Label position alignment sizes for the surrounding lines
    const line1Flex =
      labelPosition === "start"
        ? isHorizontal
          ? "w-8 shrink-0"
          : "h-8 shrink-0"
        : "flex-1";
    const line2Flex =
      labelPosition === "end"
        ? isHorizontal
          ? "w-8 shrink-0"
          : "h-8 shrink-0"
        : "flex-1";

    return (
      <div data-wensity-primitive=""
        ref={ref}
        role="separator"
        aria-orientation={orientation}
        className={cn(
          "flex items-center text-[var(--muted-foreground)] select-none",
          isHorizontal
            ? "flex-row w-full gap-3 text-[11px] font-semibold tracking-wider"
            : "flex-col h-full gap-3 py-1 text-[10px] font-semibold tracking-wider",
          className
        )}
        {...props}
      >
        <div className={cn(getLineStyles(true), line1Flex)} />
        <span className="shrink-0 text-[10px] uppercase text-[var(--muted-foreground)]">
          {label}
        </span>
        <div className={cn(getLineStyles(false), line2Flex)} />
      </div>
    );
  }
);
Separator.displayName = "Separator";
