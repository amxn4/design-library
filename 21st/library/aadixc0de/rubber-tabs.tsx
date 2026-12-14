"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08)}.dark{--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5)}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-rubber-tabs")) {
  const style = document.createElement("style")
  style.id = "chatcn-rubber-tabs"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface RubberTab {
  value: string
  label: string
  content: React.ReactNode
}

export interface RubberTabsProps extends Omit<React.ComponentProps<"div">, "children" | "onChange"> {
  tabs: RubberTab[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Classes for the panel area; give it a height so the panels can slide over each other. */
  panelClassName?: string
}

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

const readReduced = () =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED).matches

/** True when the person asked for less motion. Movement goes; short fades stay. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduced, readReduced, () => false)
}

interface FrameLoop {
  /** Runs frames again, for a new target, a press or a prop. */
  wake: () => void
  stop: () => void
}

/** A component's frame loop, woken on every render: a new prop may need new frames. */
function useFrameLoop() {
  const ref = React.useRef<FrameLoop | null>(null)
  React.useEffect(() => {
    ref.current?.wake()
  })
  return ref
}

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

const PAD = 12

const THICK = 3

/** What a person (or a demo) does to a component that may set it moving. */
const WAKERS = [
  "pointerover",
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointercancel",
  "pointerout",
  "click",
  "keydown",
  "input",
  "focusin",
  "focusout",
  "dragover",
  "drop",
] as const

/**
 * A frame loop that sleeps. `tick` runs every frame and returns whether anything is still moving.
 * Once it says no, the loop drops to one frame a second (so a theme or layout change still lands),
 * and it stops while the component is off screen. `wake()` and any event inside the component
 * bring it back at once.
 */
function createFrameLoop(el: Element, tick: (now: number) => boolean): FrameLoop {
  const root = el.closest("[data-slot]") ?? el
  let frame = 0
  let timer = 0
  let awakeUntil = 0
  let visible = true
  let stopped = false
  const run = (now: number) => {
    frame = 0
    if (stopped) return
    const moving = tick(now)
    if (stopped || !visible) return
    if (moving || now < awakeUntil) frame = requestAnimationFrame(run)
    else
      timer = window.setTimeout(() => {
        timer = 0
        if (!frame && visible && !stopped) frame = requestAnimationFrame(run)
      }, 1000)
  }
  const wake = () => {
    if (stopped) return
    // Long enough for a new target to turn into speed before the first "still moving?" counts.
    awakeUntil = performance.now() + 200
    if (frame || !visible) return
    window.clearTimeout(timer)
    timer = 0
    frame = requestAnimationFrame(run)
  }
  const seen =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          (entries) => {
            const on = entries[entries.length - 1]?.isIntersecting ?? true
            if (on === visible) return
            visible = on
            if (on) wake()
            else {
              cancelAnimationFrame(frame)
              window.clearTimeout(timer)
              frame = 0
              timer = 0
            }
          },
          { rootMargin: "64px" },
        )
  seen?.observe(root)
  for (const type of WAKERS) root.addEventListener(type, wake, { passive: true })
  wake()
  return {
    wake,
    stop() {
      stopped = true
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      seen?.disconnect()
      for (const type of WAKERS) root.removeEventListener(type, wake)
    },
  }
}

/**
 * Tabs whose underline is a rubber band. The edge facing where you are going is stiff and shoots
 * ahead while the trailing edge is soft and catches up, so the band stretches across the jump and
 * thins as it stretches, then snaps back to the width of the label. Each label gets heavier and
 * brighter as the band passes under it, and the panels cross slide in the direction of travel.
 */
