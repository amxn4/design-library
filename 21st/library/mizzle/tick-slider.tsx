"use client"

import * as React from "react"
import { Slider } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"

export interface TickSliderProps extends Omit<
  React.ComponentProps<typeof Slider.Root>,
  "value" | "defaultValue" | "onValueChange" | "children"
> {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  ticks?: number
  majorEvery?: number
  color?: string
  "aria-label"?: string
  getValueText?: (value: number) => string
}

const LARGE_STEPS = 10
const GLIDE = "200ms cubic-bezier(0.22, 1, 0.36, 1)"
const SETTLE = "300ms cubic-bezier(0.32, 0.72, 0, 1)"

export function TickSlider({
  min = 0,
  max = 1,
  step = 0.01,
  largeStep = (max - min) / LARGE_STEPS,
  value: controlled,
  defaultValue,
  onValueChange,
  ticks = 66,
  majorEvery = 5,
  color = "#ff4b4b",
  getValueText,
  className,
  "aria-label": label,
  ...props
}: TickSliderProps) {
  const [own, setOwn] = React.useState(defaultValue ?? min)
  const value = Math.min(max, Math.max(min, controlled ?? own))

  return (
    <Slider.Root
      value={value}
      onValueChange={(next) => {
        const number = next as number
        if (controlled === undefined) setOwn(number)
        onValueChange?.(number)
      }}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      className={cn("w-full", className)}
      {...props}
    >
      <Slider.Control
        className={cn(
          "flex h-10 w-full cursor-pointer touch-none items-center rounded-[calc(var(--radius-menu,12px)_+_4px)] bg-foreground/[0.06] px-4 text-foreground select-none",
          "outline-2 outline-offset-0 outline-transparent [transition:outline-color_150ms_ease-out,outline-offset_150ms_ease-out] has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50"
        )}
      >
        <Slider.Track className="relative flex h-full w-full items-center justify-between">
          {Array.from({ length: ticks }, (_, index) => (
            <span
              key={index}
              aria-hidden
              className={cn(
                "h-3 w-px shrink-0 bg-current",
                majorEvery > 0 && index % majorEvery === 0
                  ? "opacity-55"
                  : "opacity-15"
              )}
            />
          ))}

          <Slider.Thumb
            aria-label={label}
            getAriaValueText={
              getValueText ? (_, current) => getValueText(current) : undefined
            }
            className="h-4 w-[3px] rounded-full data-dragging:h-5 motion-reduce:transition-none!"
            style={{
              backgroundColor: color,
              transition: `inset-inline-start ${GLIDE}, left ${GLIDE}, height ${SETTLE}`,
            }}
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  )
}
