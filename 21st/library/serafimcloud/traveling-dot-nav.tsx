"use client"

/**
 * Traveling dot nav.
 *
 * Inspired by the sidebar navigation Gustavo (@heyimgustavo on X) shared here:
 * https://x.com/heyimgustavo/status/2095140394296123570
 */

import * as React from "react"

import { cn } from "@/lib/utils"

export interface TravelingDotNavItem {
  id: string
  label: string
  href?: string
}

export interface TravelingDotNavSection {
  id: string
  label: string
  /** Section accent: tints the heading icon, the dot and the colour wave. */
  color: string
  icon?: React.ReactNode
  items: TravelingDotNavItem[]
}

interface TravelingDotNavProps {
  sections: TravelingDotNavSection[]
  /** Controlled active item id. */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  className?: string
}

/** Only if the dot's transitionend never arrives (hidden tab, odd engine). */
const LANDING_FALLBACK_MS = 600
/** How long the previous item keeps its slower exit transition. */
const LEAVE_MS = 200

/**
 * Sidebar table of contents with one shared indicator dot, measured frame by
 * frame from the reference recording:
 *
 * - click: the dot springs to the new item (a 280 ms spring, visually still
 *   by ~220 ms, no overshoot), swinging out to the left in an arc that grows
 *   with the distance and parking 5 px short of its dock; its colour crosses
 *   to the new section's accent and it goes slightly translucent mid-flight,
 *   like two dots crossfading. The old label slides back (130 ms) and fades
 *   from dark to muted (180 ms).
 * - the landing is the trigger: when the dot's flight transition ends it
 *   docks (65 ms), pushes the label 12 px right (160 ms) and paints a wave of
 *   the section colour left → right across it (200 ms, soft 16 px front).
 * - then the colour settles back to the dark text over ~800 ms. The resting
 *   active look is dark text with the accent dot.
 *
 * Pure CSS transitions and keyframes; the JS only measures layout and
 * listens for the dot's transitionend.
 */