export function RubberTabs({
  tabs,
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  panelClassName,
  ...props
}: RubberTabsProps) {
  const reduced = useReducedMotion()
  const loopRef = useFrameLoop()
  const [inner, setInner] = React.useState(defaultValue ?? tabs[0]?.value ?? "")
  const value = valueProp ?? inner
  const sel = Math.max(
    0,
    tabs.findIndex((t) => t.value === value),
  )
  const target = React.useRef(sel)
  target.current = sel
  const bandRef = React.useRef<HTMLElement>(null)
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const labelRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const panelRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const shown = React.useRef(sel)
  const baseId = React.useId()

  const select = (i: number) => {
    const t = tabs[i]
    if (!t || i === target.current) return
    if (valueProp === undefined) setInner(t.value)
    onValueChange?.(t.value)
  }

  // The panels cross slide the way the band moved.
  React.useEffect(() => {
    const from = shown.current
    if (from === sel) return
    shown.current = sel
    // Too many tabs for the width: the row scrolls the picked one into view, not the page.
    const tab = tabRefs.current[sel]
    const row = tab?.parentElement
    if (tab && row && row.scrollWidth > row.clientWidth)
      row.scrollTo({
        left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2,
        behavior: reduced ? "auto" : "smooth",
      })
    const out = panelRefs.current[from]
    const inn = panelRefs.current[sel]
    if (!out || !inn) return
    for (const el of [out, inn]) for (const a of el.getAnimations()) a.cancel()
    if (reduced) return
    const d = sel > from ? 1 : -1
    out.animate(
      [
        { opacity: 1, transform: "translateX(0)", filter: "blur(0px)", visibility: "visible" },
        {
          opacity: 0,
          transform: `translateX(${-24 * d}px)`,
          filter: "blur(3px)",
          visibility: "visible",
        },
      ],
      { duration: 200, easing: MICRO_EASE.exit },
    )
    inn.animate([{ transform: `translateX(${34 * d}px)` }, { transform: "translateX(0)" }], {
      duration: 560,
      easing: "cubic-bezier(0.34, 1.25, 0.64, 1)",
      fill: "backwards",
    })
    inn.animate(
      [
        { opacity: 0, filter: "blur(3px)" },
        { opacity: 1, filter: "blur(0px)" },
      ],
      {
        duration: 340,
        delay: 40,
        easing: MICRO_EASE.out,
        fill: "backwards",
      },
    )
  }, [sel, reduced])

  // The rubber band: a stiff leading edge, a soft trailing one, and a band that thins as it stretches.
  React.useEffect(() => {
    const span = (i: number): [number, number] => {
      const el = tabRefs.current[i]
      return el ? [el.offsetLeft + PAD, el.offsetLeft + el.offsetWidth - PAD] : [0, 0]
    }
    const [l0, r0] = span(target.current)
    const s = { L: l0, R: r0, vL: 0, vR: 0 }
    let last = performance.now()
    const tick = (now: number): boolean => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      const [tl, tr] = span(target.current)
      if (reduced) {
        s.L = tl
        s.R = tr
      } else {
        const right = tr > s.R + 0.5 ? true : tl < s.L - 0.5 ? false : null
        const lead: [number, number] = [540, 28]
        const trail: [number, number] = [120, 19]
        const kL = right === false ? lead : trail
        const kR = right === true ? lead : trail
        for (let n = 0; n < 4; n++) {
          const h = dt / 4
          s.vL += (-kL[0] * (s.L - tl) - kL[1] * s.vL) * h
          s.L += s.vL * h
          s.vR += (-kR[0] * (s.R - tr) - kR[1] * s.vR) * h
          s.R += s.vR * h
        }
      }
      const w = Math.max(8, s.R - s.L)
      const b = bandRef.current
      if (b) {
        b.style.transform = `translateX(${s.L}px)`
        b.style.width = `${w}px`
        b.style.height = `${THICK * Math.min(1.12, Math.max(0.42, ((tr - tl) / w) ** 0.7))}px`
      }
      // Labels get heavier and brighter as the band passes under them.
      for (let i = 0; i < tabs.length; i++) {
        const [a, z] = span(i)
        const cov = Math.max(0, Math.min(z, s.R) - Math.max(a, s.L)) / (z - a || 1)
        const lab = labelRefs.current[i]
        if (!lab) continue
        lab.style.fontWeight = String(Math.round(420 + 190 * cov))
        lab.style.color = `color-mix(in oklab, var(--chatcn-fg) ${Math.round(cov * 100)}%, var(--chatcn-fg-muted))`
      }
      return Math.abs(s.L - tl) + Math.abs(s.R - tr) > 0.05 || Math.abs(s.vL) + Math.abs(s.vR) > 0.5
    }
    const el = bandRef.current
    const loop = el ? createFrameLoop(el, tick) : null
    loopRef.current = loop
    return () => loop?.stop()
  }, [tabs.length, reduced])

  return (
    <div data-slot="rubber-tabs" className={cn("w-full", className)} {...props}>
      <div
        role="tablist"
        className="relative flex h-11 [scrollbar-width:none] overflow-x-auto overflow-y-hidden px-2 shadow-[inset_0_-1px_0_var(--chatcn-border)] [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
          e.preventDefault()
          const n = (target.current + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length
          select(n)
          tabRefs.current[n]?.focus()
        }}
      >
        {tabs.map((t, i) => (
          <button
            key={t.value}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            aria-selected={sel === i}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={sel === i ? 0 : -1}
            data-label={t.label}
            onClick={() => select(i)}
            className="before:bg-(color:--chatcn-fill) focus-visible:before:shadow-(--chatcn-shadow-input-focus) text-[0.875rem]/[1.25rem] tracking-[-0.003em] relative inline-flex h-full shrink-0 cursor-pointer flex-col items-center justify-center px-3 outline-none before:absolute before:inset-x-1 before:inset-y-[7px] before:rounded-[7px] before:opacity-0 before:transition-[opacity,transform] before:duration-150 before:content-[''] after:invisible after:h-0 after:overflow-hidden after:font-[620] after:content-[attr(data-label)] hover:before:opacity-100 focus-visible:before:opacity-100 active:before:scale-[0.96] active:before:opacity-100"
          >
            <span
              ref={(el) => {
                labelRefs.current[i] = el
              }}
              className="text-(color:--chatcn-fg-muted) relative font-[420] whitespace-nowrap"
            >
              {t.label}
            </span>
          </button>
        ))}
        <i
          ref={bandRef}
          aria-hidden="true"
          className="bg-(color:--chatcn-fg) absolute bottom-0 left-0 h-[3px] rounded-t-[3px] will-change-transform"
        />
      </div>
      <div className={cn("relative h-48 overflow-hidden", panelClassName)}>
        {tabs.map((t, i) => (
          <div
            key={t.value}
            ref={(el) => {
              panelRefs.current[i] = el
            }}
            role="tabpanel"
            id={`${baseId}-panel-${i}`}
            aria-labelledby={`${baseId}-tab-${i}`}
            inert={sel !== i}
            className="absolute inset-0"
            style={sel === i ? undefined : { opacity: 0, visibility: "hidden" }}
          >
            {t.content}
          </div>
        ))}
      </div>
    </div>
  )
}

export default RubberTabs
