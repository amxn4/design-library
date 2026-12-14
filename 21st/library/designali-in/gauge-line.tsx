"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const GAUGE_NAME = "Gauge"
const INDICATOR_NAME = "GaugeIndicator"
const TRACK_NAME = "GaugeTrack"
const RANGE_NAME = "GaugeRange"
const VALUE_TEXT_NAME = "GaugeValueText"
const LABEL_NAME = "GaugeLabel"

const DEFAULT_MAX = 100
const DEFAULT_SIZE = 180
const DEFAULT_SEGMENTS = 60
const DEFAULT_GAP = 4
const DEFAULT_THICKNESS = 3
const DEFAULT_START_ANGLE = 0
const DEFAULT_END_ANGLE = 360
const DEFAULT_INNER_RADIUS_OFFSET = 24

type GaugeState = "loading" | "complete" | "indeterminate"

type GaugeContextValue = {
  value: number | null
  valueText: string | undefined
  min: number
  max: number
  percentage: number | null
  state: GaugeState

  size: number
  center: number
  thickness: number
  gap: number
  segments: number

  startAngle: number
  endAngle: number

  tickInnerRadius: number
  tickOuterRadius: number

  valueTextId: string
  labelId: string
}

const GaugeContext =
  React.createContext<GaugeContextValue | null>(null)

function useGaugeContext(componentName: string) {
  const context = React.useContext(GaugeContext)

  if (!context) {
    throw new Error(
      `${componentName} must be used inside <Gauge>.`,
    )
  }

  return context
}

/* -------------------------------------------------------------------------- */
/* Utilities                                                                  */
/* -------------------------------------------------------------------------- */

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angle: number,
) {
  const radians = ((angle - 90) * Math.PI) / 180

  return {
    x: centerX + radius * Math.cos(radians),
    y: centerY + radius * Math.sin(radians),
  }
}

function getPercentage(
  value: number,
  min: number,
  max: number,
) {
  if (max === min) {
    return 100
  }

  return clamp(
    ((value - min) / (max - min)) * 100,
    0,
    100,
  )
}

function getState(
  value: number | null,
  max: number,
): GaugeState {
  if (value === null) {
    return "indeterminate"
  }

  return value >= max ? "complete" : "loading"
}

function getTickAngles(
  startAngle: number,
  endAngle: number,
  segments: number,
) {
  const totalAngle = endAngle - startAngle
  const step = totalAngle / segments

  return Array.from(
    { length: segments },
    (_, index) =>
      startAngle + step * (index + 0.5),
  )
}

function getEffectiveSegments(
  radius: number,
  thickness: number,
  gap: number,
  segments: number,
) {
  const circumference = 2 * Math.PI * radius

  const minimumSpacing = Math.max(
    1,
    thickness + gap,
  )

  const maximumSegments = Math.max(
    1,
    Math.floor(
      circumference / minimumSpacing,
    ),
  )

  return Math.min(
    segments,
    maximumSegments,
  )
}

/* -------------------------------------------------------------------------- */
/* Gauge Props                                                                */
/* -------------------------------------------------------------------------- */

export interface GaugeProps
  extends Omit<
    React.ComponentProps<"div">,
    "children"
  > {
  /**
   * Current value of the gauge.
   */
  value?: number | null

  /**
   * Minimum value.
   */
  min?: number

  /**
   * Maximum value.
   */
  max?: number

  /**
   * Diameter of the gauge.
   */
  size?: number

  /**
   * Thickness of each gauge segment.
   */
  thickness?: number

  /**
   * Space between gauge segments.
   */
  gap?: number

  /**
   * Number of segments around the gauge.
   */
  segments?: number

  /**
   * Starting angle in degrees.
   */
  startAngle?: number

  /**
   * Ending angle in degrees.
   */
  endAngle?: number

  /**
   * Inner radius of each segment.
   */
  tickInnerRadius?: number

  /**
   * Outer radius of each segment.
   */
  tickOuterRadius?: number

  /**
   * Custom text displayed inside the gauge.
   */
  getValueText?: (
    value: number,
    min: number,
    max: number,
  ) => string

  /**
   * Optional accessible label.
   */
  "aria-label"?: string

  /**
   * Optional accessible labelled-by reference.
   */
  "aria-labelledby"?: string
}

