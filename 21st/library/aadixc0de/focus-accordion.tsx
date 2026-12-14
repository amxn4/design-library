"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-lg:12px;--chatcn-radius-xl:16px;--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08)}.dark{--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5)}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-focus-accordion")) {
  const style = document.createElement("style")
  style.id = "chatcn-focus-accordion"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface FocusAccordionItem {
  id: string
  question: string
  /** A string is split into sentences; an array is used as given, one piece per line. */
  answer: string | string[]
}

export interface FocusAccordionProps
  extends Omit<React.ComponentProps<"div">, "children" | "title" | "defaultValue"> {
  items: FocusAccordionItem[]
  /** The open item, or null. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  title?: React.ReactNode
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

const pieces = (a: string | string[]) =>
  Array.isArray(a) ? a : (a.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [a]).map((s) => s.trim())

/**
 * An accordion where the answer comes into focus. Open a question and its panel opens on a spring
 * while the answer resolves a line at a time, each piece arriving out of a blur, and the other
 * questions recede so the one you asked stays in front. The plus turns into a minus with a small
 * overshoot. Close it and the lines blur away quickly as the panel settles shut.
 */
export function FocusAccordion({
  items,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  title,
  className,
  ...props
}: FocusAccordionProps) {
  const reduced = useReducedMotion()
  const loopRef = useFrameLoop()
  const [inner, setInner] = React.useState<string | null>(defaultValue)
  const open = valueProp !== undefined ? valueProp : inner
  const [run, setRun] = React.useState(0)
  const openRef = React.useRef(open)
  const panelRefs = React.useRef<(HTMLElement | null)[]>([])
  const innerRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const baseId = React.useId()

  // Each change restarts the line animations.
  const was = React.useRef(open)
  React.useEffect(() => {
    openRef.current = open
    if (was.current !== open) setRun((n) => n + 1)
    was.current = open
  }, [open])

  const toggle = (id: string) => {
    const next = open === id ? null : id
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  // Height springs: each panel chases its target and never jumps.
  React.useEffect(() => {
    const st = items.map((it, i) => ({
      h: it.id === openRef.current ? (innerRefs.current[i]?.offsetHeight ?? 0) : 0,
      v: 0,
    }))
    let last = performance.now()
    const tick = (now: number): boolean => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      st.forEach((s, i) => {
        const opening = items[i]?.id === openRef.current
        const target = opening ? (innerRefs.current[i]?.offsetHeight ?? 0) : 0
        if (reduced) {
          s.h = target
          s.v = 0
        } else {
          const [k, c] = opening ? [230, 24] : [320, 34]
          for (let n = 0; n < 4; n++) {
            const h = dt / 4
            s.v += (-k * (s.h - target) - c * s.v) * h
            s.h += s.v * h
          }
          if (Math.abs(s.h - target) < 0.05 && Math.abs(s.v) < 0.05) {
            s.h = target
            s.v = 0
          }
        }
        const el = panelRefs.current[i]
        if (el) el.style.height = `${Math.max(0, s.h).toFixed(2)}px`
      })
      return st.some((s, i) => {
        const to = items[i]?.id === openRef.current ? (innerRefs.current[i]?.offsetHeight ?? 0) : 0
        return s.v !== 0 || s.h !== to
      })
    }
    const el = panelRefs.current[0]
    const loop = el ? createFrameLoop(el, tick) : null
    loopRef.current = loop
    return () => loop?.stop()
  }, [items, reduced])

  return (
    <div
      data-slot="focus-accordion"
      data-focusing={open ? "" : undefined}
      className={cn(
        "group/acc bg-(color:--chatcn-card) border-(color:--chatcn-border) rounded-(--chatcn-radius-xl) shadow-(--chatcn-shadow-md) w-full max-w-[420px] border pb-2",
        className,
      )}
      {...props}
    >
      <style>
        {
          "@keyframes focus-accordion-in{from{opacity:0;filter:blur(6px);transform:translateY(4px)}}@keyframes focus-accordion-out{to{opacity:0;filter:blur(3px)}}"
        }
      </style>
      {title ? (
        <div className="text-(color:--chatcn-fg) text-[0.9375rem]/[1.5rem] tracking-[-0.006em] flex h-[58px] items-center gap-2 px-6 font-semibold">
          {title}
          <span className="bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) text-[0.75rem]/[1rem] rounded-full px-2 leading-5 font-medium tabular-nums">
            {items.length}
          </span>
        </div>
      ) : null}
      {items.map((it, i) => {
        const isOpen = open === it.id
        const lines = pieces(it.answer)
        const anim = run > 0 && !reduced ? (isOpen ? "in" : "out") : ""
        return (
          <div
            key={it.id}
            className="before:bg-(color:--chatcn-border) relative mx-2 before:absolute before:inset-x-4 before:top-0 before:h-px before:content-['']"
          >
            <button
              type="button"
              id={`${baseId}-q-${i}`}
              aria-expanded={isOpen}
              aria-controls={`${baseId}-a-${i}`}
              onClick={() => toggle(it.id)}
              className="hover:bg-(color:--chatcn-fill) rounded-(--chatcn-radius-lg) focus-visible:shadow-(--chatcn-shadow-input-focus) group/q relative flex h-[54px] w-full items-center justify-between gap-4 px-4 text-start transition-[background-color,transform] duration-150 outline-none active:scale-[0.985]"
            >
              <span
                className={cn(
                  "text-(color:--chatcn-fg) text-[0.9375rem]/[1.5rem] tracking-[-0.006em] font-medium tracking-tight transition-opacity duration-[450ms] ease-[var(--chatcn-ease-out)]",
                  !isOpen &&
                    "group-data-[focusing]/acc:opacity-65 group-data-[focusing]/acc:group-hover/q:opacity-85",
                )}
              >
                {it.question}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-300",
                  isOpen
                    ? "bg-(color:--chatcn-fg) text-(color:--chatcn-bg)"
                    : "text-(color:--chatcn-fg-muted) shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
                )}
              >
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  {[0, 90].map((base) => (
                    <path
                      key={base}
                      d="M2 7h10"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "50% 50%",
                        // Both strokes end level: the bar turns half a turn, the upright a quarter.
                        transform: `rotate(${isOpen ? 180 : base}deg)`,
                        transition: "transform 620ms cubic-bezier(0.34, 1.4, 0.64, 1)",
                      }}
                    />
                  ))}
                </svg>
              </span>
            </button>
            <section
              ref={(el) => {
                panelRefs.current[i] = el
              }}
              id={`${baseId}-a-${i}`}
              aria-labelledby={`${baseId}-q-${i}`}
              inert={!isOpen}
              className="overflow-hidden"
              style={{ height: 0 }}
            >
              <div
                ref={(el) => {
                  innerRefs.current[i] = el
                }}
                key={`${it.id}-${isOpen ? run : "c"}`}
                className={cn(
                  "text-(color:--chatcn-fg-muted) text-[0.875rem]/[1.25rem] tracking-[-0.003em] px-4 pb-[18px] leading-[22px]",
                  Array.isArray(it.answer) && "flex flex-col",
                )}
              >
                {lines.map((line, k) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one answer, in order
                    key={k}
                    className={Array.isArray(it.answer) ? "block" : "inline"}
                    style={
                      anim === "in"
                        ? {
                            animation: `focus-accordion-in 800ms var(--chatcn-ease-out) ${k * 120 + 80}ms both`,
                          }
                        : anim === "out"
                          ? {
                              animation: `focus-accordion-out 240ms cubic-bezier(0.4,0,1,1) ${(lines.length - 1 - k) * 30}ms both`,
                            }
                          : undefined
                    }
                  >
                    {line}
                    {Array.isArray(it.answer) || k === lines.length - 1 ? "" : " "}
                  </span>
                ))}
              </div>
            </section>
          </div>
        )
      })}
    </div>
  )
}

export default FocusAccordion
