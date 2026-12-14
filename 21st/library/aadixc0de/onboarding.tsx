"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { createPortal } from "react-dom"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-onboarding")) {
  const style = document.createElement("style")
  style.id = "chatcn-onboarding"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * OnboardingTour: coach marks anchored to real controls
 * -----------------------------------------------------------------------------------------------*/

export type TourTarget = string | Element | React.RefObject<Element | null> | (() => Element | null)

export interface OnboardingTourStep {
  id: string
  /** A CSS selector, an element, a ref or a function returning the element to point at. */
  target: TourTarget
  title: string
  description: React.ReactNode
  /** Side of the target to open on. Flips when there is no room. Default `bottom`. */
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
}

export interface OnboardingTourProps {
  steps: OnboardingTourStep[]
  /** Controlled with `onOpenChange`, or uncontrolled from `defaultOpen` (true). */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  step?: number
  defaultStep?: number
  onStepChange?: (step: number) => void
  /** The forward button on the last step. */
  onComplete?: () => void
  /** Skip, or Escape. */
  onSkip?: () => void
  /** Forward label on the last step. Default "Done". */
  doneLabel?: string
  nextLabel?: string
  backLabel?: string
  skipLabel?: string
  /** Portal container for the coach mark and the ring. */
  container?: HTMLElement | null
  className?: string
}

function useControllable<T>(prop: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [state, setState] = React.useState(initial)
  const value = prop ?? state
  const set = React.useCallback(
    (next: T) => {
      if (prop === undefined) setState(next)
      onChange?.(next)
    },
    [prop, onChange],
  )
  return [value, set] as const
}

function resolveTarget(target: TourTarget): Element | null {
  if (typeof document === "undefined") return null
  if (typeof target === "string") return document.querySelector(target)
  if (typeof target === "function") return target()
  if (target instanceof Element) return target
  return target.current
}

/** The calm ring around the current target. It follows the target and never pulses. */
function TourRing({ target, container }: { target: Element; container?: HTMLElement | null }) {
  const [rect, setRect] = React.useState<{
    x: number
    y: number
    w: number
    h: number
    r: number
  }>()

  React.useLayoutEffect(() => {
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = target.getBoundingClientRect()
        const radius = Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 6
        setRect({
          x: box.left - 4,
          y: box.top - 4,
          w: box.width + 8,
          h: box.height + 8,
          r: radius + 4,
        })
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(target)
    window.addEventListener("scroll", measure, true)
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", measure, true)
      window.removeEventListener("resize", measure)
    }
  }, [target])

  if (!rect) return null
  return createPortal(
    <div
      aria-hidden="true"
      data-slot="onboarding-tour-ring"
      className={cn(
        "pointer-events-none fixed top-0 left-0 z-40",
        "shadow-[0_0_0_1px_var(--chatcn-accent),0_0_0_4px_var(--chatcn-alpha-200)]",
        "ease-(--chatcn-ease-out) transition-opacity duration-150 starting:opacity-0",
        "forced-colors:outline-2 forced-colors:outline-solid",
      )}
      style={{
        translate: `${rect.x}px ${rect.y}px`,
        width: rect.w,
        height: rect.h,
        borderRadius: rect.r,
      }}
    />,
    container ?? document.body,
  )
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Shared
 *
 * First-run UI is rare, so it may move a little more than everyday chrome, but it stays calm: no
 * confetti, no spotlight that dims the app, nothing that pulses. Anything driven by the keyboard
 * (arrow keys, Enter on a button) changes instantly.
 * -----------------------------------------------------------------------------------------------*/

/** A keyboard Enter or Space on a button arrives as a click with `detail === 0`. */
function fromKeyboard(event: React.MouseEvent | React.KeyboardEvent | undefined) {
  if (!event) return false
  if ("key" in event) return true
  return event.detail === 0
}

/**
 * A capability tour: one coach mark at a time, pointing at the real control it explains, with a
 * hairline ring around that control. Nothing dims, so the app stays readable and usable. The
 * coach mark grows from the target's side when moved with the pointer; arrow keys and Enter move
 * between steps instantly. Escape skips; clicking elsewhere leaves the tour open.
 */
export function OnboardingTour({
  steps,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onComplete,
  onSkip,
  doneLabel = "Done",
  nextLabel = "Next",
  backLabel = "Back",
  skipLabel = "Skip",
  container,
  className,
}: OnboardingTourProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [rawIndex, setIndex] = useControllable(stepProp, defaultStep, onStepChange)
  const count = steps.length
  const index = Math.min(Math.max(rawIndex, 0), Math.max(count - 1, 0))
  const current = steps[index]
  const last = index === count - 1
  const [instant, setInstant] = React.useState(false)
  const [target, setTarget] = React.useState<Element | null>(null)
  const popupRef = React.useRef<HTMLDivElement>(null)
  const titleId = React.useId()

  // A tour already open when the page loads points at what is on screen; it never scrolls the
  // page on its own. Steps the user moves to, and a tour opened later, are brought into view.
  const shown = React.useRef({ open, index })

  // Resolve the target after layout, and again if it was not mounted yet.
  React.useLayoutEffect(() => {
    if (!open || !current) {
      shown.current = { open, index }
      setTarget(null)
      return
    }
    const moved = shown.current.open !== open || shown.current.index !== index
    shown.current = { open, index }
    let tries = 0
    let frame = 0
    const find = () => {
      const el = resolveTarget(current.target)
      if (el) {
        setTarget(el)
        if (moved) el.scrollIntoView?.({ block: "nearest", inline: "nearest" })
      } else if (tries++ < 30) frame = requestAnimationFrame(find)
    }
    find()
    return () => cancelAnimationFrame(frame)
  }, [open, current, index])

  // Each step moves focus to its coach mark (not a button, so no ring flashes); Enter goes on.
  React.useEffect(() => {
    if (!open || !target) return
    const id = requestAnimationFrame(() => popupRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(id)
  }, [open, target])

  const go = (next: number, keyboard: boolean) => {
    if (next < 0 || next >= count) return
    setInstant(keyboard)
    setIndex(next)
  }
  const close = (completed: boolean) => {
    if (completed) onComplete?.()
    else onSkip?.()
    setOpen(false)
  }

  if (!open || !current || !target) return null

  return (
    <>
      <TourRing key={`ring-${current.id}`} target={target} container={container} />
      <PopoverPrimitive.Root
        // A new root per step, so each coach mark enters from its own target.
        key={current.id}
        open
        onOpenChange={(next, details) => {
          // Clicking elsewhere keeps the tour; Escape skips it.
          if (!next && details.reason === "escape-key") close(false)
        }}
      >
        <PopoverPrimitive.Portal container={container}>
          <PopoverPrimitive.Positioner
            anchor={target}
            side={current.side ?? "bottom"}
            align={current.align ?? "center"}
            sideOffset={12}
            collisionPadding={12}
            className="z-50 outline-none"
          >
            <PopoverPrimitive.Popup
              ref={popupRef}
              tabIndex={-1}
              data-slot="onboarding-tour"
              aria-labelledby={titleId}
              initialFocus={popupRef}
              onKeyDown={(event) => {
                if (event.key === "Enter" && event.target === event.currentTarget) {
                  event.preventDefault()
                  if (last) close(true)
                  else go(index + 1, true)
                  return
                }
                const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
                if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
                  event.preventDefault()
                  if (!last) go(index + 1, true)
                } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
                  event.preventDefault()
                  go(index - 1, true)
                }
              }}
              className={cn(
                popupSurface,
                popupMotion,
                // The root remounts per step, so @starting-style plays the enter from the target side.
                "starting:scale-96 starting:opacity-0",
                "data-[side=bottom]:starting:-translate-y-1 data-[side=top]:starting:translate-y-1",
                "data-[side=left]:starting:translate-x-1 data-[side=right]:starting:-translate-x-1",
                instant && "transition-none",
                "flex w-[min(18rem,calc(100vw-2rem))] flex-col gap-1 p-4",
                className,
              )}
            >
              <PopoverPrimitive.Title
                id={titleId}
                className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) pe-6 font-medium text-balance"
              >
                {current.title}
              </PopoverPrimitive.Title>
              <PopoverPrimitive.Description
                render={<div />}
                className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty"
              >
                {current.description}
              </PopoverPrimitive.Description>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
                  <span className="sr-only">Step </span>
                  {index + 1} of {count}
                </span>
                <div className="ms-auto flex items-center gap-1">
                  {last ? null : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => close(false)}
                      className="text-(color:--chatcn-fg-subtle) pointer-coarse:h-11"
                    >
                      {skipLabel}
                    </Button>
                  )}
                  {index > 0 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(event) => go(index - 1, fromKeyboard(event))}
                      className="pointer-coarse:h-11"
                    >
                      {backLabel}
                    </Button>
                  ) : null}
                  <Button
                    variant="solid"
                    size="sm"
                    data-slot="onboarding-tour-forward"
                    onClick={(event) => (last ? close(true) : go(index + 1, fromKeyboard(event)))}
                    className="pointer-coarse:h-11"
                  >
                    {last ? doneLabel : nextLabel}
                  </Button>
                </div>
              </div>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * OnboardingChecklist: first-run tasks with progress
 * -----------------------------------------------------------------------------------------------*/

