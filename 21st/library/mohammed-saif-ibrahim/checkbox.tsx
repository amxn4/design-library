/**
 * Checkbox
 * Ported from labanaat (packages/ui/src/components/checkbox/Checkbox.tsx)
 * MIT License — Copyright (c) 2026 Mohammed Saif Ibrahim
 * https://github.com/Mohammed-Saif-Ibrahim/labanaat/blob/main/LICENSE
 */
import * as React from "react";
import * as RadixCheckbox from "@radix-ui/react-checkbox";
import { cn } from "./checkbox-utils/cn";
import { useUiId } from "./checkbox-utils/use-id";

export interface CheckboxProps extends Omit<
  React.ComponentPropsWithoutRef<typeof RadixCheckbox.Root>,
  "asChild"
> {
  label?: React.ReactNode;
  description?: string;
}

/** Checkbox built on Radix's primitive for correct tri-state (checked/unchecked/indeterminate) semantics. */
export const Checkbox = React.forwardRef<
  React.ElementRef<typeof RadixCheckbox.Root>,
  CheckboxProps
>(({ className, label, description, id, ...props }, ref) => {
  const autoId = useUiId("checkbox");
  const checkboxId = id ?? autoId;
  return (
    <div className="flex items-start gap-2">
      <RadixCheckbox.Root
        ref={ref}
        id={checkboxId}
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0 rounded-[var(--ui-radius-sm)] border border-[var(--ui-border-strong)] bg-[var(--ui-bg)]",
          "data-[state=checked]:bg-[var(--ui-primary)] data-[state=checked]:border-[var(--ui-primary)]",
          "focus-visible:outline-none focus-visible:shadow-[var(--ui-focus-ring)]",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      >
        <RadixCheckbox.Indicator className="flex items-center justify-center text-[var(--ui-fg-on-primary)]">
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 5L4 8L9 2"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      {(label || description) && (
        <div className="grid gap-0.5 leading-none">
          {label && (
            <label
              htmlFor={checkboxId}
              className="text-[var(--ui-text-sm)] font-medium text-[var(--ui-fg)]"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-[var(--ui-text-xs)] text-[var(--ui-fg-muted)]">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
});
Checkbox.displayName = "Checkbox";

export default Checkbox;
