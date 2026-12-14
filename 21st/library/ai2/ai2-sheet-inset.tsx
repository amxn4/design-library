"use client"

import * as React from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

/* Inset sheet family: 5 decorative FLOATING side panels. They are not flush with
   the edge; they sit inset from the right edge with a margin and all their corners
   are rounded. Self-contained - no radix, no portal. A fixed inset-0 backdrop + a
   fixed panel positioned inset from the right (z-50) sliding in from the right.
   Internal state (defaultOpen) or controlled (open + onOpenChange). A backdrop
   click / Escape / the close button closes it. The panel takes focus on open. The
   slide runs through AnimatePresence; a fade under reduced-motion. Color comes ONLY
   from tokens, with transparency via color-mix. */

export type StyledSize = "sm" | "md" | "lg" | "xl"

type Edge = "right" | "left" | "top" | "bottom"

const widthSize: Record<StyledSize, string> = {
  sm: "w-72",
  md: "w-80",
  lg: "w-96",
  xl: "w-[32rem]",
}

/* Vertical margin for the inset (setting top and bottom stretches the panel height automatically; this is used instead of h-full). Because this family slides in from the right, the right value is given per variant in panelClassName. */
const edgeAnchor: Record<Edge, string> = {
  right: "inset-y-0 right-0",
  left: "inset-y-0 left-0",
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
}

/* In Inset the panel sits with a margin, so a 100% translation leaves a sliver the size of that margin; an extra 2rem is added to clear the gap completely. */
function slideOffset(edge: Edge) {
  switch (edge) {
    case "right":
      return { x: "calc(100% + 2rem)" }
    case "left":
      return { x: "calc(-100% - 2rem)" }
    case "top":
      return { y: "calc(-100% - 2rem)" }
    case "bottom":
      return { y: "calc(100% + 2rem)" }
  }
}

interface SheetProps {
  size?: StyledSize
  trigger?: React.ReactNode
  title?: React.ReactNode
  children?: React.ReactNode
  className?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (o: boolean) => void
}

function useControllableOpen(
  open: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((o: boolean) => void) | undefined
) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen ?? false)
  const isControlled = open !== undefined
  const value = isControlled ? open : uncontrolled
  const setValue = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )
  return [value, setValue] as const
}

interface ShellProps extends SheetProps {
  edge: Edge
  slot: string
  /* Inset konumu + koseler (or. "inset-y-4 right-4 rounded-xl"). */
  anchorClassName: string
  panelClassName: string
  backdropClassName: string
}

