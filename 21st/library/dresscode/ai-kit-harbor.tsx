"use client"

// DressCode motion: a few small, quiet moves that every page can use, all timed by the theme's motion tokens
// (--dc-ease*, --dc-dur-*, --dc-rise, --dc-stagger in dresscode-motion.css).
//
//   <Enter>          children come in one after another when the page opens (CSS only; the hero)
//   <Reveal>         rises in when it scrolls into view
//   <Stagger>        its children rise in one after another when it scrolls into view (a row of cards)
//   <StackedCards>   three or four step cards that stack up as the page scrolls (optional, one per landing page)
//   <CountUp>        a figure counts up once when it comes into view (a landing page's stats only; never in the app, never prices)
//   dc-lift          a class: a clickable card lifts a little on hover and presses in (a card that is a link gets it by itself)
//   useDelayedFlag   for loaders in the app: shows only after 300ms, then stays at least 500ms
//   <Photo reveal / zoom>   in photo.tsx: a photo wipes open on scroll, or zooms slowly on hover
//
// Without any part, dresscode-motion.css already times every shadcn transition (buttons, tabs, switches), opens
// accordions and tab panels smoothly, and lets photos settle in once they have loaded.
//
// Visitors who ask for less motion (prefers-reduced-motion) get the finished page: nothing is hidden and
// nothing moves. Without JavaScript nothing is hidden either. What is already on screen when the page
// opens never waits for a scroll.
import "./dresscode-motion.css"

import { Children, createElement, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react"

const REDUCE = "(prefers-reduced-motion: reduce)"
const canMove = () => typeof window !== "undefined" && "IntersectionObserver" in window && !window.matchMedia(REDUCE).matches
/** Below this share of the screen's height an element counts as "not seen yet". */
const FOLD = 0.92

type BoxProps = {
  as?: ElementType
  className?: string
  style?: CSSProperties
  children?: ReactNode
  id?: string
  "aria-labelledby"?: string
}

/**
 * Watches one element: marks it hidden while it is below the fold, shown once a sixth of it is in view, and
 * done when the rise has finished. The rise's transition applies only while shown, so afterwards a dc-lift
 * card or a button inside gets its own quick hover transitions back.
 */
function useScrollIn(attr: "data-reveal" | "data-stagger") {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !canMove() || el.getBoundingClientRect().top < window.innerHeight * FOLD) return
    if (attr === "data-stagger") [...el.children].forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(Math.min(i, 8))))
    el.setAttribute(attr, "hidden")
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        el.setAttribute(attr, "shown")
        io.disconnect()
        // getAnimations() flushes styles, so the rise's transitions (on el, or on its children) exist by now.
        const rise = el
          .getAnimations({ subtree: true })
          .filter((a) => {
            const t = (a.effect as KeyframeEffect | null)?.target
            return a instanceof CSSTransition && (t === el || t?.parentElement === el)
          })
        Promise.allSettled(rise.map((a) => a.finished)).then(() => {
          if (el.getAttribute(attr) === "shown") el.setAttribute(attr, "done")
        })
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      el.setAttribute(attr, "")
    }
  }, [attr])
  return ref
}

/**
 * The opening: the first child (the headline) comes in, the rest follow a beat later, one after another. Put it
 * on the hero's copy column; the whole first screen has settled in well under a second.
 */
export function Enter({ as = "div", className, style, children, ...rest }: BoxProps) {
  return createElement(as, { className, style, "data-enter": "", ...rest }, children)
}

/** Rises in when it scrolls into view. `delay` (ms) staggers neighbours by hand. */
export function Reveal({ as = "div", delay = 0, className, style, children, ...rest }: BoxProps & { delay?: number }) {
  const ref = useScrollIn("data-reveal")
  const s = delay ? ({ ...style, "--d": `${delay}ms` } as CSSProperties) : style
  return createElement(as, { ref, className, style: s, "data-reveal": "", ...rest }, children)
}

/** Its direct children rise in one after another when it scrolls into view. Put it on the grid or list itself. */
export function Stagger({ as = "div", className, style, children, ...rest }: BoxProps) {
  const ref = useScrollIn("data-stagger")
  return createElement(as, { ref, className, style, "data-stagger": "", ...rest }, children)
}

/**
 * Three or four cards that stack up as the page scrolls: each card holds still near the top of the screen
 * while the next one slides over it, and the ones behind step back a little. Driven only by the scroll
 * position (CSS scroll-driven animation), so scrolling back plays it backwards; the page scrolls normally.
 * Optional, at most one per landing page, and only for the three or four steps of How it works. Every child
 * gets a card surface of its own (a child that is already a `dc-card` keeps its own), so nothing behind it
 * shows through: a step number, a heading, a line and, if it helps, a small slice of the product drawn with
 * components; no photos inside, no extra shadows, no taller than about 420px. Browsers without scroll-driven animation, short screens (under 560px
 * tall) and visitors who ask for less motion get a plain list of the same cards.
 */
