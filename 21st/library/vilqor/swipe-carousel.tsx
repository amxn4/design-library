"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
.mn-sw{scrollbar-width:none;-webkit-overflow-scrolling:touch}
.mn-sw::-webkit-scrollbar{display:none}
`

// From this width up the row turns into a grid and the controls go away (Tailwind needs whole class names).
const GRID = {
  md: { row: "md:grid md:snap-none md:overflow-visible md:m-0 md:p-0", item: "md:w-auto", controls: "md:hidden" },
  lg: { row: "lg:grid lg:snap-none lg:overflow-visible lg:m-0 lg:p-0", item: "lg:w-auto", controls: "lg:hidden" },
}

export interface SwipeCarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: React.ReactNode
  /** What one card is, for the dots' labels: "Plan", "Quote". */
  label?: string
  /** The card it opens on, without an animated scroll. */
  start?: number
  /** Width of each card; the next one peeks in on the right. */
  itemClassName?: string
  /** Turn into a grid from this width up (give it columns with gridClassName); a carousel at every width when left out. */
  gridFrom?: "md" | "lg"
  gridClassName?: string
  /** Previous and next buttons beside the dots. */
  arrows?: boolean
  previousLabel?: string
  nextLabel?: string
}

/**
 * A row of cards you swipe through, snapping card by card, with dots and arrows under it. Pass `gridFrom` and the
 * same cards become a grid on wider screens: one markup for the phone carousel and the desktop layout.
 */
export function SwipeCarousel({
  children,
  label = "Card",
  start = 0,
  itemClassName = "w-[85%] sm:w-[46%] lg:w-[31%]",
  gridFrom,
  gridClassName,
  arrows = true,
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
  ...props
}: SwipeCarouselProps) {
  const items = React.Children.toArray(children)
  const count = items.length
  const row = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState(start)
  const g = gridFrom ? GRID[gridFrom] : undefined

  const cardAt = (i: number) => row.current?.children[i] as HTMLElement | undefined
  // a card is "at rest" when its left edge sits on the row's own padding
  const restOf = (el: HTMLElement) => Math.max(0, el.offsetLeft - (parseFloat(getComputedStyle(row.current!).paddingLeft) || 0))

  React.useEffect(() => {
    const card = cardAt(start)
    if (!row.current || !card || start === 0) return
    row.current.scrollLeft = restOf(card)
    setActive(start)
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onScroll = () => {
    const el = row.current
    if (!el) return
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 4) return setActive(count - 1)
    let best = 0
    let bestDistance = Infinity
    for (let i = 0; i < count; i++) {
      const c = cardAt(i)
      const d = c ? Math.abs(restOf(c) - el.scrollLeft) : Infinity
      if (d < bestDistance) {
        best = i
        bestDistance = d
      }
    }
    setActive(best)
  }

  const go = (i: number) => {
    const c = cardAt(Math.min(Math.max(i, 0), count - 1))
    if (c) row.current?.scrollTo({ left: restOf(c), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }

  const round = "grid size-11 place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-35"

  return (
    <div className={cn("w-full", className)} {...props}>
      <style>{css}</style>
      <div
        ref={row}
        onScroll={onScroll}
        // a scrolling row clips whatever leaves its box, shadows included: room on every side for the cards' shadows,
        // taken back by negative margins so the cards stay where the layout puts them
        className={cn("mn-sw relative -mx-5 -my-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 py-8", g?.row, gridClassName)}
      >
        {items.map((child, i) => (
          <div key={i} className={cn("shrink-0 snap-start", itemClassName, g?.item)}>
            {child}
          </div>
        ))}
      </div>
      <div className={cn("relative mt-5 flex items-center justify-between gap-4", g?.controls)}>
        <div className="-ml-3 flex" role="group" aria-label={`${label}: ${count}`}>
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`${label} ${i + 1} of ${count}`}
              aria-current={i === active || undefined}
              className={cn("grid h-11 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", count > 5 ? "w-8" : "w-11")}
            >
              <span className={cn("h-1.5 rounded-full transition-all duration-300", i === active ? "w-5 bg-foreground/80" : "w-1.5 bg-foreground/25")} />
            </button>
          ))}
        </div>
        {arrows && (
          <div className="flex gap-2">
            <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label={previousLabel} className={cn(round, "bg-foreground/[0.06] text-muted-foreground hover:text-foreground")}>
              <ArrowLeft className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(active + 1)} disabled={active === count - 1} aria-label={nextLabel} className={cn(round, "bg-foreground/[0.1] text-foreground")}>
              <ArrowRight className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default SwipeCarousel
