"use client"

import * as React from "react"
import { useCallback, useEffect, useEffect as useEffectElasticSlider, useLayoutEffect, useRef, useRef as useRefElasticSlider, useState, type ComponentProps } from "react"
import { cn, cn as cnElasticSlider } from "@/lib/utils"
import { LazyMotion, animate, domAnimation, m, useMotionValue, useReducedMotion, useTransform } from "motion/react"

// ---- inlined from src/hooks/use-controllable-state.tsx ----
/* oxlint-disable func-style, no-empty-function, no-shadow, no-use-before-define, react/react-compiler, max-lines-per-function, max-lines, no-magic-numbers -- vendored from chanhdai.com/r/elastic-slider.json (MIT, @iamncdai); kept diffable against upstream */

// use-layout-effect.tsx
// https://github.com/radix-ui/primitives/blob/main/packages/react/use-layout-effect/src/use-layout-effect.tsx

/**
 * On the server, React emits a warning when calling `useLayoutEffectUseControllableState`.
 * This is because neither `useLayoutEffectUseControllableState` nor `useEffect` run on the server.
 * We use this safe version which suppresses the warning by replacing it with a noop on the server.
 *
 * See: https://reactjs.org/docs/hooks-reference.html#uselayouteffect
 */
const useLayoutEffectUseControllableState = globalThis?.document ? React.useLayoutEffect : () => {};

// use-controllable-state.tsx
// https://github.com/radix-ui/primitives/blob/main/packages/react/use-controllable-state/src/use-controllable-state.tsx

// Prevent bundlers from trying to optimize the import
const useInsertionEffect: typeof useLayoutEffectUseControllableState =
  (React as never)[" useInsertionEffect ".trim().toString()] || useLayoutEffectUseControllableState;

type ChangeHandler<T> = (state: T) => void;
type SetStateFn<T> = React.Dispatch<React.SetStateAction<T>>;

interface UseControllableStateParams<T> {
  prop?: T | undefined;
  defaultProp: T;
  onChange?: ChangeHandler<T>;
  caller?: string;
}

export function useControllableState<T>({
  prop,
  defaultProp,
  onChange = () => {},
  caller,
}: UseControllableStateParams<T>): [T, SetStateFn<T>] {
  const [uncontrolledProp, setUncontrolledProp, onChangeRef] =
    useUncontrolledState({
      defaultProp,
      onChange,
    });
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolledProp;

  // Hooks run unconditionally so Hook order never changes between renders;
  // only the dev-time warning itself is gated on the environment.
  // (Neon UI patch on the vendored source.)
  const isControlledRef = React.useRef(prop !== undefined);
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const wasControlled = isControlledRef.current;
      if (wasControlled !== isControlled) {
        const from = wasControlled ? "controlled" : "uncontrolled";
        const to = isControlled ? "controlled" : "uncontrolled";
        console.warn(
          `${caller} is changing from ${from} to ${to}. Components should not switch from controlled to uncontrolled (or vice versa). Decide between using a controlled or uncontrolled value for the lifetime of the component.`
        );
      }
    }
    isControlledRef.current = isControlled;
  }, [isControlled, caller]);

  const setValue = React.useCallback<SetStateFn<T>>(
    (nextValue) => {
      if (isControlled) {
        const value = isFunction(nextValue) ? nextValue(prop) : nextValue;
        if (value !== prop) {
          onChangeRef.current?.(value);
        }
      } else {
        // Notify the parent from the event handler instead of a useEffect,
        // per https://react.dev/learn/you-might-not-need-an-effect — saves
        // the extra render. (Neon UI patch on the vendored source.)
        const value = isFunction(nextValue)
          ? nextValue(uncontrolledProp)
          : nextValue;
        setUncontrolledProp(value);
        if (value !== uncontrolledProp) {
          onChangeRef.current?.(value);
        }
      }
    },
    [isControlled, prop, setUncontrolledProp, onChangeRef, uncontrolledProp]
  );

  return [value, setValue];
}

