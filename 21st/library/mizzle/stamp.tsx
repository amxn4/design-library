"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { SPECKLE, SPECKLE_SIZE } from "@/utils/speckle"

export interface StampProps extends React.ComponentProps<"span"> {
  stamped?: boolean
  color?: string
  angle?: number
  shape?: "rect" | "round"
}

const SHAPE = {
  rect: "rounded-[0.18em] px-[0.7em] py-[0.32em]",
  round: "aspect-square items-center justify-center rounded-full p-[0.9em]",
} as const

export function Stamp({
  stamped = true,
  color = "oklch(0.56 0.15 28)",
  angle = -8,
  shape = "rect",
  className,
  style,
  children,
  ref,
  ...props
}: StampProps) {
  return (
    <span
      ref={ref}
      data-stamped={stamped ? "" : undefined}
      aria-hidden={stamped ? undefined : true}
      className={cn(
        "pointer-events-none inline-flex border-[0.14em] border-current font-extrabold tracking-[0.08em] text-(--stamp-ink) uppercase select-none",
        "outline-[0.05em] -outline-offset-[0.3em] outline-current outline-solid",
        "[mask-image:var(--stamp-speckle)] [mask-size:var(--stamp-speckle-size)]",
        "[rotate:var(--stamp-angle)] scale-[1.35] opacity-0 blur-[3px] [transition:opacity_150ms_ease-out,scale_150ms_ease-out,filter_150ms_ease-out]",
        "data-stamped:scale-100 data-stamped:opacity-90 data-stamped:blur-[0px] data-stamped:duration-[400ms] data-stamped:ease-[cubic-bezier(0.32,0.72,0,1)]",
        "motion-reduce:transition-none",
        SHAPE[shape],
        className
      )}
      style={
        {
          "--stamp-ink": color,
          "--stamp-angle": `${angle}deg`,
          "--stamp-speckle": SPECKLE,
          "--stamp-speckle-size": SPECKLE_SIZE,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {children}
    </span>
  )
}