export interface OnboardingTask {
  id: string
  title: string
  description?: React.ReactNode
  done?: boolean
  /** A button at the end of the row, for example "Create" or "Connect". Hidden once done. */
  action?: { label: string; onClick: () => void }
}

export interface OnboardingChecklistProps extends Omit<React.ComponentProps<"section">, "title"> {
  tasks: OnboardingTask[]
  /** Heading. Default "Get set up". */
  title?: string
  /** Shows a dismiss button. Called when the reader hides the checklist. */
  onDismiss?: () => void
  /** Expanded state. Controlled with `onOpenChange`, or uncontrolled from `defaultOpen` (true). */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Heading once every task is done. Default "You are all set". */
  doneTitle?: string
}

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
}

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

export const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

/** The check that settles in when a task is done: crossfade with a 2 px blur, 150 ms. */
function TaskCheck({ done }: { done: boolean }) {
  const layer =
    "absolute inset-0 grid place-items-center ease-(--chatcn-ease-out) transition-[opacity,scale,filter] duration-150 motion-reduce:scale-100! motion-reduce:blur-none!"
  return (
    <span aria-hidden="true" className="relative mt-px size-5 shrink-0">
      <span className={cn(layer, done ? "scale-80 opacity-0 blur-[2px]" : "opacity-100")}>
        <span className="size-4.5 rounded-full shadow-[inset_0_0_0_1.5px_var(--chatcn-border-strong)]" />
      </span>
      <span className={cn(layer, done ? "opacity-100" : "scale-80 opacity-0 blur-[2px]")}>
        <span className="bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) grid size-4.5 place-items-center rounded-full">
          <CheckIcon className="size-3" strokeWidth={2} />
        </span>
      </span>
    </span>
  )
}

