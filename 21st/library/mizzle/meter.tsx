"use client"

import * as React from "react"
import { Meter as Base } from "@base-ui/react/meter"

import { cn } from "@/lib/utils"
import { NumberRoll } from "@/components/mizzle/text/number-roll"
import { useEntrance } from "@/hooks/use-entrance"
import { useMergedRef } from "@/hooks/use-merged-ref"

export type MeterVariant = "bar" | "ticks"

export type MeterProps = Omit<
  React.ComponentProps<typeof Base.Root>,
  "className" | "children"
> & {
  className?: string
  variant?: MeterVariant
  label?: React.ReactNode
  renderValue?: (
    formattedValue: string,
    value: number,
    figure: React.ReactNode
  ) => React.ReactNode
}

export function Meter({
  value,
  min = 0,
  max = 100,
  format,
  locale,
  variant = "bar",
  label,
  renderValue,
  className,
  ref: forwardedRef,
  ...props
}: MeterProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(ref, forwardedRef)
  const shown = useEntrance(ref)
  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)))
  const ticks = variant === "ticks"

  const figure = (
    <NumberRoll
      value={format ? Math.min(max, Math.max(min, value)) : ratio}
      format={format ?? { style: "percent" }}
      locale={locale as string | string[] | undefined}
      duration={0.6}
      stagger={0.03}
    />
  )

  return (
    <Base.Root
      ref={mergedRef}
      value={value}
      min={min}
      max={max}
      format={format}
      locale={locale}
      className={cn(
        "flex w-full flex-col gap-2",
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
        <Base.Value className="ml-auto text-[13px] leading-5 text-muted-foreground tabular-nums">
          {(formatted, current) =>
            renderValue ? renderValue(formatted, current, figure) : figure
          }
        </Base.Value>
      </div>
      <Base.Track
        className={cn(
          "w-full overflow-hidden",
          ticks
            ? "h-3 bg-foreground/[0.15] [mask-image:repeating-linear-gradient(to_right,#000_0,#000_1px,transparent_1px,transparent_4px)]"
            : "h-2 bg-foreground/[0.08]"
        )}
      >
        <Base.Indicator
          className="h-full bg-primary [transition:width_500ms_cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
          style={{
            width: shown
              ? ticks
                ? `max(0px, round(${ratio} * (100% + 3px), 4px) - 3px)`
                : `round(${ratio * 100}%, 1px)`
              : "0px",
          }}
        />
      </Base.Track>
    </Base.Root>
  )
}