function useUncontrolledState<T>({
  defaultProp,
  onChange,
}: Omit<UseControllableStateParams<T>, "prop">): [
  Value: T,
  setValue: React.Dispatch<React.SetStateAction<T>>,
  OnChangeRef: React.RefObject<ChangeHandler<T> | undefined>,
] {
  const [value, setValue] = React.useState(defaultProp);

  const onChangeRef = React.useRef(onChange);
  useInsertionEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // onChange is fired from setValue in useControllableState rather than from
  // an effect here, so parents update in the same render pass.
  // (Neon UI patch on the vendored source.)
  return [value, setValue, onChangeRef];
}

function isFunction(value: unknown): value is (...args: never[]) => unknown {
  return typeof value === "function";
}

// ---- inlined from src/components/ui/elastic-slider.tsx ----
/* oxlint-disable func-style, no-empty-function, no-shadow, no-use-before-define, react/react-compiler, max-lines-per-function, max-lines, no-magic-numbers -- vendored from chanhdai.com/r/elastic-slider.json (MIT, @iamncdai); kept diffable against upstream */

// LazyMotion + `m` instead of `motion` to avoid shipping the full animation
// graph (~30kb). (Neon UI patch on the vendored source.)

// Drag detection & rubber band
const CLICK_THRESHOLD = 3
const DEAD_ZONE = 32
const MAX_CURSOR_RANGE = 200
const MAX_STRETCH = 8

// Layout offsets used by the "handle dodges label/value" calculation.
const HANDLE_BUFFER = 8
const LABEL_OFFSET = 12 + 4
const VALUE_OFFSET = 12 - 8

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}

function decimalsForStep(step: number): number {
  const s = step.toString()
  const dot = s.indexOf(".")
  return dot === -1 ? 0 : s.length - dot - 1
}

function roundValue(val: number, step: number): number {
  const raw = Math.round(val / step) * step
  return parseFloat(raw.toFixed(decimalsForStep(step)))
}

// Magnetic snap to the nearest decile when within 3.125% of it.
function snapToDecile(rawValue: number, min: number, max: number): number {
  const normalized = (rawValue - min) / (max - min)
  const nearest = Math.round(normalized * 10) / 10
  if (Math.abs(normalized - nearest) <= 0.03125) {
    return min + nearest * (max - min)
  }
  return rawValue
}

export type ElasticSliderProps = {
  /** Label shown inside the track. */
  label: string

  /** Controlled value. Use together with `onValueChange` */
  value?: number
  /** Initial value for uncontrolled mode. Falls back to `min` */
  defaultValue?: number
  /** Called with the new value on drag, click, or key press. */
  onValueChange?: (value: number) => void

  /**
   * Minimum value.
   * @defaultValue 0 */
  min?: number
  /**
   * Maximum value.
   * @defaultValue 1 */
  max?: number
  /**
   * Smallest increment.
   * @defaultValue 0.01 */
  step?: number
  /** Format the displayed value. Defaults to `value.toFixed(...)` based on `step` */
  formatValue?: (value: number) => string

  className?: string
  /** Accessible name. Falls back to `label` */
  "aria-label"?: string
}