/**
 * A short list of first-run tasks with a progress bar. Rows check themselves off as the app
 * reports progress. Collapses to its header, and can be dismissed for good.
 */
export function OnboardingChecklist({
  tasks,
  title = "Get set up",
  onDismiss,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  doneTitle = "You are all set",
  className,
  ...props
}: OnboardingChecklistProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const done = tasks.filter((t) => t.done).length
  const total = tasks.length
  const complete = total > 0 && done === total
  const listId = React.useId()
  const headingId = React.useId()

  return (
    <section
      aria-labelledby={headingId}
      data-slot="onboarding-checklist"
      data-complete={complete ? "" : undefined}
      className={cn(
        "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) rounded-(--chatcn-radius-xl) w-full max-w-[24rem] p-1",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-1 ps-3 pe-1 pt-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
          className="chatcn-focus rounded-(--chatcn-radius-sm) -ms-1 flex min-w-0 flex-1 items-center gap-1.5 py-1 ps-1 text-start outline-none pointer-coarse:min-h-11"
        >
          <h2 id={headingId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 truncate font-medium">
            {complete ? doneTitle : title}
          </h2>
          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-4 shrink-0 transition-[rotate] duration-200 motion-reduce:transition-none",
              !open && "-rotate-90 rtl:rotate-90",
            )}
          />
        </button>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          {done} of {total} done
        </span>
        {onDismiss ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss checklist"
            onClick={onDismiss}
            className="pointer-coarse:size-11"
          >
            <XIcon />
          </Button>
        ) : null}
      </div>
      <div className="px-3 pt-2 pb-2">
        <div
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="bg-(color:--chatcn-fill-active) h-0.5 overflow-hidden rounded-full"
        >
          <div
            className="bg-(color:--chatcn-accent) ease-(--chatcn-ease-out) h-full origin-left rounded-full transition-[scale] duration-280 motion-reduce:transition-none rtl:origin-right"
            style={{ scale: `${total ? done / total : 0} 1` }}
          />
        </div>
      </div>
      <div
        id={listId}
        className={cn(
          "ease-(--chatcn-ease-out) grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        inert={!open || undefined}
      >
        <ul className="min-h-0 overflow-hidden">
          {tasks.map((task) => (
            <li
              key={task.id}
              data-slot="onboarding-task"
              data-done={task.done ? "" : undefined}
              className="rounded-(--chatcn-radius-lg) flex items-start gap-3 px-3 py-2.5"
            >
              <TaskCheck done={Boolean(task.done)} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span
                  className={cn(
                    "text-[0.875rem]/[1.25rem] tracking-[-0.003em] ease-(--chatcn-ease-standard) transition-[color] duration-150",
                    task.done ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
                  )}
                >
                  {task.title}
                  <span className="sr-only">{task.done ? ", done" : ", to do"}</span>
                </span>
                {task.description && !task.done ? (
                  <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                    {task.description}
                  </span>
                ) : null}
              </div>
              {task.action && !task.done ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={task.action.onClick}
                  className="-my-0.5 shrink-0 pointer-coarse:h-11"
                >
                  {task.action.label}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Onboarding: the first-run step flow
 * -----------------------------------------------------------------------------------------------*/

export interface OnboardingStep {
  id: string
  /** Heading. Also read out when the step changes. */
  title: string
  description: React.ReactNode
  /** A small live vignette of the capability. Built from real UI, never stock art. */
  media?: React.ReactNode
  /** Label of the forward button on this step, a specific verb: "Show me projects". */
  action?: string
}

type DialogSize = "sm" | "md" | "lg" | "xl" | "full"

interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Popup> {
  size?: DialogSize
  /** Render the close button in the corner. On by default. */
  showClose?: boolean
  /** Classes for the scrim behind the popup. */
  backdropClassName?: string
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Scrim and popup share one duration and curve: 220 ms in, 160 ms out, ease-chatcn-out. The popup
 * grows from 0.96 at the center and leaves at 0.98 (exits travel less). Opened or closed from the
 * keyboard, nothing animates: Enter and Esc should feel instant.
 * -----------------------------------------------------------------------------------------------*/

const InstantContext = React.createContext(false)

const sizes2: Record<DialogSize, string> = {
  sm: "w-[min(24rem,calc(100vw-2rem))]",
  md: "w-[min(32rem,calc(100vw-2rem))]",
  lg: "w-[min(44rem,calc(100vw-2rem))]",
  xl: "w-[min(64rem,calc(100vw-2rem))]",
  full: "h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)]",
}

function DialogContent({
  size = "md",
  showClose = true,
  backdropClassName,
  container,
  className,
  children,
  ...props
}: DialogContentProps) {
  const instant = React.useContext(InstantContext)
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-scrim) fixed inset-0 z-50",
          "ease-(--chatcn-ease-out) transition-opacity duration-220",
          "data-[ending-style]:opacity-0 data-[ending-style]:duration-160 data-[starting-style]:opacity-0",
          "data-[dialog-instant]:transition-none",
          backdropClassName,
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-size={size}
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xl) rounded-(--chatcn-radius-xl) fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "flex max-h-[calc(100dvh-2rem)] origin-center flex-col overflow-hidden outline-none",
          sizes2[size],
          "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-220",
          "data-[starting-style]:scale-(--chatcn-enter-scale) data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-(--chatcn-exit-scale) data-[ending-style]:opacity-0 data-[ending-style]:duration-160",
          "motion-reduce:data-[ending-style]:scale-100",
          "data-[dialog-instant]:transition-none",
          // Forced colors strip shadows, so the hairline needs a real outline.
          "forced-colors:outline-1 forced-colors:outline-solid",
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label="Close"
            data-slot="dialog-close"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "absolute end-3 top-3 pointer-coarse:size-11",
            )}
          >
            <XIcon />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

export interface OnboardingProps {
  steps: OnboardingStep[]
  /** `dialog` (default) is modal; `inline` is a card for an empty state. */
  variant?: "dialog" | "inline"
  /** Dialog only. Controlled with `onOpenChange`, or uncontrolled from `defaultOpen` (true). */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Zero-based step. Controlled with `onStepChange`, or uncontrolled. */
  step?: number
  defaultStep?: number
  onStepChange?: (step: number) => void
  /** The forward button on the last step. */
  onComplete?: () => void
  /** Skip tour, or Escape in the dialog. */
  onSkip?: () => void
  /** Accessible name of the dialog or region. Default "Welcome". */
  label?: string
  /** Forward label on the last step when it has no `action`. Default "Start a chat". */
  completeLabel?: string
  /** Forward label when a step has no `action`. Default "Next". */
  nextLabel?: string
  backLabel?: string
  skipLabel?: string
  /** Portal container for the dialog. */
  container?: React.ComponentProps<typeof DialogContent>["container"]
  className?: string
}

type StepMotion = { from: number; dir: 1 | -1; instant: boolean } | null

const LEAVE_MS = 160

/** Quiet progress: one short segment per step, filled up to the current one. */
function StepSegments({
  count,
  index,
  className,
}: {
  count: number
  index: number
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="onboarding-segments"
      className={cn("flex items-center gap-1", className)}
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={`segment-${i + 1}`}
          className={cn(
            "ease-(--chatcn-ease-standard) h-1 w-4 rounded-full transition-[background-color] duration-150",
            i <= index ? "bg-(color:--chatcn-accent)" : "bg-(color:--chatcn-fill-active)",
          )}
        />
      ))}
    </div>
  )
}

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>

/** A keyboard Enter on a button arrives as a click with `detail === 0`. */
function isKeyboardEvent(event: Event | undefined) {
  if (!event) return false
  if (typeof KeyboardEvent !== "undefined" && event instanceof KeyboardEvent) return true
  return event.type === "click" && (event as MouseEvent).detail === 0
}

function Dialog({ onOpenChange, ...props }: DialogProps) {
  const [instant, setInstant] = React.useState(false)
  return (
    <InstantContext.Provider value={instant}>
      <DialogPrimitive.Root
        onOpenChange={(open, details) => {
          setInstant(isKeyboardEvent(details.event))
          onOpenChange?.(open, details)
        }}
        {...props}
      />
    </InstantContext.Provider>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg) pe-8 font-semibold text-balance", className)}
      {...props}
    />
  )
}

/**
 * A short first-run flow: a vignette, a heading, one or two lines and a forward button that names
 * what comes next. Skippable from every step. Pointer navigation crossfades the content with 8 px
 * of travel in the direction of travel (220 ms in, 160 ms out); arrow keys change steps instantly.
 */
export function Onboarding({
  steps,
  variant = "dialog",
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onComplete,
  onSkip,
  label = "Welcome",
  completeLabel = "Start a chat",
  nextLabel = "Next",
  backLabel = "Back",
  skipLabel = "Skip tour",
  container,
  className,
}: OnboardingProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [rawIndex, setIndex] = useControllable(stepProp, defaultStep, onStepChange)
  const count = steps.length
  const index = Math.min(Math.max(rawIndex, 0), Math.max(count - 1, 0))
  const current = steps[index]
  const last = index === count - 1
  const bodyRef = React.useRef<HTMLDivElement>(null)

  // The step that is leaving, kept for its exit while the new one enters on top of it.
  const [motion, setMotion] = React.useState<StepMotion>(null)
  React.useEffect(() => {
    if (!motion || motion.instant) return
    const id = window.setTimeout(() => setMotion(null), LEAVE_MS)
    return () => window.clearTimeout(id)
  }, [motion])

  const [announcement, setAnnouncement] = React.useState("")

  const go = (next: number, instant: boolean) => {
    if (next < 0 || next >= count || next === index) return
    setMotion({ from: index, dir: next > index ? 1 : -1, instant })
    setIndex(next)
    const s = steps[next]
    if (s) setAnnouncement(`Step ${next + 1} of ${count}: ${s.title}`)
  }

  const finish = () => {
    onComplete?.()
    if (variant === "dialog") setOpen(false)
  }
  const skip = () => {
    onSkip?.()
    if (variant === "dialog") setOpen(false)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement
    if (target.closest("input,textarea,[contenteditable=true]")) return
    // The flow itself holds focus when it opens; Enter there means the forward button.
    if (event.key === "Enter" && target === event.currentTarget) {
      event.preventDefault()
      if (last) finish()
      else go(index + 1, true)
      return
    }
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    const backward = rtl ? "ArrowRight" : "ArrowLeft"
    if (event.key === forward) {
      event.preventDefault()
      go(index + 1, true)
    } else if (event.key === backward) {
      event.preventDefault()
      go(index - 1, true)
    }
  }

  if (!current) return null

  const leaving = motion && !motion.instant ? steps[motion.from] : undefined
  const instant = motion?.instant ?? false
  const forwardLabel = current.action ?? (last ? completeLabel : nextLabel)

  const renderStep = (s: OnboardingStep, role: "current" | "leaving") => (
    <div
      key={s.id}
      data-slot="onboarding-step"
      data-step-role={role}
      aria-hidden={role === "leaving" || undefined}
      inert={role === "leaving" || undefined}
      style={
        {
          "--chatcn-step-from": `${(motion?.dir ?? 1) * 8}px`,
          "--chatcn-step-to": `${(motion?.dir ?? 1) * -4}px`,
        } as React.CSSProperties
      }
      className={cn(
        "col-start-1 row-start-1 flex min-w-0 flex-col",
        "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-220",
        motion &&
          !instant &&
          role === "current" &&
          "starting:translate-x-(--chatcn-step-from) starting:opacity-0 rtl:starting:-translate-x-(--chatcn-step-from)",
        role === "leaving" &&
          "pointer-events-none translate-x-(--chatcn-step-to) opacity-0 duration-160 rtl:-translate-x-(--chatcn-step-to)",
        instant && "transition-none",
        "motion-reduce:translate-none!",
      )}
    >
      {s.media ? (
        <div
          data-slot="onboarding-media"
          className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) relative flex h-44 items-center justify-center overflow-hidden"
        >
          {s.media}
        </div>
      ) : null}
      <div className={cn("flex flex-col gap-1.5 px-3", s.media ? "pt-5" : "pt-3")}>
        <h2 className="text-[1.125rem]/[1.625rem] tracking-[-0.015em] text-(color:--chatcn-fg) font-semibold tracking-[-0.01em] text-balance">
          {s.title}
        </h2>
        <div className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) text-pretty">{s.description}</div>
      </div>
    </div>
  )

  const body = (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrow keys step through the flow from anywhere inside it
    <div
      ref={bodyRef}
      // Focus starts here, not on a button, so no focus ring greets a pointer user on open.
      tabIndex={-1}
      data-slot="onboarding-body"
      className="flex flex-col p-2 outline-none"
      onKeyDown={onKeyDown}
    >
      <div className="grid">
        {leaving && leaving.id !== current.id ? renderStep(leaving, "leaving") : null}
        {renderStep(current, "current")}
      </div>
      <div className="flex items-center gap-3 px-3 pt-3 pb-1">
        <StepSegments count={count} index={index} />
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
          {index + 1} of {count}
        </span>
      </div>
      <div data-slot="onboarding-footer" className="flex items-center gap-2 px-3 pt-3 pb-3">
        <Button
          variant="ghost"
          size="md"
          onClick={skip}
          className="text-(color:--chatcn-fg-subtle) -ms-3 pointer-coarse:h-11"
        >
          {skipLabel}
        </Button>
        <div className="ms-auto flex items-center gap-2">
          {index > 0 ? (
            <Button
              variant="ghost"
              size="md"
              onClick={(event) => go(index - 1, fromKeyboard(event))}
              className="pointer-coarse:h-11"
            >
              {backLabel}
            </Button>
          ) : null}
          <Button
            variant="solid"
            size="md"
            data-slot="onboarding-forward"
            onClick={(event) => (last ? finish() : go(index + 1, fromKeyboard(event)))}
            className="pointer-coarse:h-11"
          >
            {forwardLabel}
          </Button>
        </div>
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )

  if (variant === "inline") {
    return (
      <section
        aria-label={label}
        data-slot="onboarding"
        data-variant="inline"
        className={cn(
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) rounded-(--chatcn-radius-xl) w-full max-w-[28rem]",
          className,
        )}
      >
        {body}
      </section>
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) skip()
        else setOpen(true)
      }}
    >
      <DialogContent
        size="sm"
        showClose={false}
        container={container}
        initialFocus={bodyRef}
        data-slot="onboarding"
        data-variant="dialog"
        className={cn("w-[min(26rem,calc(100vw-2rem))]", className)}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        {body}
      </DialogContent>
    </Dialog>
  )
}

export default Onboarding