export function StackedCards({ as = "div", className, style, children, ...rest }: BoxProps) {
  // A callback ref (the element in state), so the render never hands a ref object around (React's ref lint rule).
  const [el, setEl] = useState<HTMLElement | null>(null)
  const items = Children.toArray(children)
  const n = items.length
  // Where each card's step back starts (the next card begins to cover it) and ends (the last card has
  // arrived), in pixels of scroll after the stack's top reaches the top of the screen. Measured from the grid's
  // rows, so cards of any height line up; until then (and without JavaScript) the CSS spreads them evenly.
  useEffect(() => {
    if (!el || !("ResizeObserver" in window)) return
    const place = () => {
      const kids = [...el.children] as HTMLElement[]
      if (!kids.length || getComputedStyle(kids[0]).position !== "sticky") return
      const cs = getComputedStyle(el)
      const rows = cs.gridTemplateRows.split(" ").map(parseFloat)
      const gap = parseFloat(cs.rowGap) || 0
      const tops: number[] = []
      let y = 0
      for (const h of rows) {
        tops.push(y)
        y += h + gap
      }
      const stuck = kids.map((k) => parseFloat(getComputedStyle(k).top) || 0)
      const last = kids.length - 1
      const end = tops[last] - stuck[last]
      kids.forEach((k, i) => {
        k.style.setProperty("--dc-from", `${Math.round(i < last ? tops[i + 1] - stuck[i] - rows[i] : end)}px`)
        k.style.setProperty("--dc-to", `${Math.round(end)}px`)
      })
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(el)
    return () => ro.disconnect()
  }, [el, n])
  return createElement(
    as,
    { ref: setEl, className: ["dc-stack", className].filter(Boolean).join(" "), style: { ...style, "--n": n } as CSSProperties, ...rest },
    items.map((child, i) => (
      <div key={i} className="dc-stack-item" style={{ "--i": i, "--after": n - 1 - i } as CSSProperties}>
        <div className="dc-stack-card">{child}</div>
      </div>
    )),
  )
}

/**
 * A figure that counts up once, when it comes into view. The server renders the final value, so it reads
 * right without JavaScript, in screenshots and for screen readers; the figure keeps the width of its final
 * value the whole time (tabular figures), so nothing around it moves. It never shows a value below zero or
 * above the final one. A figure already on the first screen when the page opens is shown as it is. For real
 * figures in a landing page's stats section only: never in the app (dashboard figures must be right on the
 * first frame), never prices, dates, phone numbers or anything a visitor compares.
 */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1200,
  className,
}: {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  /** In ms. */
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const fmt = (n: number) => prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
  useEffect(() => {
    const el = ref.current
    if (!el || !canMove() || !(value > 0) || el.getBoundingClientRect().top < window.innerHeight * FOLD) return
    let raf = 0
    const run = () => {
      // The clock starts at the first frame: a frame's timestamp can be a little earlier than performance.now()
      // here, and a negative t would show figures below zero (seen in the 12-04 Klein re-test).
      let start = -1
      const tick = (now: number) => {
        if (start < 0) start = now
        const t = Math.min(1, Math.max(0, (now - start) / duration))
        const eased = 1 - Math.pow(1 - t, 3)
        el.textContent = fmt(Math.min(value, Math.max(0, value * eased)))
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    el.textContent = fmt(0)
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        run()
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      el.textContent = fmt(value)
    }
    // fmt only depends on the props listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, prefix, suffix, decimals, duration])
  return (
    <span className={className}>
      {/* The final value, invisible, holds the width; the counting value sits on top of it, aligned right. */}
      <span aria-hidden="true" style={{ display: "inline-grid", fontVariantNumeric: "tabular-nums" }}>
        <span style={{ gridArea: "1 / 1", visibility: "hidden" }}>{fmt(value)}</span>
        <span ref={ref} style={{ gridArea: "1 / 1", justifySelf: "end" }}>
          {fmt(value)}
        </span>
      </span>
      <span className="sr-only">{fmt(value)}</span>
    </span>
  )
}

/**
 * For loaders in the app: true only once `busy` has lasted `delay` ms, and then for at least `min` ms, so a
 * quick answer shows no spinner and a slow one doesn't flicker.
 *   const showSpinner = useDelayedFlag(saving)
 */
export function useDelayedFlag(busy: boolean, delay = 300, min = 500) {
  const [shown, setShown] = useState(false)
  const since = useRef(0)
  useEffect(() => {
    if (busy && !shown) {
      const t = window.setTimeout(() => {
        since.current = performance.now()
        setShown(true)
      }, delay)
      return () => window.clearTimeout(t)
    }
    if (!busy && shown) {
      const t = window.setTimeout(() => setShown(false), Math.max(0, min - (performance.now() - since.current)))
      return () => window.clearTimeout(t)
    }
  }, [busy, shown, delay, min])
  return shown
}

export { useScrollIn }
