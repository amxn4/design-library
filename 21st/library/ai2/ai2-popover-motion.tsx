"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/* Motion popover family: 5 anchored panels where the entrance animation makes the
   DIFFERENCE. The panel is plain (bg-popover) and identical in every export; the
   only thing that changes is the enter/exit motion. Each export is a complete
   popover: internal open/closed state (uncontrolled defaultOpen or controlled
   open/onOpenChange), NO radix or portal - a relative inline-flex wrapper + a panel
   absolutely positioned BELOW the trigger (top-full mt-2). The trigger toggles on
   CLICK; it closes on an outside click (window pointerdown, with inner clicks
   ignored via the wrapper ref) and on Escape. The trigger is a real button.
   AnimatePresence handles enter/exit; under reduced motion ALL transforms drop away
   and only an opacity fade remains. Color comes ONLY from tokens, via alpha
   color-mix. */

export type StyledSize = "sm" | "md" | "lg" | "xl"

const panelSize: Record<StyledSize, string> = {
  sm: "w-56",
  md: "w-64",
  lg: "w-72",
  xl: "w-80",
}

interface PopoverProps {
  size?: StyledSize
  trigger?: React.ReactNode
  children?: React.ReactNode
  className?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (o: boolean) => void
}

const panelBase =
  "absolute left-0 top-full z-50 mt-2 origin-top rounded-xl border border-border bg-popover p-4 text-sm text-popover-foreground shadow-lg outline-none"

const triggerBtn =
  "inline-flex h-9 shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-secondary px-4 text-sm font-medium text-secondary-foreground outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--color-foreground)_6%,transparent)] focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:shrink-0 [&_i]:text-base [&_i]:leading-none"

/* Controlled/uncontrolled acik durum yonetimi. */
function usePopoverState(props: PopoverProps) {
  const { open, defaultOpen, onOpenChange } = props
  const isControlled = open !== undefined
  const [internal, setInternal] = React.useState(defaultOpen ?? false)
  const isOpen = isControlled ? open : internal

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternal(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  return { isOpen, setOpen }
}

/* Shared shell: a relative wrapper plus trigger plus an AnimatePresence panel. panelMotion carries the enter/exit animation supplied from outside; it differs in every export. */
function PopoverShell({
  props,
  panelClassName,
  panelMotion,
  children,
}: {
  props: PopoverProps
  panelClassName?: string
  panelMotion?: {
    initial: Record<string, number>
    animate: Record<string, number>
    exit: Record<string, number>
    transition?: Record<string, unknown>
  }
  children: React.ReactNode | ((close: () => void) => React.ReactNode)
}) {
  const { size = "md", trigger, className } = props
  const { isOpen, setOpen } = usePopoverState(props)
  const reduce = useReducedMotion()
  const wrapperRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    const onPointer = (e: PointerEvent) => {
      const node = wrapperRef.current
      if (node && e.target instanceof Node && !node.contains(e.target)) {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("pointerdown", onPointer)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("pointerdown", onPointer)
    }
  }, [isOpen, setOpen])

  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
  const motionProps = reduce || !panelMotion ? fade : panelMotion

  return (
    <div ref={wrapperRef} data-slot="styled-popover" className="relative inline-flex">
      <span
        data-slot="styled-popover-trigger"
        className="inline-flex"
        onClick={() => setOpen(!isOpen)}
      >
        {trigger ?? (
          <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} className={triggerBtn}>
            Open
          </button>
        )}
      </span>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            role="dialog"
            className={cn(panelBase, panelSize[size], panelClassName, className)}
            initial={motionProps.initial}
            animate={motionProps.animate}
            exit={motionProps.exit}
            transition={
              reduce
                ? { duration: 0.15, ease: "easeOut" }
                : panelMotion?.transition ?? { duration: 0.18, ease: "easeOut" }
            }
          >
            {typeof children === "function" ? children(() => setOpen(false)) : children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

const defaultBody = "A self-contained popover with a distinct entrance animation."

/* Fade: it appears softly with opacity alone, no transform. */
export function FadePopover(props: PopoverProps) {
  return (
    <PopoverShell
      props={props}
      panelMotion={{
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.22, ease: "easeOut" },
      }}
    >
      {props.children ?? defaultBody}
    </PopoverShell>
  )
}

/* Scale: it opens by growing slightly from its origin above (scale 0.92 -> 1). */
export function ScalePopover(props: PopoverProps) {
  return (
    <PopoverShell
      props={props}
      panelMotion={{
        initial: { opacity: 0, scale: 0.92 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.92 },
        transition: { duration: 0.18, ease: "easeOut" },
      }}
    >
      {props.children ?? defaultBody}
    </PopoverShell>
  )
}

/* Slide: enters sliding downwards from under the trigger (y -10 -> 0). */
export function SlidePopover(props: PopoverProps) {
  return (
    <PopoverShell
      props={props}
      panelMotion={{
        initial: { opacity: 0, y: -10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.2, ease: "easeOut" },
      }}
    >
      {props.children ?? defaultBody}
    </PopoverShell>
  )
}

/* Pop: dusuk damping'li yay ile buyuyup hafif overshoot yaparak patlar. */
export function PopPopover(props: PopoverProps) {
  return (
    <PopoverShell
      props={props}
      panelMotion={{
        initial: { opacity: 0, scale: 0.8 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.85 },
        transition: { type: "spring", stiffness: 500, damping: 12 },
      }}
    >
      {props.children ?? defaultBody}
    </PopoverShell>
  )
}

/* Spring: yumusak yay ile hem kayip hem buyuyerek yerlesir (y + scale). */
export function SpringPopover(props: PopoverProps) {
  return (
    <PopoverShell
      props={props}
      panelMotion={{
        initial: { opacity: 0, scale: 0.96, y: -8 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.96, y: -8 },
        transition: { type: "spring", stiffness: 320, damping: 24 },
      }}
    >
      {props.children ?? defaultBody}
    </PopoverShell>
  )
}

export default FadePopover
