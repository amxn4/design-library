"use client"

import * as React from "react"
import { OTPField as Base } from "@base-ui/react/otp-field"

import { cn } from "@/lib/utils"
import { inputClass } from "@/components/mizzle/forms/input"

export type OTPFieldProps = Omit<
  React.ComponentProps<typeof Base.Root>,
  "className" | "children" | "length" | "onValueComplete"
> & {
  className?: string
  length?: number
  groupSize?: number
  onComplete?: (value: string) => void
}

const SLOT = "text-center text-[18px] leading-6 font-medium tabular-nums"

export function OTPField({
  length = 6,
  groupSize = length,
  value: controlled,
  defaultValue = "",
  onValueChange,
  onComplete,
  mask,
  autoComplete = "one-time-code",
  className,
  ...props
}: OTPFieldProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const [mark, setMark] = React.useState({ index: 0, on: false, epoch: 0 })
  const value = controlled ?? own
  const groups = Math.ceil(length / groupSize)

  return (
    <Base.Root
      length={length}
      value={value}
      mask={mask}
      autoComplete={autoComplete}
      onValueChange={(next, details) => {
        if (controlled === undefined) setOwn(next)
        onValueChange?.(next, details)
      }}
      onValueComplete={(next) => onComplete?.(next)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setMark((current) => ({ ...current, on: false }))
      }}
      className={cn(
        inputClass,
        "relative flex h-11 w-fit items-stretch px-0",
        "has-focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] data-invalid:has-focus-visible:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_3px_color-mix(in_oklab,var(--destructive)_16%,transparent)]",
        className
      )}
      {...props}
    >
      <span
        key={mark.epoch}
        aria-hidden
        data-on={mark.on ? "" : undefined}
        style={
          {
            "--i": mark.index,
            "--g": Math.floor(mark.index / groupSize),
          } as React.CSSProperties
        }
        className="pointer-events-none absolute top-1 left-1 h-9 w-8 translate-x-[calc(var(--i)*40px+var(--g)*24px)] rounded-[var(--radius-small,6px)] bg-foreground/[0.1] opacity-0 dark:bg-foreground/[0.15] [transition:translate_250ms_cubic-bezier(0.4,0,0.2,1),opacity_150ms_ease-out] starting:opacity-0 data-on:opacity-100 motion-reduce:transition-none"
      />
      {Array.from({ length: groups }, (_unused, group) => (
        <React.Fragment key={group}>
          {group > 0 && (
            <Base.Separator className="flex w-6 shrink-0 items-center justify-center pb-px before:h-px before:w-2 before:bg-foreground/25" />
          )}
          {Array.from(
            { length: Math.min(groupSize, length - group * groupSize) },
            (_slot, offset) => {
              const index = group * groupSize + offset
              const char = value[index]
              return (
                <span
                  key={index}
                  onFocus={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.currentTarget.ownerDocument.activeElement
                      )
                    )
                      return
                    setMark((current) => ({
                      index,
                      on: true,
                      epoch: current.on ? current.epoch : current.epoch + 1,
                    }))
                  }}
                  className={cn(
                    "relative w-10 shrink-0",
                    offset > 0 &&
                      "before:absolute before:inset-y-3 before:left-0 before:w-px before:bg-foreground/10"
                  )}
                >
                  <Base.Input
                    aria-label={
                      index === 0
                        ? undefined
                        : `Character ${index + 1} of ${length}`
                    }
                    className={cn(
                      SLOT,
                      "peer size-full min-w-0 bg-transparent p-0 text-transparent caret-foreground outline-hidden selection:bg-transparent disabled:cursor-not-allowed disabled:text-transparent data-disabled:text-transparent"
                    )}
                  />
                  {char && (
                    <span
                      key={char}
                      aria-hidden
                      className={cn(
                        SLOT,
                        "pointer-events-none absolute inset-0 grid place-items-center text-foreground peer-data-disabled:text-muted-foreground",
                        "[transition:opacity_150ms_cubic-bezier(0.22,1,0.36,1),translate_150ms_cubic-bezier(0.22,1,0.36,1)] starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
                      )}
                    >
                      {mask ? "•" : char}
                    </span>
                  )}
                </span>
              )
            }
          )}
        </React.Fragment>
      ))}
    </Base.Root>
  )
}