export function ElasticSlider({
  label,

  value: valueProp,
  defaultValue,
  onValueChange,

  min = 0,
  max = 1,
  step = 0.01,
  formatValue,

  className,
  "aria-label": ariaLabel,
}: ElasticSliderProps) {
  const [value = min, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? min,
    onChange: onValueChange,
  })

  const shouldReduceMotion = useReducedMotion()

  const wrapperRef = useRefElasticSlider<HTMLDivElement>(null)
  const trackRef = useRefElasticSlider<HTMLDivElement>(null)
  const labelRef = useRefElasticSlider<HTMLSpanElement>(null)
  const valueRef = useRefElasticSlider<HTMLSpanElement>(null)

  const [isInteracting, setIsInteracting] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  /** Ring only for Tab focus or keyboard value nudges, not pointer press/drag. */
  const [keyboardFocusRing, setKeyboardFocusRing] = useState(false)

  // Pointer session state — mutable, does not trigger re-renders.
  const pointerDownPos = useRefElasticSlider<{ x: number; y: number } | null>(null)
  const pendingPointerFocusRef = useRefElasticSlider(false)
  const isClickRef = useRefElasticSlider(true)
  const animRef = useRefElasticSlider<ReturnType<typeof animate> | null>(null)
  const wrapperRectRef = useRefElasticSlider<DOMRect | null>(null)
  const scaleRef = useRefElasticSlider(1)

  const percentage = ((value - min) / (max - min)) * 100
  const isActive = isInteracting || isHovered
  const displayValue = formatValue
    ? formatValue(value)
    : value.toFixed(decimalsForStep(step))

  // Fill + handle driven by a single motion value for imperative updates.
  const fillPercent = useMotionValue(percentage)
  const fillWidth = useTransform(fillPercent, (pct) => `${pct}%`)
  const handleLeft = useTransform(
    fillPercent,
    (pct) => `max(4px, calc(${pct}% - 8px))`
  )

  // Rubber band: widens the track and pulls it left when dragged past bounds.
  const rubberStretch = useMotionValue(0)
  const rubberWidth = useTransform(
    rubberStretch,
    (s) => `calc(100% + ${Math.abs(s)}px)`
  )
  const rubberX = useTransform(rubberStretch, (s) => (s < 0 ? s : 0))

  const positionToValue = useCallback(
    (clientX: number) => {
      const rect = wrapperRectRef.current
      if (!rect) return min

      const sceneX = (clientX - rect.left) / scaleRef.current
      const nativeWidth = wrapperRef.current?.offsetWidth ?? rect.width
      const percent = clamp(sceneX / nativeWidth, 0, 1)

      return clamp(min + percent * (max - min), min, max)
    },
    [min, max]
  )

  const percentFromValue = useCallback(
    (v: number) => ((v - min) / (max - min)) * 100,
    [min, max]
  )

  // Animate fill to a target percent, or jump instantly when the user prefers
  // reduced motion. Position still updates — only the spring is skipped.
  const animateFillTo = useCallback(
    (targetPercent: number) => {
      animRef.current?.stop()

      if (shouldReduceMotion) {
        fillPercent.jump(targetPercent)
        animRef.current = null
        return
      }

      animRef.current = animate(fillPercent, targetPercent, {
        type: "spring",
        stiffness: 300,
        damping: 25,
        mass: 0.8,
        onComplete: () => {
          animRef.current = null
        },
      })
    },
    [fillPercent, shouldReduceMotion]
  )

  // Sync from props when not interacting and no spring is in flight.
  // Spring toward external value changes so programmatic updates (e.g. a
  // keyboard shortcut cycling levels) animate instead of jumping.
  // (Neon UI patch on the vendored source.)
  useEffectElasticSlider(() => {
    if (isInteracting || animRef.current) {
      return
    }

    if (Math.abs(fillPercent.get() - percentage) < 0.5) {
      fillPercent.jump(percentage)
      return
    }

    animateFillTo(percentage)
  }, [percentage, isInteracting, fillPercent, animateFillTo])

  const computeRubberStretch = useCallback((clientX: number, sign: number) => {
    const rect = wrapperRectRef.current
    if (!rect) return 0

    const distancePast = sign < 0 ? rect.left - clientX : clientX - rect.right
    const overflow = Math.max(0, distancePast - DEAD_ZONE)

    return (
      sign * MAX_STRETCH * Math.sqrt(Math.min(overflow / MAX_CURSOR_RANGE, 1))
    )
  }, [])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)

    pointerDownPos.current = { x: e.clientX, y: e.clientY }

    isClickRef.current = true

    setIsInteracting(true)

    pendingPointerFocusRef.current = true
    setKeyboardFocusRing(false)

    // Pointer interactions should move focus to the slider so subsequent
    // keyboard input is received and focus styles match the active state.
    trackRef.current?.focus({ preventScroll: true })
    requestAnimationFrame(() => {
      pendingPointerFocusRef.current = false
    })

    // Snapshot the wrapper rect so later math is immune to layout shifts.
    const wrapper = wrapperRef.current
    if (wrapper) {
      const rect = wrapper.getBoundingClientRect()
      wrapperRectRef.current = rect
      scaleRef.current = rect.width / wrapper.offsetWidth
    }
  }, [])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isInteracting || !pointerDownPos.current) return

      const dx = e.clientX - pointerDownPos.current.x
      const dy = e.clientY - pointerDownPos.current.y

      if (isClickRef.current && Math.hypot(dx, dy) > CLICK_THRESHOLD) {
        isClickRef.current = false
        setIsDragging(true)
      }

      if (isClickRef.current) return

      const rect = wrapperRectRef.current
      if (rect && !shouldReduceMotion) {
        if (e.clientX < rect.left) {
          rubberStretch.jump(computeRubberStretch(e.clientX, -1))
        } else if (e.clientX > rect.right) {
          rubberStretch.jump(computeRubberStretch(e.clientX, 1))
        } else {
          rubberStretch.jump(0)
        }
      }

      const newValue = positionToValue(e.clientX)
      animRef.current?.stop()
      animRef.current = null
      fillPercent.jump(percentFromValue(newValue))
      setValue(roundValue(newValue, step))
    },
    [
      isInteracting,
      positionToValue,
      percentFromValue,
      setValue,
      step,
      fillPercent,
      rubberStretch,
      computeRubberStretch,
      shouldReduceMotion,
    ]
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isInteracting) return

      if (isClickRef.current) {
        // Coarse sliders (≤10 positions) snap to the nearest step;
        // continuous sliders keep the decile-magnetic behavior.
        const rawValue = positionToValue(e.clientX)
        const discreteSteps = (max - min) / step
        const snapped =
          discreteSteps <= 10
            ? clamp(min + Math.round((rawValue - min) / step) * step, min, max)
            : snapToDecile(rawValue, min, max)

        animateFillTo(percentFromValue(snapped))
        setValue(roundValue(snapped, step))
      } else {
        // Drag release: spring the fill onto the nearest step so it never
        // rests between positions. (Neon UI patch on the vendored source.)
        const rawValue = positionToValue(e.clientX)
        const snapped = roundValue(clamp(rawValue, min, max), step)

        animateFillTo(percentFromValue(snapped))
        setValue(snapped)
      }

      if (!shouldReduceMotion && rubberStretch.get() !== 0) {
        animate(rubberStretch, 0, {
          type: "spring",
          visualDuration: 0.35,
          bounce: 0.15,
        })
      }

      setIsInteracting(false)
      setIsDragging(false)
      pointerDownPos.current = null
    },
    [
      isInteracting,
      positionToValue,
      percentFromValue,
      setValue,
      min,
      max,
      step,
      animateFillTo,
      rubberStretch,
      shouldReduceMotion,
    ]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Shift + Arrow is a Figma-style fast nudge: jumps by 10x the step,
      // independent of the WAI-ARIA Page step (which scales with range).
      const arrowStep = e.shiftKey ? step * 10 : step

      let next: number | null = null

      switch (e.key) {
        case "ArrowRight":
        case "ArrowUp":
          next = value + arrowStep
          break

        case "ArrowLeft":
        case "ArrowDown":
          next = value - arrowStep
          break

        case "Home":
          next = min
          break

        case "End":
          next = max
          break

        default:
          return
      }

      e.preventDefault()

      setKeyboardFocusRing(true)

      const snapped = roundValue(clamp(next, min, max), step)
      animateFillTo(percentFromValue(snapped))
      setValue(snapped)
    },
    [value, min, max, step, animateFillTo, percentFromValue, setValue]
  )

  const handleTrackFocus = useCallback(() => {
    if (!pendingPointerFocusRef.current) {
      setKeyboardFocusRing(true)
    }
  }, [])

  const handleTrackBlur = useCallback(() => {
    setKeyboardFocusRing(false)
  }, [])

  // Measure label + value to derive "dodge" thresholds so the handle fades
  // when it would overlap either text.
  const [dodge, setDodge] = useState({ left: 38, right: 72 })

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const measure = () => {
      const trackWidth = wrapper.offsetWidth
      if (trackWidth <= 0) return

      const labelEl = labelRef.current
      const valueEl = valueRef.current

      const left = labelEl
        ? ((LABEL_OFFSET + labelEl.offsetWidth + HANDLE_BUFFER) / trackWidth) *
          100
        : 38

      const right = valueEl
        ? ((trackWidth - VALUE_OFFSET - valueEl.offsetWidth - HANDLE_BUFFER) /
            trackWidth) *
          100
        : 72

      setDodge((prev) => {
        return prev.left === left && prev.right === right
          ? prev
          : { left, right }
      })
    }

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(wrapper)

    if (labelRef.current) observer.observe(labelRef.current)
    if (valueRef.current) observer.observe(valueRef.current)

    return () => observer.disconnect()
  }, [label, displayValue])

  const valueDodge = percentage < dodge.left || percentage > dodge.right
  const handleOpacity = !isActive
    ? 0
    : valueDodge
      ? 0.1
      : isDragging
        ? 0.8
        : 0.5

  const discreteSteps = (max - min) / step
  const hashMarkCount = discreteSteps <= 10 ? discreteSteps - 1 : 9

  const hashMarkPct = (i: number) => {
    return discreteSteps <= 10
      ? (((i + 1) * step) / (max - min)) * 100
      : (i + 1) * 10
  }

  return (
    <LazyMotion features={domAnimation} strict>
    <div
      ref={wrapperRef}
      data-slot="elastic-slider"
      className={cnElasticSlider(
        "[--elastic-slider-height:--spacing(9)] [--elastic-slider-radius:var(--radius-lg)]",
        "[--elastic-slider-bg:var(--muted)]",
        "[--elastic-slider-fill:var(--muted-foreground)]/10",
        "[--elastic-slider-fill-active:var(--muted-foreground)]/20",
        "[--elastic-slider-hash:var(--muted-foreground)]/30",
        "[--elastic-slider-handle:var(--foreground)]",
        "[--elastic-slider-label:var(--muted-foreground)]",
        "[--elastic-slider-focus:var(--foreground)]",
        "relative h-(--elastic-slider-height)",
        className
      )}
    >
      <m.div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        data-slot="elastic-slider-track"
        data-active={isActive}
        data-focus-visible={keyboardFocusRing}
        aria-label={ariaLabel ?? label}
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={displayValue}
        className={cnElasticSlider(
          "group/elastic-slider absolute inset-0 cursor-pointer touch-none overflow-hidden rounded-(--elastic-slider-radius) bg-(--elastic-slider-bg) outline-none select-none",
          "data-[focus-visible=true]:ring-2 data-[focus-visible=true]:ring-ring/50 data-[focus-visible=true]:ring-offset-1 data-[focus-visible=true]:ring-offset-background"
        )}
        style={{ width: rubberWidth, x: rubberX }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onFocus={handleTrackFocus}
        onBlur={handleTrackBlur}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          data-slot="elastic-slider-hash-marks"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {Array.from({ length: hashMarkCount }, (_, i) => (
            <div
              key={i}
              className={cnElasticSlider(
                "absolute top-1/2 h-2 w-px -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-200",
                "bg-transparent group-data-[active=true]/elastic-slider:bg-(--elastic-slider-hash)"
              )}
              style={{ left: `${hashMarkPct(i)}%` }}
            />
          ))}
        </div>

        <m.div
          data-slot="elastic-slider-fill"
          aria-hidden="true"
          className={cnElasticSlider(
            "pointer-events-none absolute inset-y-0 left-0 transition-colors",
            "bg-(--elastic-slider-fill) group-data-[active=true]/elastic-slider:bg-(--elastic-slider-fill-active)"
          )}
          style={{ width: fillWidth }}
        />

        <m.div
          data-slot="elastic-slider-handle"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-5 w-1 rounded-full bg-(--elastic-slider-handle)"
          style={{ left: handleLeft, y: "-50%" }}
          animate={{
            opacity: handleOpacity,
            scaleX: isActive ? 1 : 0.25,
            scaleY: isActive && valueDodge ? 0.75 : 1,
          }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  scaleX: {
                    type: "spring",
                    visualDuration: 0.25,
                    bounce: 0.15,
                  },
                  scaleY: { type: "spring", visualDuration: 0.2, bounce: 0.1 },
                  opacity: { duration: 0.15 },
                }
          }
        />

        <span
          ref={labelRef}
          data-slot="elastic-slider-label"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 inline-flex -translate-y-1/2 items-center text-sm/none font-medium text-(--elastic-slider-label) transition-colors"
        >
          {label}
        </span>

        <span
          ref={valueRef}
          data-slot="elastic-slider-value"
          aria-hidden="true"
          className={cnElasticSlider(
            "pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-sm/none font-medium transition-colors",
            "text-(--elastic-slider-label) group-data-[active=true]/elastic-slider:text-(--elastic-slider-focus)"
          )}
        >
          {displayValue}
        </span>
      </m.div>
    </div>
    </LazyMotion>
  )
}

