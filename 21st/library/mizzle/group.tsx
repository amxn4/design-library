"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type GroupOrientation = "horizontal" | "vertical"

const OrientationContext = React.createContext<GroupOrientation>("horizontal")

const JOIN: Record<GroupOrientation, string> = {
  horizontal: cn(
    "flex-row",
    "[&>*:not([data-base-ui-focus-guard],[aria-owns])~*:not([data-base-ui-focus-guard],[aria-owns])]:-ml-px [&>*:not([data-base-ui-focus-guard],[aria-owns])~*:not([data-base-ui-focus-guard],[aria-owns])]:rounded-l-none [&>*:not([data-base-ui-focus-guard],[aria-owns]):has(~*:not([data-base-ui-focus-guard],[aria-owns]))]:rounded-r-none"
  ),
  vertical: cn(
    "flex-col",
    "[&>*:not([data-base-ui-focus-guard],[aria-owns])~*:not([data-base-ui-focus-guard],[aria-owns])]:-mt-px [&>*:not([data-base-ui-focus-guard],[aria-owns])~*:not([data-base-ui-focus-guard],[aria-owns])]:rounded-t-none [&>*:not([data-base-ui-focus-guard],[aria-owns]):has(~*:not([data-base-ui-focus-guard],[aria-owns]))]:rounded-b-none"
  ),
}

export type GroupSize = "sm" | "md"

const SIZE: Record<GroupOrientation, Record<GroupSize, string>> = {
  horizontal: {
    sm: cn(
      "[&>*:not([role=separator],[data-base-ui-focus-guard],[aria-owns])]:h-7! [&>*:not([role=separator],[data-base-ui-focus-guard],[aria-owns])]:text-[13px]!",
      "[&>input]:rounded-[max(0px,calc(var(--radius-control,10px)_-_3px))] [&>[data-slot=group-text]]:rounded-[max(0px,calc(var(--radius-control,10px)_-_3px))]",
      "[&>button:not([data-icon])]:px-3! [&>button:not([data-icon])]:w-[calc-size(fit-content,round(up,size,1px))] [&>button:not([data-icon]):is(:has(+button[data-icon]),:has(+[role=separator]+button[data-icon]))]:pr-2.25! [&>button[data-icon]]:w-7! [&>button[data-icon]]:px-0!"
    ),
    md: cn(
      "[&>*:not([role=separator],[data-base-ui-focus-guard],[aria-owns])]:h-8! [&>*:not([role=separator],[data-base-ui-focus-guard],[aria-owns])]:text-[13px]!",
      "[&>input]:rounded-[max(0px,calc(var(--radius-control,10px)_-_2px))] [&>[data-slot=group-text]]:rounded-[max(0px,calc(var(--radius-control,10px)_-_2px))]",
      "[&>button:not([data-icon])]:px-4! [&>button:not([data-icon])]:w-[calc-size(fit-content,round(up,size,1px))] [&>button:not([data-icon]):is(:has(+button[data-icon]),:has(+[role=separator]+button[data-icon]))]:pr-2.5! [&>button[data-icon]]:w-8! [&>button[data-icon]]:px-0!"
    ),
  },
  vertical: {
    sm: cn(
      "[&>*:not([role=separator],[data-base-ui-focus-guard],[aria-owns])]:text-[13px]!",
      "[&>button]:size-7! [&>button]:px-0!"
    ),
    md: cn(
      "[&>*:not([role=separator],[data-base-ui-focus-guard],[aria-owns])]:text-[13px]!",
      "[&>button]:size-8! [&>button]:px-0!"
    ),
  },
}

const FIELD = cn(
  "[&>input]:bg-background [&>input]:shadow-[var(--edge-hairline,inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_13%,transparent))] dark:[&>input]:bg-background",
  "[&>[data-slot=group-text]]:shadow-[var(--edge-hairline,inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_13%,transparent))]"
)

export type GroupProps = React.ComponentProps<"div"> & {
  orientation?: GroupOrientation
  size?: GroupSize
}

export function Group({
  orientation = "horizontal",
  size = "md",
  className,
  ...props
}: GroupProps) {
  return (
    <OrientationContext.Provider value={orientation}>
      <div
        role="group"
        data-orientation={orientation}
        className={cn(
          "isolate inline-flex items-stretch",
          "[&>*]:relative [&>*]:min-w-0 [&>*:hover]:z-[1] [&>*[data-popup-open]]:z-[1] [&>*:focus-visible]:z-[2] [&>*:focus-visible]:outline-offset-0! [&>*:active]:scale-100!",
          JOIN[orientation],
          SIZE[orientation][size],
          FIELD,
          className
        )}
        {...props}
      />
    </OrientationContext.Provider>
  )
}

export function GroupSeparator({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const orientation = React.useContext(OrientationContext)
  return (
    <div
      role="separator"
      aria-orientation={
        orientation === "horizontal" ? "vertical" : "horizontal"
      }
      className={cn(
        "pointer-events-none relative z-[3] shrink-0 self-stretch bg-primary-foreground/15",
        orientation === "horizontal" ? "my-2 w-px" : "mx-2 h-px",
        className
      )}
      {...props}
    />
  )
}

export function GroupText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="group-text"
      className={cn(
        "inline-flex h-9 w-[calc-size(fit-content,round(up,size,1px))] shrink-0 items-center rounded-[var(--radius-control,10px)] px-3 text-[14px] leading-5 text-muted-foreground select-none",
        "bg-foreground/[0.04] dark:bg-foreground/[0.06]",
        className
      )}
      {...props}
    />
  )
}
