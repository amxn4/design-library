"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export function BjorkCheckbox({
  className,
  ...props
}: React.ComponentProps<typeof Checkbox>) {
  return (
    <Checkbox
      className={cn(
        "size-5 rounded-[7px] border-[color:var(--bjork-border-strong)] bg-[var(--bjork-bg)] text-white shadow-[var(--bjork-shadow-soft)] transition-[background-color,border-color,box-shadow,color] duration-200 data-[state=checked]:border-[#ec5c13] data-[state=checked]:bg-[#ec5c13] focus-visible:ring-[#ec5c13]/35 dark:border-[color:var(--bjork-border-muted)] dark:bg-[var(--bjork-surface)] dark:text-[color:var(--bjork-text)] dark:shadow-[var(--bjork-shadow-surface)] dark:hover:bg-[var(--bjork-surface-hover)] dark:data-[state=checked]:border-[color:var(--bjork-border-muted)] dark:data-[state=checked]:bg-[var(--bjork-surface)] dark:data-[state=checked]:text-[color:var(--bjork-text)] dark:data-[state=checked]:shadow-[var(--bjork-shadow-surface)]",
        className,
      )}
      {...props}
    />
  );
}
"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer border-input dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