export type ThinkingEffort =
  | "off"
  | "low"
  | "medium"
  | "high"
  | "xhigh"
  | "max";

export type ThinkingSelectSize = "sm" | "md" | "lg";

export type ThinkingSelectProps = Omit<
  ComponentProps<"div">,
  "onChange" | "children"
> & {
  /** Controlled effort level. */
  value?: ThinkingEffort;
  /** Uncontrolled initial effort level. */
  defaultValue?: ThinkingEffort;
  onValueChange?: (value: ThinkingEffort) => void;
  disabled?: boolean;
  /** Track size: compact, default, or roomy. */
  size?: ThinkingSelectSize;
};

/* ─────────────────────────────────────────────────────────
 * SPARKLE STORYBOARD (per effort level, looping)
 *
 *  off     fill clean, no sparkle
 *  low     a few pixels twinkle slowly
 *  medium  more frequent twinkles
 *  high    lively, quick sparkle
 *
 *  Each sparkle is one pixel cell fading in and out on its
 *  own sine phase — a glint, not static. The layer rides the
 *  elastic fill: it reads the fill's live width every frame,
 *  so it stretches and springs with drag and snap-back.
 * ───────────────────────────────────────────────────────── */
const EFFORTS: ThinkingEffort[] = [
  "off",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
];