export function TravelingDotNav({
  sections,
  value,
  defaultValue,
  onValueChange,
  className,
}: TravelingDotNavProps) {
  const [internal, setInternal] = React.useState<string | undefined>(
    () => defaultValue ?? sections[0]?.items[0]?.id,
  )
  const active = value ?? internal
  const [settled, setSettled] = React.useState(true)
  const [leaving, setLeaving] = React.useState<string | null>(null)
  const [flights, setFlights] = React.useState(0)
  const [arc, setArc] = React.useState(0)
  const [dotY, setDotY] = React.useState<number | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const dotRef = React.useRef<HTMLSpanElement>(null)
  const itemRefs = React.useRef(new Map<string, HTMLElement>())
  const prevActive = React.useRef<string | undefined>(undefined)
  const mounted = React.useRef(false)

  const activeColor = React.useMemo(
    () => sections.find((s) => s.items.some((i) => i.id === active))?.color,
    [sections, active],
  )

  const centerOf = (el: HTMLElement) => el.offsetTop + el.offsetHeight / 2

  const measure = React.useCallback(() => {
    const el = active ? itemRefs.current.get(active) : undefined
    setDotY(el ? centerOf(el) : null)
  }, [active])

  React.useLayoutEffect(() => {
    const prevId = prevActive.current
    prevActive.current = active
    measure()
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const next = active ? itemRefs.current.get(active) : undefined
    const prev = prevId ? itemRefs.current.get(prevId) : undefined
    if (!next || !prev) return
    // No flight transition (reduced motion): land right away.
    const dot = dotRef.current
    const flightMs = dot
      ? parseFloat(getComputedStyle(dot).transitionDuration) * 1000 || 0
      : 0
    if (flightMs === 0) {
      setSettled(true)
      return
    }
    // Arc amplitude grows with the distance, on top of the -5px park.
    const dy = Math.abs(centerOf(next) - centerOf(prev))
    setArc(Math.max(0, Math.min(dy / 12 - 4.25, 13.75)))
    setFlights((n) => n + 1)
    setSettled(false)
    setLeaving(prevId ?? null)
    // The landing (the dot's transitionend) is what settles the item; this
    // timer only covers the case where the event never arrives.
    const fallback = window.setTimeout(
      () => setSettled(true),
      flightMs + LANDING_FALLBACK_MS,
    )
    const leave = window.setTimeout(() => setLeaving(null), LEAVE_MS)
    return () => {
      window.clearTimeout(fallback)
      window.clearTimeout(leave)
    }
  }, [active, measure])

  const onDotTransitionEnd = (e: React.TransitionEvent<HTMLSpanElement>) => {
    if (e.target === e.currentTarget && e.propertyName === "top") {
      setSettled(true)
    }
  }

  React.useEffect(() => {
    const list = listRef.current
    if (!list || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    return () => ro.disconnect()
  }, [measure])

  const select = (id: string) => {
    if (id === active) return
    if (value === undefined) setInternal(id)
    onValueChange?.(id)
  }

  return (
    <nav className={cn("tdn", className)}>
      <style>{css}</style>
      <div ref={listRef} className="relative">
        {dotY !== null && (
          <span
            ref={dotRef}
            aria-hidden
            onTransitionEnd={onDotTransitionEnd}
            className={cn(
              "tdn-dot",
              !settled && "tdn-dot--flying",
              flights > 0 && (flights % 2 ? "tdn-dot--arc-a" : "tdn-dot--arc-b"),
            )}
            style={
              {
                top: dotY,
                backgroundColor: activeColor,
                "--tdn-arc": `${arc.toFixed(2)}px`,
              } as React.CSSProperties
            }
          />
        )}
        {sections.map((section) => (
          <div
            key={section.id}
            className="tdn-section"
            style={{ "--tdn-accent": section.color } as React.CSSProperties}
          >
            <div className="tdn-heading">
              {section.icon && (
                <span className="tdn-icon" style={{ color: section.color }}>
                  {section.icon}
                </span>
              )}
              {section.label}
            </div>
            {section.items.map((item) => {
              const isActive = item.id === active
              const itemClass = cn(
                "tdn-item",
                isActive && "tdn-item--active",
                isActive && settled && "tdn-item--settled",
                item.id === leaving && "tdn-item--leaving",
              )
              const setRef = (el: HTMLElement | null) => {
                if (el) itemRefs.current.set(item.id, el)
                else itemRefs.current.delete(item.id)
              }
              const label = (
                <span className="tdn-label">
                  {item.label}
                  <span aria-hidden className="tdn-fill">
                    {item.label}
                  </span>
                </span>
              )
              return item.href ? (
                <a
                  key={item.id}
                  ref={setRef}
                  href={item.href}
                  className={itemClass}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => select(item.id)}
                >
                  {label}
                </a>
              ) : (
                <button
                  key={item.id}
                  ref={setRef}
                  type="button"
                  className={itemClass}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => select(item.id)}
                >
                  {label}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </nav>
  )
}

export default TravelingDotNav

const css = `
.tdn {
  --tdn-text: #1a1a1a;
  --tdn-muted: #757575;
  --tdn-indent: 12px;
  --tdn-soft: 16px;
  /* dot flight: the measured spring (stiffness 820, damping 53) sampled as
     a linear() curve; it is visually still by ~220 ms and keeps creeping
     to rest until 280 ms, and its transitionend is what activates the item */
  --tdn-flight-ms: 280ms;
  --tdn-flight: linear(0, 0.11 6%, 0.26 12%, 0.43 18%, 0.60 24%, 0.72 30%, 0.85 36%, 0.905 39%, 0.944 45%, 0.966 51%, 0.982 56%, 0.991 62.5%, 0.995 69%, 0.999 77.5%, 1 86%, 1);
  --tdn-blend: cubic-bezier(0.32, 0.55, 0.28, 1);
  --tdn-out: cubic-bezier(0.25, 0.5, 0.3, 1);
  /* wave front: near-linear for 60% of the way, then eases out */
  --tdn-wave: linear(0, 0.11 8.5%, 0.23 17%, 0.32 25%, 0.43 33.5%, 0.55 42%, 0.65 50%, 0.72 58.5%, 0.79 67%, 0.86 75%, 0.92 83.5%, 0.97 92%, 1);
  font-size: 13px;
  line-height: 24px;
}
.dark .tdn { --tdn-text: #ededed; --tdn-muted: #7a7a7a; }
.tdn-section + .tdn-section { margin-top: 24px; }
.tdn-heading {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  margin-bottom: 4px;
  font-weight: 500;
  color: var(--tdn-text);
}
.tdn-icon { display: inline-flex; width: 14px; height: 14px; }
.tdn-icon > svg { width: 100%; height: 100%; }
.tdn-item {
  display: block;
  width: 100%;
  height: 24px;
  line-height: 24px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: var(--tdn-muted);
  transition: color 130ms var(--tdn-out);
}
.tdn-item:hover, .tdn-item--active { color: var(--tdn-text); }
.tdn-item--leaving { transition: color 180ms cubic-bezier(0.45, 0, 0.25, 1); }
.tdn-item:focus-visible { outline: 2px solid var(--tdn-accent); outline-offset: 2px; border-radius: 2px; }
.tdn-label {
  position: relative;
  display: inline-block;
  translate: 0 0;
  transition: translate 130ms cubic-bezier(0.25, 0.5, 0.25, 1);
}
.tdn-item--settled .tdn-label {
  translate: var(--tdn-indent) 0;
  transition: translate 160ms cubic-bezier(0.3, 0.4, 0.25, 1);
}
/* accent copy of the label, painted through a text-clipped gradient whose
   soft 16px front slides across; background-position is animatable in
   every engine, so no mask is involved */
.tdn-fill {
  position: absolute;
  inset: 0;
  color: transparent;
  pointer-events: none;
  -webkit-background-clip: text;
  background-clip: text;
  background-image: linear-gradient(90deg, var(--tdn-accent) 0, var(--tdn-accent) calc(50% - var(--tdn-soft) / 2), transparent calc(50% + var(--tdn-soft) / 2), transparent 100%);
  background-size: calc(200% + var(--tdn-soft)) 100%;
  background-repeat: no-repeat;
  background-position: 100% 0;
  transition: none;
}
.tdn-item--settled .tdn-fill {
  background-position: 0% 0;
  transition: background-position 200ms var(--tdn-wave);
  animation: tdn-settle 860ms cubic-bezier(0.3, 0.1, 0.66, 0.9) 205ms forwards;
}
@keyframes tdn-settle { from { opacity: 1; } to { opacity: 0; } }
.tdn-dot {
  position: absolute;
  left: 0;
  width: 4px;
  height: 4px;
  margin-top: -2px;
  border-radius: 9999px;
  pointer-events: none;
  translate: 0 0;
  transition:
    top var(--tdn-flight-ms) var(--tdn-flight),
    left 65ms cubic-bezier(0.2, 0.7, 0.3, 1),
    background-color 220ms var(--tdn-blend);
}
.tdn-dot--flying {
  left: -5px;
  transition:
    top var(--tdn-flight-ms) var(--tdn-flight),
    left var(--tdn-flight-ms) var(--tdn-flight),
    background-color 220ms var(--tdn-blend);
}
.tdn-dot--arc-a { animation: tdn-arc-a 258ms forwards; }
.tdn-dot--arc-b { animation: tdn-arc-b 258ms forwards; }
/* x swings out to the left and back; opacity dips mid-flight like two
   crossfading dots (the old one fading out under the new one) */
@keyframes tdn-arc-a {
  0% { translate: 0 0; opacity: 1; animation-timing-function: cubic-bezier(0.25, 0.4, 0.45, 1); }
  21% { opacity: 0.75; }
  39% { translate: calc(-1 * var(--tdn-arc, 0px)) 0; animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
  62% { opacity: 1; }
  100% { translate: 0 0; opacity: 1; }
}
@keyframes tdn-arc-b {
  0% { translate: 0 0; opacity: 1; animation-timing-function: cubic-bezier(0.25, 0.4, 0.45, 1); }
  21% { opacity: 0.75; }
  39% { translate: calc(-1 * var(--tdn-arc, 0px)) 0; animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
  62% { opacity: 1; }
  100% { translate: 0 0; opacity: 1; }
}
@supports not (animation-timing-function: linear(0, 1)) {
  .tdn {
    --tdn-wave: cubic-bezier(0.3, 0.2, 0.4, 1);
    --tdn-flight: cubic-bezier(0.32, 0.55, 0.28, 1);
    --tdn-flight-ms: 220ms;
  }
}
@media (prefers-reduced-motion: reduce) {
  .tdn .tdn-dot, .tdn .tdn-label, .tdn .tdn-item, .tdn .tdn-fill,
  .tdn .tdn-item--settled .tdn-label, .tdn .tdn-item--settled .tdn-fill { transition: none; animation: none; }
  .tdn .tdn-item--settled .tdn-fill { opacity: 0; }
}
`
