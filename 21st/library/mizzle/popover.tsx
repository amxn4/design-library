"use client"

import * as React from "react"
import { Popover as Base } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

type Styled<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { className?: string }

export const Popover = Base.Root
export const PopoverTrigger = Base.Trigger
export const PopoverClose = Base.Close
export const createPopoverHandle = Base.createHandle

export type PopoverContentProps = Styled<typeof Base.Popup> &
  Pick<
    React.ComponentProps<typeof Base.Positioner>,
    "side" | "align" | "sideOffset" | "alignOffset"
  >

export function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset,
  className,
  ...props
}: PopoverContentProps) {
  return (
    <Base.Portal>
      <Base.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <Base.Popup
          className={cn(
            "max-h-(--available-height) w-[320px] max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-[var(--radius-menu,12px)] bg-[color-mix(in_oklab,var(--foreground)_6%,var(--background))] dark:bg-[color-mix(in_oklab,var(--foreground)_10%,var(--background))] p-3 text-popover-foreground outline-hidden",
            "[transition:opacity_250ms_cubic-bezier(0.22,1,0.36,1),scale_250ms_cubic-bezier(0.22,1,0.36,1)]",
            "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
            "data-ending-style:scale-[0.99] data-ending-style:opacity-0 data-ending-style:[transition:opacity_150ms_cubic-bezier(0.22,1,0.36,1),scale_150ms_cubic-bezier(0.22,1,0.36,1)]",
            "data-instant:transition-none motion-reduce:transition-none",
            className
          )}
          {...props}
        />
      </Base.Positioner>
    </Base.Portal>
  )
}

export function PopoverTitle({
  className,
  ...props
}: Styled<typeof Base.Title>) {
  return (
    <Base.Title
      className={cn(
        "text-[14px] leading-5 font-medium tracking-[-0.006em] text-foreground",
        className
      )}
      {...props}
    />
  )
}

export function PopoverDescription({
  className,
  ...props
}: Styled<typeof Base.Description>) {
  return (
    <Base.Description
      className={cn(
        "text-[13px] leading-5 text-pretty text-foreground/65 dark:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}