/* -------------------------------------------------------------------------- */
/* Gauge                                                                      */
/* -------------------------------------------------------------------------- */

function Gauge({
  value: valueProp = null,
  min = 0,
  max = DEFAULT_MAX,

  size = DEFAULT_SIZE,

  thickness = DEFAULT_THICKNESS,
  gap = DEFAULT_GAP,
  segments = DEFAULT_SEGMENTS,

  startAngle = DEFAULT_START_ANGLE,
  endAngle = DEFAULT_END_ANGLE,

  tickInnerRadius,
  tickOuterRadius,

  getValueText = (value, minValue, maxValue) =>
    `${Math.round(
      getPercentage(
        value,
        minValue,
        maxValue,
      ),
    )}%`,

  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: GaugeProps) {
  const safeMin = Number.isFinite(min) ? min : 0

  const safeMax =
    Number.isFinite(max) && max > safeMin
      ? max
      : safeMin + 1

  const safeSize =
    Number.isFinite(size) && size > 0
      ? size
      : DEFAULT_SIZE

  const safeThickness =
    Number.isFinite(thickness) &&
    thickness > 0
      ? thickness
      : DEFAULT_THICKNESS

  const safeGap =
    Number.isFinite(gap) && gap >= 0
      ? gap
      : DEFAULT_GAP

  const safeSegments =
    Number.isInteger(segments) &&
    segments > 0
      ? segments
      : DEFAULT_SEGMENTS

  const center = safeSize / 2

  const radius = Math.max(
    0,
    (safeSize - safeThickness) / 2,
  )

  const effectiveSegments =
    getEffectiveSegments(
      radius,
      safeThickness,
      safeGap,
      safeSegments,
    )

  const safeValue =
    valueProp === null ||
    valueProp === undefined ||
    !Number.isFinite(valueProp)
      ? null
      : clamp(
          valueProp,
          safeMin,
          safeMax,
        )

  const percentage =
    safeValue === null
      ? null
      : getPercentage(
          safeValue,
          safeMin,
          safeMax,
        )

  const state = getState(
    safeValue,
    safeMax,
  )

  const valueText =
    safeValue === null
      ? undefined
      : getValueText(
          safeValue,
          safeMin,
          safeMax,
        )

  const outerRadius =
    tickOuterRadius ??
    radius

  const innerRadius =
    tickInnerRadius ??
    Math.max(
      0,
      radius - DEFAULT_INNER_RADIUS_OFFSET,
    )

  const valueTextId = React.useId()
  const labelId = React.useId()

  const contextValue =
    React.useMemo<GaugeContextValue>(
      () => ({
        value: safeValue,
        valueText,

        min: safeMin,
        max: safeMax,

        percentage,
        state,

        size: safeSize,
        center,

        thickness: safeThickness,
        gap: safeGap,
        segments: effectiveSegments,

        startAngle,
        endAngle,

        tickInnerRadius: innerRadius,
        tickOuterRadius: outerRadius,

        valueTextId,
        labelId,
      }),
      [
        safeValue,
        valueText,

        safeMin,
        safeMax,

        percentage,
        state,

        safeSize,
        center,

        safeThickness,
        safeGap,
        effectiveSegments,

        startAngle,
        endAngle,

        innerRadius,
        outerRadius,

        valueTextId,
        labelId,
      ],
    )

  return (
    <GaugeContext.Provider
      value={contextValue}
    >
      <div
        role="meter"
        aria-label={ariaLabel}
        aria-labelledby={
          ariaLabel
            ? undefined
            : ariaLabelledBy ?? labelId
        }
        aria-valuemin={safeMin}
        aria-valuemax={safeMax}
        aria-valuenow={
          safeValue ?? undefined
        }
        aria-valuetext={valueText}
        data-state={state}
        data-value={safeValue ?? undefined}
        data-percentage={
          percentage ?? undefined
        }
        className={cn(
          "relative inline-flex size-fit items-center justify-center",
          className,
        )}
        {...props}
      />
    </GaugeContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/* Indicator                                                                  */
/* -------------------------------------------------------------------------- */

function GaugeIndicator({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  const {
    size,
    state,
    value,
    min,
    max,
    percentage,
  } = useGaugeContext(
    INDICATOR_NAME,
  )

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      data-state={state}
      data-value={value ?? undefined}
      data-min={min}
      data-max={max}
      data-percentage={
        percentage ?? undefined
      }
      className={cn(
        "block overflow-visible",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Track                                                                      */
/* -------------------------------------------------------------------------- */

function GaugeTrack({
  className,
  ...props
}: React.ComponentProps<"line">) {
  const {
    center,
    thickness,
    segments,
    startAngle,
    endAngle,
    tickInnerRadius,
    tickOuterRadius,
  } = useGaugeContext(
    TRACK_NAME,
  )

  const ticks = getTickAngles(
    startAngle,
    endAngle,
    segments,
  )

  return (
    <>
      {ticks.map((angle, index) => {
        const inner =
          polarToCartesian(
            center,
            center,
            tickInnerRadius,
            angle,
          )

        const outer =
          polarToCartesian(
            center,
            center,
            tickOuterRadius,
            angle,
          )

        return (
          <line
            key={index}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke="currentColor"
            strokeWidth={thickness}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className={cn(
              "text-muted-foreground/20",
              className,
            )}
            {...props}
          />
        )
      })}
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Range                                                                      */
/* -------------------------------------------------------------------------- */

function GaugeRange({
  className,
  ...props
}: React.ComponentProps<"line">) {
  const {
    center,
    thickness,
    segments,
    startAngle,
    endAngle,
    tickInnerRadius,
    tickOuterRadius,
    percentage,
    state,
  } = useGaugeContext(
    RANGE_NAME,
  )

  const ticks = getTickAngles(
    startAngle,
    endAngle,
    segments,
  )

  return (
    <>
      {ticks.map((angle, index) => {
        const progress =
          ((index + 1) / segments) * 100

        if (
          percentage === null ||
          progress > percentage
        ) {
          return null
        }

        const inner =
          polarToCartesian(
            center,
            center,
            tickInnerRadius,
            angle,
          )

        const outer =
          polarToCartesian(
            center,
            center,
            tickOuterRadius,
            angle,
          )

        return (
          <line
            key={index}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke="currentColor"
            strokeWidth={thickness}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            data-state={state}
            className={cn(
              "text-primary transition-opacity duration-300",
              className,
            )}
            {...props}
          />
        )
      })}
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Value Text                                                                 */
/* -------------------------------------------------------------------------- */

function GaugeValueText({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const {
    valueTextId,
    valueText,
    state,
  } = useGaugeContext(
    VALUE_TEXT_NAME,
  )

  return (
    <div
      id={valueTextId}
      data-state={state}
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center",
        "text-3xl font-semibold tracking-tight",
        "tabular-nums",
      )}
      {...props}
    >
      {children ?? valueText}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Label                                                                      */
/* -------------------------------------------------------------------------- */

function GaugeLabel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { labelId } =
    useGaugeContext(LABEL_NAME)

  return (
    <div
      id={labelId}
      className={cn(
        "text-sm font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Combined                                                                   */
/* -------------------------------------------------------------------------- */

function GaugeCombined({
  children,
  ...props
}: GaugeProps & {
  children?: React.ReactNode
}) {
  return (
    <Gauge {...props}>
      <GaugeIndicator>
        <GaugeTrack />
        <GaugeRange />
      </GaugeIndicator>

      <GaugeValueText>
        {children}
      </GaugeValueText>
    </Gauge>
  )
}

/* -------------------------------------------------------------------------- */
/* Exports                                                                    */
/* -------------------------------------------------------------------------- */

export {
  Gauge,
  GaugeCombined,
  GaugeIndicator,
  GaugeLabel,
  GaugeRange,
  GaugeTrack,
  GaugeValueText,
}