function SheetShell({
  edge,
  slot,
  anchorClassName,
  panelClassName,
  backdropClassName,
  size = "md",
  trigger,
  title,
  children,
  className,
  open,
  defaultOpen,
  onOpenChange,
}: ShellProps) {
  const reduce = useReducedMotion()
  const [isOpen, setOpen] = useControllableOpen(open, defaultOpen, onOpenChange)
  const panelRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, setOpen])

  /* Inset panel: NO h-full; the height comes from the anchor's inset-y. The width is read from size only. */
  const enter = slideOffset(edge)

  return (
    <div data-slot={slot} className="inline-flex">
      {/* The ARIA state lives on the REAL trigger. There used to be a
          `<span role="button" tabIndex={-1}>` wrapper, which produced two
          buttons in the AX tree: one carrying the state (not focusable) and
          one that took focus (stateless). A screen-reader user never heard
          "has dialog" or "expanded" - measured with the CDP AX tree. */}
      {React.isValidElement<React.ButtonHTMLAttributes<HTMLButtonElement>>(trigger) ? (
        React.cloneElement(trigger, {
          "aria-haspopup": "dialog",
          "aria-expanded": isOpen,
          onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            trigger.props.onClick?.(event)
            setOpen(true)
          },
        })
      ) : (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => setOpen(true)}
          className="inline-flex h-9 shrink-0 select-none items-center justify-center gap-2 rounded-lg border border-border bg-secondary px-4 text-sm font-medium text-secondary-foreground outline-none whitespace-nowrap transition-[color,background-color] duration-(--motion-fast) ease-(--motion-ease) hover:bg-surface-3 focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_i]:text-base [&_i]:leading-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {trigger ?? "Open"}
        </button>
      )}

      <AnimatePresence>
        {isOpen ? (
          <div className="fixed inset-0 z-50">
            <motion.div
              data-slot="styled-sheet-backdrop"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2, ease: [0.4, 0, 0.2, 1] }}
              className={cn("absolute inset-0", backdropClassName)}
            />
            <motion.div
              ref={panelRef}
              data-slot="styled-sheet-panel"
              role="dialog"
              aria-modal="true"
              tabIndex={-1}
              onAnimationComplete={() => panelRef.current?.focus()}
              initial={reduce ? { opacity: 0 } : enter}
              animate={reduce ? { opacity: 1 } : { x: 0, y: 0 }}
              exit={reduce ? { opacity: 0 } : enter}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 320, damping: 34 }
              }
              className={cn(
                "fixed flex flex-col gap-4 p-6 outline-none",
                anchorClassName,
                widthSize[size],
                panelClassName,
                className
              )}
            >
              <div className="flex items-start justify-between gap-4">
                {title ? (
                  <h2 data-slot="styled-sheet-title" className="text-base font-semibold text-foreground">
                    {title}
                  </h2>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="relative -m-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-[color,background-color] duration-(--motion-fast) ease-(--motion-ease) hover:bg-surface-3 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 after:absolute after:-inset-2 [&_i]:text-base [&_i]:leading-none [&_svg]:size-4"
                >
                  <X />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-auto text-sm text-muted-foreground">{children}</div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

const solidBackdrop = "bg-[color-mix(in_oklab,var(--color-foreground)_50%,transparent)]"

/* Floating: kenardan m-4 boslukla yuzen panel, tum koseler rounded-xl. */
export function FloatingSheet(props: SheetProps) {
  return (
    <SheetShell
      {...props}
      edge="right"
      slot="styled-sheet"
      backdropClassName={solidBackdrop}
      anchorClassName="inset-y-4 right-4 rounded-xl"
      panelClassName="border border-border bg-card text-card-foreground shadow-lg"
    />
  )
}

/* Rounded: guclu rounded-2xl + belirgin golge. */
export function RoundedSheet(props: SheetProps) {
  return (
    <SheetShell
      {...props}
      edge="right"
      slot="styled-sheet"
      backdropClassName={solidBackdrop}
      anchorClassName="inset-y-4 right-4 rounded-2xl"
      panelClassName="border border-border bg-card text-card-foreground shadow-xl"
    />
  )
}

/* Margin: daha genis kenar boslugu, kart hissi. */
export function MarginSheet(props: SheetProps) {
  return (
    <SheetShell
      {...props}
      edge="right"
      slot="styled-sheet"
      backdropClassName={solidBackdrop}
      anchorClassName="inset-y-8 right-8 rounded-xl"
      panelClassName="border border-border bg-card text-card-foreground shadow-lg"
    />
  )
}

/* Card: belirgin border + golge ile net kart gorunumu. */
export function CardSheet(props: SheetProps) {
  return (
    <SheetShell
      {...props}
      edge="right"
      slot="styled-sheet"
      backdropClassName={solidBackdrop}
      anchorClassName="inset-y-6 right-6 rounded-xl"
      panelClassName="border-2 border-border bg-card text-card-foreground shadow-2xl"
    />
  )
}

/* Pill: asiri yuvarlak koseler, hap benzeri form. */
export function PillSheet(props: SheetProps) {
  return (
    <SheetShell
      {...props}
      edge="right"
      slot="styled-sheet"
      backdropClassName={solidBackdrop}
      anchorClassName="inset-y-6 right-6 rounded-[2.5rem]"
      panelClassName="border border-border bg-card text-card-foreground shadow-xl"
    />
  )
}

export default FloatingSheet