const EFFORT_LABELS: Record<ThinkingEffort, string> = {
  high: "high",
  low: "low",
  max: "max",
  medium: "med",
  off: "off",
  xhigh: "xhigh",
};

const SPARKLE: Record<ThinkingEffort, { density: number; speed: number }> = {
  high: { density: 0.1, speed: 24 },
  low: { density: 0.04, speed: 8 },
  max: { density: 0.2, speed: 48 },
  medium: { density: 0.07, speed: 14 },
  off: { density: 0, speed: 0 },
  xhigh: { density: 0.14, speed: 34 },
};

const GRAIN_CELL = 3;

const SIZE_CLASSES: Record<ThinkingSelectSize, string> = {
  lg: "[--elastic-slider-height:--spacing(11)]",
  md: "",
  sm: "[--elastic-slider-height:--spacing(7)] [&_[data-slot=elastic-slider-label]]:text-xs/none [&_[data-slot=elastic-slider-value]]:text-xs/none",
};

const SIZE_MIN_WIDTH: Record<ThinkingSelectSize, string> = {
  lg: "min-w-52",
  md: "min-w-44",
  sm: "min-w-36",
};

/** Deterministic pseudo-random noise, stable for a given cell and tick. */
const hashNoise = (cell: number, tick: number) => {
  const raw = Math.sin(cell * 127.1 + tick * 311.7) * 43_758.5453;
  return raw - Math.floor(raw);
};

