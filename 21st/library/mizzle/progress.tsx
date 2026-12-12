"use client"

import * as React from "react"
import { Progress as Base } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"
import { useEntrance } from "@/hooks/use-entrance"
import { useMergedRef } from "@/hooks/use-merged-ref"
import { useOutgoing } from "@/hooks/use-outgoing"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

export type ProgressVariant = "bar" | "ticks"

export type ProgressProps = Omit<
  React.ComponentProps<typeof Base.Root>,
  "className" | "children"
> & {
  className?: string
  variant?: ProgressVariant
  label?: React.ReactNode
  renderValue?: (
    formattedValue: string | null,
    value: number | null
  ) => React.ReactNode
}

const SWAP_OUT = 150

function Figure({
  phase,
  children,
}: {
  phase: string
  children: React.ReactNode
}) {
  const reduce = useReducedMotion()
  const outgoing = useOutgoing(phase, children, SWAP_OUT)
  const leaving = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const el = leaving.current
    if (!el || reduce) return
    const fade = el.animate(
      [
        { opacity: 1, scale: 1, filter: "blur(0px)" },
        { opacity: 0, scale: 0.9, filter: "blur(2px)" },
      ],
      {
        duration: SWAP_OUT,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        fill: "forwards",
      }
    )
    return () => fade.cancel()
  }, [outgoing, reduce])

  return (
    <span className="inline-grid justify-items-end">
      {outgoing && !reduce && (
        <span
          key={outgoing.key}
          ref={leaving}
          aria-hidden
          className="col-start-1 row-start-1 origin-right"
        >
          {outgoing.node}
        </span>
      )}
      <span
        key={phase}
        className="col-start-1 row-start-1 origin-right [transition:opacity_250ms_cubic-bezier(0.22,1,0.36,1)_50ms,scale_250ms_cubic-bezier(0.22,1,0.36,1)_50ms,filter_250ms_cubic-bezier(0.22,1,0.36,1)_50ms] starting:scale-75 starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none"
      >
        {children}
      </span>
    </span>
  )
}

export function Progress({
  value,
  min = 0,
  max = 100,
  variant = "bar",
  label,
  renderValue,
  className,
  ref: forwardedRef,
  ...props
}: ProgressProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(ref, forwardedRef)
  const segment = React.useRef<HTMLSpanElement>(null)
  const shown = useEntrance(ref)
  const reduce = useReducedMotion()
  const indeterminate = value === null
  const ticks = variant === "ticks"
  const percent =
    value === null
      ? 0
      : Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
  const complete = value !== null && value >= max

  const [travelling, setTravelling] = React.useState(indeterminate)
  if (indeterminate && !travelling) setTravelling(true)

  React.useEffect(() => {
    const el = segment.current
    if (!el || !travelling || reduce) return
    const slide = el.animate(
      [{ translate: "-100% 0" }, { translate: "333% 0" }],
      {
        duration: 1500,
        iterations: Infinity,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      }
    )
    return () => slide.cancel()
  }, [travelling, reduce])

  const phase = indeterminate ? "wait" : complete ? "done" : "run"

  return (
    <Base.Root
      ref={mergedRef}
      value={value}
      min={min}
      max={max}
      className={cn(
        "group/progress flex w-full flex-col gap-2",
        ticks && "w-[calc(round(down,100%_-_1px,4px)_+_1px)]",
        className
      )}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-3">
        {label != null && (
          <Base.Label className="text-[13px] leading-5 font-medium tracking-[-0.006em] text-foreground">
            {label}
          </Base.Label>
        )}
        <Base.Value className="ml-auto text-[13px] leading-5 text-muted-foreground tabular-nums [transition:color_150ms_ease-out] group-data-complete/progress:text-foreground motion-reduce:transition-none">
          {(formatted, current) => (
            <Figure phase={phase}>
              {renderValue ? renderValue(formatted, current) : formatted}
            </Figure>
          )}
        </Base.Value>
      </div>
      <Base.Track
        className={cn(
          "relative w-full overflow-hidden",
          ticks
            ? "h-3 bg-foreground/[0.15] [mask-image:repeating-linear-gradient(to_right,#000_0,#000_1px,transparent_1px,transparent_4px)]"
            : "h-2 bg-foreground/[0.08]"
        )}
      >
        {travelling && (
          <span
            ref={segment}
            aria-hidden
            data-leaving={indeterminate ? undefined : ""}
            onTransitionEnd={() => {
              if (!indeterminate) setTravelling(false)
            }}
            className={cn(
              "absolute inset-y-0 left-0 w-[round(30%,4px)] [transition:opacity_200ms_cubic-bezier(0.4,0,1,1)] data-leaving:opacity-0 motion-reduce:transition-none",
              ticks
                ? "bg-[linear-gradient(to_right,transparent,var(--primary)_75%,transparent)]"
                : "bg-primary",
              reduce && "translate-x-[100%]"
            )}
          />
        )}
        <Base.Indicator
          className="h-full bg-primary [transition:width_500ms_cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
          style={{
            width:
              indeterminate || !shown
                ? "0px"
                : ticks
                  ? `max(0px, round(${percent / 100} * (100% + 3px), 4px) - 3px)`
                  : `round(${percent}%, 1px)`,
          }}
        />
      </Base.Track>
    </Base.Root>
  )
}