/**
 * Loader-style pixel sparkle confined to the slider's fill. Reads the fill's
 * live width each frame so the glints stretch with the elastic drag and
 * spring with the snap-back.
 */
const GrainFill = ({ effort }: { effort: ThinkingEffort }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const effortRef = useRef(effort);

  useEffect(() => {
    effortRef.current = effort;
  }, [effort]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let frame = 0;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);

      // Skip canvas work while hidden — the loop stays alive for free.
      if (!(canvas.checkVisibility?.() ?? true)) {
        return;
      }

      const host = canvas.parentElement;
      const fill = host?.querySelector<HTMLElement>(
        '[data-slot="elastic-slider-fill"]'
      );

      if (!(host && fill)) {
        return;
      }

      const hostRect = host.getBoundingClientRect();
      const fillRect = fill.getBoundingClientRect();
      const width = Math.round(hostRect.width * dpr);
      const height = Math.round(hostRect.height * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      context.clearRect(0, 0, width, height);

      const { density, speed } = SPARKLE[effortRef.current];

      if (density === 0) {
        return;
      }

      const fillLeft = (fillRect.left - hostRect.left) * dpr;
      const fillWidth = fillRect.width * dpr;
      const cell = GRAIN_CELL * dpr;
      const columns = Math.ceil(fillWidth / cell);
      const rows = Math.ceil(height / cell);
      const seconds = now / 1000;
      const primary = getComputedStyle(canvas).color;

      context.fillStyle = primary;

      for (let index = 0; index < columns * rows; index += 1) {
        // Sparse, stable subset of cells may ever sparkle.
        if (hashNoise(index, 1) > density) {
          continue;
        }

        // Each sparkle breathes on its own sine phase; it spends most
        // of the cycle dark and glints briefly at the crest.
        const phase = hashNoise(index, 2) * Math.PI * 2;
        const twinkle = Math.sin(seconds * (speed / 4) + phase);

        if (twinkle < 0.75) {
          continue;
        }

        const x = fillLeft + (index % columns) * cell;
        const y = Math.floor(index / columns) * cell;

        context.globalAlpha = ((twinkle - 0.75) / 0.25) * 0.45;
        context.fillRect(x, y, cell + 0.5, cell + 0.5);
      }

      context.globalAlpha = 1;
    };

    frame = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <canvas
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full text-primary"
      ref={canvasRef}
    />
  );
};

const effortFromIndex = (index: number): ThinkingEffort =>
  EFFORTS[Math.round(index)] ?? "off";

export const ThinkingSelect = ({
  className,
  defaultValue = "off",
  disabled = false,
  onValueChange,
  size = "md",
  value,
  ...props
}: ThinkingSelectProps) => {
  const current = value ?? defaultValue;

  return (
    <div
      aria-disabled={disabled || undefined}
      className={cn(
        "relative",
        SIZE_MIN_WIDTH[size],
        disabled && "pointer-events-none opacity-50",
        className
      )}
      data-effort={current}
      data-slot="thinking-select"
      {...props}
    >
      <GrainFill effort={current} />
      <ElasticSlider
        aria-label="Thinking effort"
        className={cn(
          "w-full",
          SIZE_CLASSES[size],
          "[--elastic-slider-bg:var(--muted)]",
          "[--elastic-slider-fill:color-mix(in_srgb,var(--primary)_14%,transparent)]",
          "[--elastic-slider-fill-active:color-mix(in_srgb,var(--primary)_24%,transparent)]",
          "[--elastic-slider-focus:var(--primary)]",
          "[--elastic-slider-handle:var(--primary)]",
          "[--elastic-slider-hash:color-mix(in_srgb,var(--primary)_45%,transparent)]",
          "[--elastic-slider-radius:0px]",
          disabled && "pointer-events-none"
        )}
        formatValue={(index) => EFFORT_LABELS[effortFromIndex(index)]}
        label="Thinking"
        max={EFFORTS.length - 1}
        min={0}
        onValueChange={(index) => onValueChange?.(effortFromIndex(index))}
        step={1}
        value={EFFORTS.indexOf(current)}
      />
    </div>
  );
};

export default ThinkingSelect
