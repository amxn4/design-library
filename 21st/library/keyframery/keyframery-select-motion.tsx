"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animate, press as onPress } from "motion"
import { SelectContent as SelectContentPart, SelectItem as SelectItemPart, SelectItemIndicator as SelectItemIndicatorPart, SelectSelectAll as SelectSelectAllPart, SelectTrigger as SelectTriggerPart, SelectValue as SelectValuePart, createSelectController, ListData, Select as Select2, SelectArrow as SelectArrow2, SelectClear as SelectClear2, SelectEmpty as SelectEmpty2, SelectGroup as SelectGroup2, SelectGroupLabel as SelectGroupLabel2, SelectInput as SelectInput2, SelectItemIcon as SelectItemIcon2, SelectItemText as SelectItemText2, SelectLabel as SelectLabel2, SelectList as SelectList2, SelectProps, SelectSeparator as SelectSeparator2, SelectStatus as SelectStatus2, SelectValueIcon as SelectValueIcon2 } from "@ui-sdk/react/select"

// ---- inlined from registry/components/keyframery/core/motion-spring-core.ts ----
/* The spring behind every Keyframery motion curve, shared by both engines.

   A curve is a damped spring on normalised time: `zeta` is its damping ratio (1 = no overshoot)
   and `omega` its natural frequency over the whole duration (t from 0 to 1). The CSS engine writes
   it as a `linear()` easing over `calc(Nms * var(--kf-speed))`; the Motion engine turns the same
   two numbers into a physical spring over the same duration, so a Springy tab feels the same in
   both. `omega: 0` means "no spring": the house ease-out tween (Subtle, and reduced motion set to
   gentle). Plain TypeScript: no DOM, no framework. */

export type SpringShape = { zeta: number; omega: number }

/** The house ease-out, as CSS and as Motion's cubic-bezier array. */
export const HOUSE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)"
export const HOUSE_BEZIER = [0.22, 1, 0.36, 1] as const

/** No spring: the house tween. */
export const TWEEN: SpringShape = { zeta: 1, omega: 0 }

/** Where a spring released at 0 is at normalised time t. */
export function springAt({ zeta, omega }: SpringShape, t: number): number {
  if (zeta >= 1) return 1 - Math.exp(-omega * t) * (1 + omega * t)
  const damped = omega * Math.sqrt(1 - zeta ** 2)
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + (zeta / Math.sqrt(1 - zeta ** 2)) * Math.sin(damped * t))
}

/** The damping ratio that overshoots by `overshoot` (0.05 = 5%). 0 gives critical damping. */
export function zetaForOvershoot(overshoot: number): number {
  return overshoot <= 0 ? 1 : -Math.log(overshoot) / Math.sqrt(Math.PI ** 2 + Math.log(overshoot) ** 2)
}

/** The slowest spring of this damping that has settled (within 0.3%) over the last tenth. */
export function settlingOmega(zeta: number): number {
  let omega = 4
  while (omega < 60 && Array.from({ length: 11 }, (_, i) => 0.9 + i / 100).some((t) => Math.abs(springAt({ zeta, omega }, t) - 1) > 0.003)) omega += 0.25
  return omega
}

/** The spring a preset's bounce setting asks for. */
export function springForOvershoot(overshoot: number): SpringShape {
  const zeta = zetaForOvershoot(overshoot)
  return { zeta, omega: settlingOmega(zeta) }
}

const round = (value: number) => Math.round(value * 1000) / 1000

/** A spring as a CSS linear() easing, settled by the end. */
export function springEasing(shape: SpringShape): string {
  if (shape.omega === 0) return HOUSE_EASE
  const points = Array.from({ length: 39 }, (_, i) => (i + 1) / 40).map((t) => round(springAt(shape, t)).toFixed(3))
  return `linear(0, ${points.join(", ")}, 1)`
}

/** The springs of the four expressive styles, fitted to their linear() curves in src/index.css
    (scripts/tests/motion-spring.test.mjs checks every point is within 0.005). */
export const STYLE_SPRINGS = {
  subtle: { spring: TWEEN, pop: TWEEN },
  springy: { spring: { zeta: 0.68, omega: 10.16 }, pop: { zeta: 0.5, omega: 13.84 } },
  calm: { spring: { zeta: 0.998, omega: 8.44 }, pop: { zeta: 0.798, omega: 8 } },
  snappy: { spring: { zeta: 0.848, omega: 8.04 }, pop: { zeta: 0.678, omega: 9.58 } },
  playful: { spring: { zeta: 0.56, omega: 9.72 }, pop: { zeta: 0.37, omega: 15.06 } },
} as const satisfies Record<string, { spring: SpringShape; pop: SpringShape }>

/** A Motion transition (motion.dev) that follows `shape` over `durationMs`: a physical spring
    whose stiffness and damping make it trace the same curve as the CSS linear() easing. */
export function motionTransition(shape: SpringShape, durationMs: number) {
  const seconds = Math.max(durationMs, 1) / 1000
  if (shape.omega === 0) return { type: "tween" as const, duration: seconds, ease: [...HOUSE_BEZIER] as [number, number, number, number] }
  const omega = shape.omega / seconds
  return { type: "spring" as const, stiffness: omega ** 2, damping: 2 * shape.zeta * omega, mass: 1, restDelta: 0.001, restSpeed: 0.01 }
}

// ---- inlined from registry/components/keyframery/core/motion-tokens-core.ts ----
export type Ease = "house" | "spring" | "pop"

export type MotionTokens = {
  speed: number
  flourish: number
  spring: SpringShape
  pop: SpringShape
  reduced: boolean
}

const number = (style: CSSStyleDeclaration, name: string) => {
  const value = parseFloat(style.getPropertyValue(name))
  return Number.isFinite(value) ? value : null
}

const shape = (style: CSSStyleDeclaration, name: "spring" | "pop"): SpringShape => {
  const zeta = number(style, `--kf-${name}-zeta`)
  const omega = number(style, `--kf-${name}-omega`)
  return zeta === null || omega === null ? STYLE_SPRINGS.springy[name] : { zeta, omega }
}

/** Whether the visitor asked their system for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** The motion tokens in force on `element`. */
export function readMotion(element: Element): MotionTokens {
  const style = getComputedStyle(element)
  return {
    speed: number(style, "--kf-speed") ?? 1,
    flourish: number(style, "--kf-flourish") ?? 1,
    spring: shape(style, "spring"),
    pop: shape(style, "pop"),
    reduced: prefersReducedMotion(),
  }
}

/** The Motion transition for one move: `baseMs` is the duration written in the CSS engine
    (`calc(<baseMs>ms * var(--kf-speed))`). Pass `flourish: true` for an entrance or decoration
    whose duration also scales with --kf-flourish; at flourish 0 it lands at once. */
export function transition(tokens: MotionTokens, ease: Ease, baseMs: number, options: { flourish?: boolean; delayMs?: number } = {}) {
  const scale = tokens.speed * (options.flourish ? tokens.flourish : 1)
  const duration = baseMs * scale
  const delay = ((options.delayMs ?? 0) * scale) / 1000
  if (duration <= 0) return { duration: 0, delay }
  const curve = ease === "house" ? TWEEN : tokens[ease]
  return { ...motionTransition(curve, duration), delay }
}

/** A flourish amount: `amount(tokens, 0.04)` is 0.04 at full flourish and 0 in Subtle. Use it for the
    decorative part of a move (extra travel, overshoot scale, blur), never for its feedback part. */
export function amount(tokens: MotionTokens, full: number): number {
  return full * tokens.flourish
}

// ---- inlined from registry/components/keyframery/core/motion-moves-core.ts ----
export type Cleanup = () => void

/** Marks a part as driven by the Motion engine, so its CSS motion classes stand down. */
export function engine(element: HTMLElement): Cleanup {
  element.dataset.kfEngine = "motion"
  return () => delete element.dataset.kfEngine
}

/** UI SDK keeps a leaving element until the animations the browser lists on it have finished.
    Motion runs some values (height, a spring's tail) on its own clock, which the browser doesn't
    list, so an exit also holds a placeholder animation that finishes the moment Motion's does. */
export function held<T extends { then: (onResolve: () => void) => unknown }>(element: HTMLElement, animation: T): T {
  if (typeof element.animate !== "function") return animation
  const hold = element.animate([], { duration: 60_000 })
  const release = () => hold.playState !== "finished" && hold.finish()
  animation.then(release)
  setTimeout(release, 5_000)
  return animation
}

/* The height a panel opens to: the one UI SDK measured (--accordion-panel-height and the like) when
   it set one, else the content's own. */
function panelHeight(element: HTMLElement) {
  for (const name of Array.from(element.style)) if (/^--[\w-]+-panel-height$/.test(name)) return parseFloat(element.style.getPropertyValue(name)) || element.scrollHeight
  return element.scrollHeight
}

/* ---------------------------------------------------------------- Press */

/** Press: squeezes while held, springs back with the pop curve on release. Keyboard presses count. */
export function press(element: HTMLElement, options: { scale?: number; inMs?: number; outMs?: number } = {}): Cleanup {
  const { scale = 0.04, inMs = 150, outMs = 200 } = options
  const stop = onPress(element, () => {
    const tokens = readMotion(element)
    if (tokens.reduced || tokens.flourish === 0) return
    animate(element, { scale: 1 - amount(tokens, scale) }, transition(tokens, "spring", inMs))
    return () => {
      animate(element, { scale: 1 }, transition(readMotion(element), "pop", outMs))
    }
  })
  return () => {
    stop()
    element.style.scale = ""
  }
}

/* ---------------------------------------------------------------- Nested */

/** Nested: a dialog steps back while another opens over it (UI SDK sets `data-nested-open` on it), and
    comes forward again when that one closes. The same spring as its own entrance. */
export function nested(element: HTMLElement, state: { scale?: number; opacity?: number } = {}): Cleanup {
  const { scale = 0.95, opacity = 0.7 } = state
  let back = element.hasAttribute("data-nested-open")
  const observer = new MutationObserver(() => {
    const now = element.hasAttribute("data-nested-open")
    if (now === back) return
    back = now
    const tokens = readMotion(element)
    const to = now ? { scale, opacity } : { scale: 1, opacity: 1 }
    if (tokens.reduced) Object.assign(element.style, { scale: String(to.scale), opacity: String(to.opacity) })
    else animate(element, to, transition(tokens, "spring", 420))
  })
  observer.observe(element, { attributes: true, attributeFilter: ["data-nested-open"] })
  return () => observer.disconnect()
}

/* ---------------------------------------------------------------- Stretch */

type Edge = "top" | "right" | "bottom" | "left"
const EDGES: Edge[] = ["top", "right", "bottom", "left"]

/** Stretch: a marker that travels between items. UI SDK writes the target box as CSS variables
    (`--<prefix>-left` and so on) on the marker. Each edge is tracked twice: a fast track (260ms)
    and a slow one that starts 80ms later and runs 120ms longer. The inset is the smaller of the
    two, so the edge facing the travel leads and the other follows: the marker stretches across
    the gap and closes up. Lag and extra length are flourish, so in Subtle the marker simply slides. */
export function stretch(element: HTMLElement, options: { prefix: string; baseMs?: number; lagMs?: number; extraMs?: number }): Cleanup {
  const { prefix, baseMs = 260, lagMs = 80, extraMs = 120 } = options
  const fast: Record<Edge, number> = { top: 0, right: 0, bottom: 0, left: 0 }
  const slow: Record<Edge, number> = { ...fast }
  const running: { stop(): void }[] = []
  let placed = false

  /* The painted insets also go out as the CSS engine's --kf-la/--kf-lb… pairs, so anything styled
     against the marker's live position (the tabs' clipped copy of the labels) follows it. */
  const paint = () => {
    for (const edge of EDGES) {
      const px = `${Math.min(fast[edge], slow[edge])}px`
      element.style[edge] = px
      element.style.setProperty(`--kf-${edge[0]}a`, px)
      element.style.setProperty(`--kf-${edge[0]}b`, px)
    }
  }
  const target = () => {
    const style = getComputedStyle(element)
    return Object.fromEntries(EDGES.map((edge) => [edge, parseFloat(style.getPropertyValue(`--${prefix}-${edge}`)) || 0])) as Record<Edge, number>
  }
  let last = ""
  const update = () => {
    const next = target()
    /* Painting writes the style attribute too: only a new target from UI SDK starts a move. */
    const key = EDGES.map((edge) => next[edge].toFixed(2)).join()
    if (key === last) return
    last = key
    const tokens = readMotion(element)
    running.splice(0).forEach((a) => a.stop())
    if (!placed || tokens.reduced) {
      Object.assign(fast, next)
      Object.assign(slow, next)
      placed = next.left + next.right + next.top + next.bottom !== 0
      return paint()
    }
    for (const edge of EDGES) {
      if (fast[edge] === next[edge] && slow[edge] === next[edge]) continue
      running.push(animate(fast[edge], next[edge], { ...transition(tokens, "house", baseMs), onUpdate: (v) => ((fast[edge] = v), paint()) }))
      const slowMs = baseMs + extraMs * tokens.flourish
      running.push(
        animate(slow[edge], next[edge], {
          ...transition(tokens, "house", slowMs, { delayMs: lagMs * tokens.flourish }),
          onUpdate: (v) => ((slow[edge] = v), paint()),
        }),
      )
    }
  }

  update()
  const observer = new MutationObserver(update)
  observer.observe(element, { attributes: true, attributeFilter: ["style"] })
  const resize = new ResizeObserver(() => ((last = ""), update()))
  if (element.parentElement) resize.observe(element.parentElement)
  return () => {
    observer.disconnect()
    resize.disconnect()
    running.forEach((a) => a.stop())
    for (const edge of EDGES) {
      element.style[edge] = ""
      element.style.removeProperty(`--kf-${edge[0]}a`)
      element.style.removeProperty(`--kf-${edge[0]}b`)
    }
  }
}

/* ---------------------------------------------------------------- Direction */

const OFFSET: Record<string, [number, number]> = { right: [32, 0], left: [-32, 0], down: [0, 24], up: [0, -24] }

/** Direction: content that replaces content arrives from the side it was reached from, with a
    little blur, on the spring (460ms). The fade is feedback; travel and blur are flourish. */
export function directionIn(element: HTMLElement, options: { attribute?: string; baseMs?: number } = {}): Cleanup {
  const { attribute = "activationDirection", baseMs = 460 } = options
  const tokens = readMotion(element)
  const [x, y] = OFFSET[element.dataset[attribute] ?? ""] ?? [0, 0]
  const moves = !tokens.reduced
  const from = {
    opacity: 0,
    x: moves ? amount(tokens, x) : 0,
    y: moves ? amount(tokens, y) : 0,
    filter: `blur(${moves ? amount(tokens, 6) : 0}px)`,
  }
  const animation = animate(element, { opacity: [from.opacity, 1], x: [from.x, 0], y: [from.y, 0], filter: [from.filter, "blur(0px)"] }, transition(tokens, "spring", baseMs))
  return () => animation.stop()
}

/** The way out: a quick house fade (200ms), leaving toward the opposite side by 24px of flourish. */
export function directionOut(element: HTMLElement, options: { attribute?: string; baseMs?: number } = {}) {
  const { attribute = "activationDirection", baseMs = 200 } = options
  const tokens = readMotion(element)
  const [x, y] = OFFSET[element.dataset[attribute] ?? ""] ?? [0, 0]
  const moves = !tokens.reduced
  return held(
    element,
    animate(
    element,
    { opacity: 0, x: moves ? -amount(tokens, x * 0.75) : 0, y: moves ? -amount(tokens, y * 0.66) : 0, filter: `blur(${moves ? amount(tokens, 6) : 0}px)` },
    transition(tokens, "house", baseMs),
    ),
  )
}

/** Runs `onEnter` when the element shows and `onLeave` the moment UI SDK marks it as leaving
    (data-ending-style). Reopened while still leaving, it runs `onEnter` again from wherever the exit
    had got to.

    The leave has to start in the very call that sets data-ending-style: UI SDK asks
    `getAnimations()` right after it, and removes the element at once if nothing is running. A
    MutationObserver only answers after that, so the element's own setAttribute is wrapped to start
    the exit synchronously; the observer stays for every other change. */
export function presence(element: HTMLElement, moves: { onEnter?: (el: HTMLElement) => Cleanup | void; onLeave?: (el: HTMLElement) => unknown }): Cleanup {
  let stopEnter: Cleanup | void | undefined
  let entered = false
  let leaving = false
  const enter = () => {
    stopEnter?.()
    entered = true
    leaving = false
    stopEnter = moves.onEnter?.(element)
  }
  const sync = () => {
    const ending = element.hasAttribute("data-ending-style")
    const hidden = element.hasAttribute("hidden")
    if (ending && !leaving) {
      leaving = true
      moves.onLeave?.(element)
    } else if (hidden) {
      stopEnter?.()
      stopEnter = undefined
      entered = leaving = false
    } else if (!ending && (leaving || !entered)) enter()
  }
  /* Shown on its first render: animate only when UI SDK marks the open (data-starting-style), as
     the CSS twin does. A part that is simply open when the page draws (a default-open accordion)
     stays still, so nothing grows under the reader or changes size while a layout measures it. */
  if (!element.hasAttribute("hidden")) {
    if (element.hasAttribute("data-starting-style")) enter()
    else entered = true
  }
  const own = Object.prototype.hasOwnProperty.call(element, "setAttribute")
  const native = element.setAttribute
  element.setAttribute = function setAttribute(name: string, value: string) {
    native.call(this, name, value)
    if (name === "data-ending-style") sync()
  }
  const observer = new MutationObserver(sync)
  observer.observe(element, { attributes: true, attributeFilter: ["data-ending-style", "hidden"] })
  return () => {
    observer.disconnect()
    if (own) element.setAttribute = native
    else delete (element as { setAttribute?: unknown }).setAttribute
    stopEnter?.()
  }
}

/** Runs several moves as one, with one cleanup. */
export function together(...cleanups: (Cleanup | void | undefined)[]): Cleanup {
  return () => cleanups.forEach((cleanup) => cleanup?.())
}

/* ---------------------------------------------------------------- Unfold */

/* 8px toward the trigger: a popup below its trigger starts 8px higher, and so on. */
const NUDGE: Record<string, [number, number]> = { bottom: [0, -8], top: [0, 8], left: [8, 0], right: [-8, 0] }

type UnfoldOptions = { scale?: number; flourishScale?: number; nudge?: number; blur?: number; inMs?: number; ease?: "spring" | "pop"; outMs?: number; outScale?: number; outBlur?: number }

/** Unfold (anything that pops up): grows out of its trigger from 0.86, 8px closer to it, out of a
    6px blur, on the spring (380ms). The fade, the 8px and 0.95 are feedback; the grow beyond 0.95
    and the blur are flourish. A popup shown as a sheet (data-presentation=sheet) only fades. */
export function unfoldIn(element: HTMLElement, options: UnfoldOptions = {}): Cleanup {
  const { scale = 0.95, flourishScale = 0.09, nudge = 8, blur = 6, inMs = 380, ease = "spring" } = options
  const tokens = readMotion(element)
  if (tokens.reduced) return () => {}
  const sheet = element.dataset.presentation === "sheet"
  const [nx, ny] = sheet ? [0, 0] : (NUDGE[element.dataset.side ?? ""] ?? [0, 0]).map((v) => (v / 8) * nudge)
  const from = sheet ? 1 : scale - amount(tokens, flourishScale)
  const animation = animate(
    element,
    { opacity: [0, 1], scale: [from, 1], x: [nx, 0], y: [ny, 0], filter: [`blur(${sheet ? 0 : amount(tokens, blur)}px)`, "blur(0px)"] },
    transition(tokens, ease, inMs),
  )
  return () => animation.stop()
}

/** The way out: 150ms on the house curve, shrinking only to 0.96. */
export function unfoldOut(element: HTMLElement, options: UnfoldOptions = {}) {
  const { outMs = 150, outScale = 0.96, outBlur = 2 } = options
  const tokens = readMotion(element)
  if (tokens.reduced) return
  const sheet = element.dataset.presentation === "sheet"
  return held(
    element,
    animate(
    element,
    { opacity: 0, scale: sheet ? 1 : outScale, filter: `blur(${sheet ? 0 : amount(tokens, outBlur)}px)` },
    transition(tokens, "house", outMs),
    ),
  )
}

/* ---------------------------------------------------------------- Fade */

/** Fade: things that only appear (backdrops, overlays): opacity, on the house curve. */
export function fadeIn(element: HTMLElement, options: { ms?: number; blur?: number } = {}): Cleanup {
  const { ms = 200, blur = 0 } = options
  const tokens = readMotion(element)
  if (tokens.reduced) return () => {}
  const keyframes: Record<string, unknown> = { opacity: [0, 1] }
  if (blur) keyframes.backdropFilter = [`blur(0px)`, `blur(${amount(tokens, blur)}px)`]
  const animation = animate(element, keyframes, transition(tokens, "house", ms))
  return () => animation.stop()
}

export function fadeOut(element: HTMLElement, options: { ms?: number } = {}) {
  const { ms = 150 } = options
  const tokens = readMotion(element)
  if (tokens.reduced) return
  return held(element, animate(element, { opacity: 0 }, transition(tokens, "house", ms)))
}

/* ---------------------------------------------------------------- Cascade */

const CASCADE_SKIP = '[data-slot$="-close"], [data-slot$="-arrow"], style, template'

/** Cascade (rows inside something that just opened): each child rises 8px out of a 4px blur, 40ms
    after the one before it (the first after a 40ms lead-in, so it is seen), on the spring (420ms).
    All flourish: at 0 the rows are simply there. `select` picks the rows (default: the children). */
export type CascadeOptions = { select?: string; skip?: string; ms?: number; stepMs?: number; leadMs?: number; rise?: number; blur?: number }

export function cascadeIn(element: HTMLElement, options: CascadeOptions = {}): Cleanup {
  const { select, skip, ms = 420, stepMs = 40, leadMs = 40, rise = 8, blur = 4 } = options
  const tokens = readMotion(element)
  if (tokens.reduced || tokens.flourish === 0) return () => {}
  const rows = (select ? [...element.querySelectorAll<HTMLElement>(select)] : ([...element.children] as HTMLElement[])).filter(
    (row) => row instanceof HTMLElement && !row.matches(CASCADE_SKIP) && !(skip && row.matches(skip)),
  )
  const running = rows.map((row, i) => {
    row.style.opacity = "0"
    return animate(
      row,
      { opacity: [0, 1], y: [rise, 0], filter: [`blur(${blur}px)`, "blur(0px)"] },
      transition(tokens, "spring", ms, { flourish: true, delayMs: leadMs + Math.min(i, 9) * stepMs }),
    )
  })
  return () => running.forEach((a) => a.stop())
}

/* ---------------------------------------------------------------- Height */

/** Height (accordion, collapsible): the panel opens from 0 to its height on the house curve
    (380ms), then lets go of the height so it can grow with its content. */
export function heightIn(element: HTMLElement, options: { ms?: number } = {}): Cleanup {
  const { ms = 380 } = options
  const tokens = readMotion(element)
  if (tokens.reduced) return () => {}
  const to = panelHeight(element)
  const animation = animate(element, { height: [0, to] }, transition(tokens, "house", ms))
  animation.then(() => (element.style.height = ""))
  return () => {
    animation.stop()
    element.style.height = ""
  }
}

export function heightOut(element: HTMLElement, options: { ms?: number } = {}) {
  const { ms = 380 } = options
  const tokens = readMotion(element)
  if (tokens.reduced) return
  return held(element, animate(element, { height: [element.offsetHeight, 0] }, transition(tokens, "house", ms)))
}

/* ---------------------------------------------------------------- Appear */

/** A value as the CSS twin writes it: base + coefficient × flourish (calc(8px+16px*var(--kf-flourish))). */
export type Amount = [base: number, perFlourish: number]

/** Where an element starts when it appears, or ends when it leaves: what its CSS twin puts under
    data-starting-style / data-ending-style. Read from the CSS primitive by scripts/motion/motionize.mjs. */
export type AppearState = {
  opacity?: number
  scale?: Amount
  x?: Amount
  y?: Amount
  blur?: Amount
  backdropBlur?: Amount
  /* Pixels toward the trigger, by data-side (popups): bottom starts higher, and so on. */
  side?: number
  /* From (or to) no height: the panel opens to its content's height, then lets go of it. */
  height?: boolean
}

export type AppearSpec = {
  ms?: number
  ease?: "house" | "spring" | "pop"
  from?: AppearState
  out?: AppearState & { ms?: number; ease?: "house" | "spring" | "pop" }
  /* The element's resting backdrop blur, when it has one (dialog backdrops). */
  restBackdropBlur?: number
  /* Shown instantly (data-instant: a tooltip moving between triggers): no animation. */
  instant?: boolean
}

const value = (tokens: MotionTokens, a: Amount | undefined) => (a ? a[0] + a[1] * tokens.flourish : undefined)

function keyframesFor(element: HTMLElement, tokens: MotionTokens, state: AppearState) {
  const sheet = element.dataset.presentation === "sheet"
  const out: Record<string, number | string> = {}
  if (state.opacity !== undefined) out.opacity = state.opacity
  if (!sheet) {
    const scale = value(tokens, state.scale)
    if (scale !== undefined) out.scale = scale
    let x = value(tokens, state.x) ?? 0
    let y = value(tokens, state.y) ?? 0
    if (state.side) {
      const [nx, ny] = NUDGE[element.dataset.side ?? ""] ?? [0, 0]
      x += (nx / 8) * state.side
      y += (ny / 8) * state.side
    }
    if (state.x || state.side) out.x = x
    if (state.y || state.side) out.y = y
    const blur = value(tokens, state.blur)
    if (blur !== undefined) out.filter = `blur(${blur}px)`
  }
  const backdrop = value(tokens, state.backdropBlur)
  if (backdrop !== undefined) out.backdropFilter = `blur(${backdrop}px)`
  return out
}

const REST: Record<string, number | string> = { opacity: 1, scale: 1, x: 0, y: 0, filter: "blur(0px)" }

/** Appear: an element comes in from its starting state, as its CSS twin's data-starting-style. */
export function appearIn(element: HTMLElement, spec: AppearSpec): Cleanup {
  const tokens = readMotion(element)
  if (tokens.reduced || !spec.from || (spec.instant && element.hasAttribute("data-instant"))) return () => {}
  const from = keyframesFor(element, tokens, spec.from)
  const keyframes: Record<string, [number | string, number | string]> = {}
  for (const [key, start] of Object.entries(from))
    keyframes[key] = [start, key === "backdropFilter" ? `blur(${spec.restBackdropBlur ?? 0}px)` : REST[key]]
  const options = transition(tokens, spec.ease ?? "house", spec.ms ?? 200)
  const animations = Object.keys(keyframes).length ? [animate(element, keyframes, options)] : []
  if (spec.from.height) {
    /* Reopened while closing: grow from where the close had got to. */
    const start = element.style.height ? element.offsetHeight : 0
    element.style.overflow = ""
    const height = animate(element, { height: [start, panelHeight(element)] }, transition(tokens, "house", spec.ms ?? 380))
    height.then(() => (element.style.height = ""))
    animations.push(height)
  }
  return () => {
    animations.forEach((a) => a.stop())
    if (spec.from?.height) element.style.height = ""
  }
}

/** And leaves toward its ending state, as data-ending-style. */
export function appearOut(element: HTMLElement, spec: AppearSpec) {
  const tokens = readMotion(element)
  if (tokens.reduced || !spec.out) return
  const options = transition(tokens, spec.out.ease ?? spec.ease ?? "house", spec.out.ms ?? spec.ms ?? 150)
  const keyframes: Record<string, number | string> = keyframesFor(element, tokens, spec.out)
  if (spec.out.height) Object.assign(keyframes, { height: [element.offsetHeight, 0] })
  if (spec.out.height) element.style.overflow = "hidden"
  return held(element, animate(element, keyframes, options))
}

/** The enter and leave handlers for presence(): appear (and cascade the rows) in, appear out. */
export function appearing(spec: AppearSpec, options: { cascade?: boolean | CascadeOptions } = {}) {
  const cascade = options.cascade === true ? {} : options.cascade || null
  return {
    onEnter: (element: HTMLElement) => (cascade ? together(appearIn(element, spec), cascadeIn(element, cascade)) : appearIn(element, spec)),
    onLeave: (element: HTMLElement) => appearOut(element, spec),
  }
}

/** The same for content that replaces content (Direction), with an optional cascade. */
export function directing(options: { cascade?: boolean | CascadeOptions } = {}) {
  const cascade = options.cascade === true ? {} : options.cascade || null
  return {
    onEnter: (element: HTMLElement) => (cascade ? together(directionIn(element), cascadeIn(element, cascade)) : directionIn(element)),
    onLeave: (element: HTMLElement) => directionOut(element),
  }
}

// ---- inlined from registry/components/keyframery/motion/use-move.ts ----
type Move = (element: HTMLElement) => (() => void) | void

export function useMove<T extends HTMLElement>(ref: React.Ref<T> | undefined, ...moves: Move[]): React.RefCallback<T> {
  const latest = React.useRef(moves)
  latest.current = moves
  return React.useCallback(
    (element: T | null) => {
      if (typeof ref === "function") ref(element)
      else if (ref) (ref as React.RefObject<T | null>).current = element
      if (!element) return
      const cleanups = latest.current.map((move) => move(element))
      return () => {
        cleanups.forEach((cleanup) => cleanup?.())
        if (typeof ref === "function") ref(null)
        else if (ref) (ref as React.RefObject<T | null>).current = null
      }
    },
    [ref],
  )
}

// ---- inlined from registry/components/keyframery/primitives/select.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesSelect<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = "@keyframes kf-value-up{from{translate:0 0.75em;opacity:0;filter:blur(3px)}}"

function SelectTriggerPrimitivesSelect({ ref, className, ...props }: React.ComponentProps<typeof SelectTriggerPart>) {
  return (
    <SelectTriggerPart
      className={withClassPrimitivesSelect("", className)}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => press(el))}
    />
  )
}

/* The value text is wrapped in a span keyed by its label, so a new value mounts fresh and rises in.
   A readiness gate keeps the first value still on load. Pass `render` to take over. */
function SelectValuePrimitivesSelect({ className, render, ...props }: React.ComponentProps<typeof SelectValuePart>) {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])
  return (
    <>
      <style href="kf-select-value" precedence="default">
        {keyframes}
      </style>
      <SelectValuePart
        className={withClassPrimitivesSelect("overflow-hidden", className)}
        render={
          render ??
          ((partProps, state) => (
            <span {...partProps}>
              <span
                key={state.placeholder ? "\u0000placeholder" : state.label}
                className={cn(
                  "block truncate",
                  ready && "[animation:kf-value-up_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)] motion-reduce:animate-none!",
                )}
              >
                {partProps.children}
              </span>
            </span>
          ))
        }
        {...props}
      />
    </>
  )
}

/* Unfold + Cascade + Glide. Rows cascade whether they sit in the content or in a SelectList. */
function SelectContentPrimitivesSelect({ ref, className, ...props }: React.ComponentProps<typeof SelectContentPart>) {
  return (
    <SelectContentPart
      className={withClassPrimitivesSelect(
        cn(
          "group/kf-select origin-(--transform-origin)",
          /* Glide */
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[[data-highlighted]]:before:block starting:before:opacity-0",
          "motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => presence(el, appearing({ ms: 380, ease: "spring", from: { side: 8, scale: [0.95, -0.09], opacity: 0, blur: [0, 6] }, out: { scale: [0.96, 0], opacity: 0, blur: [0, 2], ms: 150, ease: "house" } }, { cascade: { select: ":scope > [data-slot=\"select-list\"] > *", stepMs: 32, skip: "[data-slot=\"select-list\"]" } })))}
    />
  )
}

function SelectItemPrimitivesSelect<T = string>({ className, ...props }: React.ComponentProps<typeof SelectItemPart<T>>) {
  return <SelectItemPart<T> className={withClassPrimitivesSelect("data-highlighted:[anchor-name:--kf-hl]", className)} {...props} />
}

function SelectSelectAllPrimitivesSelect({ className, ...props }: React.ComponentProps<typeof SelectSelectAllPart>) {
  return <SelectSelectAllPart className={withClassPrimitivesSelect("data-highlighted:[anchor-name:--kf-hl]", className)} {...props} />
}

/* Draw: the check's stroke draws in when its item is chosen, and again as the list unfolds.
   Works with any check path up to 24 units long. */
function SelectItemIndicatorPrimitivesSelect({ className, ...props }: React.ComponentProps<typeof SelectItemIndicatorPart>) {
  return (
    <SelectItemIndicatorPart
      className={withClassPrimitivesSelect(
        cn(
          "[&_:is(path,polyline)]:[stroke-dasharray:24] [&_:is(path,polyline)]:[stroke-dashoffset:24]",
          "[&_:is(path,polyline)]:transition-[stroke-dashoffset] [&_:is(path,polyline)]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_:is(path,polyline)]:ease-house",
          "data-selected:[&_:is(path,polyline)]:[stroke-dashoffset:0] data-selected:[&_:is(path,polyline)]:delay-[calc(100ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "data-selected:[&_:is(path,polyline)]:starting:[stroke-dashoffset:24]",
          "group-data-starting-style/kf-select:[&_:is(path,polyline)]:[stroke-dashoffset:24]!",
          "motion-reduce:[&_:is(path,polyline)]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { SelectContentPrimitivesSelect, SelectItemPrimitivesSelect, SelectItemIndicatorPrimitivesSelect, SelectSelectAllPrimitivesSelect, SelectTriggerPrimitivesSelect, SelectValuePrimitivesSelect }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The sheet. Its motion (unfold, cascade, the gliding highlight) comes from the primitive. */
const sheet = cn(
  "group/content m-0 flex min-w-(--anchor-width) flex-col border-0 p-0 outline-none",
  "[--list-height:var(--available-height)]",
  /* Items placed straight in the sheet get the list's padding and scrolling. */
  "not-has-[[data-slot=select-list]]:max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] not-has-[[data-slot=select-list]]:scroll-py-1.5 not-has-[[data-slot=select-list]]:overflow-y-auto not-has-[[data-slot=select-list]]:overscroll-contain not-has-[[data-slot=select-list]]:p-1.5",
  "rounded-[14px] bg-[var(--select-face,var(--popover))] text-[color:var(--select-ink,var(--popover-foreground))]",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
  "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
  "before:rounded-[8px] before:bg-[var(--select-accent,var(--accent))] has-[[data-disabled][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--select-accent,var(--accent))_50%,transparent)]",
  /* As a sheet (presentation="sheet", or "auto" on small touch screens): UI SDK stretches it across
     the bottom of the screen, so it drops its own width, squares its bottom edge, leaves room for the
     home indicator and shows a grip. */
  "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
  "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
  "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
)

/* One row for items and the select-all row. No background of its own: the gliding highlight sits under it. */
const row = cn(
  "group/item relative flex min-h-8 cursor-default items-center gap-2 rounded-[8px] px-2 py-1.5 text-[13px] leading-4 outline-none select-none",
  "data-highlighted:text-[color:var(--select-ink,var(--accent-foreground))]",
  "data-disabled:pointer-events-none data-disabled:text-muted-foreground/60",
  /* Rows without an icon keep the icon column when another row in the list has one. */
  "[[data-has-icons]_&:not([data-has-icon])]:ps-8",
)

const field = cn(
  "flex h-[var(--select-height,2.25rem)] w-full min-w-0 items-center gap-2 rounded-[var(--select-radius,10px)] bg-[var(--select-face,var(--background))] px-3 text-[13px] text-[color:var(--select-ink,var(--foreground))] outline-none",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
  "[transition:box-shadow_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1)),scale_calc(200ms*var(--kf-speed,1))_var(--ease-pop)] motion-reduce:transition-none!",
)

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3.25 3.25" />
    </svg>
  )
}

/* A popover on wide screens and a sheet from the bottom edge on small touch screens (UI SDK's
   presentation="auto"). Pass presentation="popover" to keep it floating everywhere. */
function Select<T = string, Multiple extends boolean | undefined = false>(
  { speed, presentation = "auto", ...props }: SelectProps<T, Multiple> & SpeedProps,
) {
  return (
    <Speed speed={speed}>
      <Select2<T, Multiple> presentation={presentation} {...(props as SelectProps<T, Multiple>)} />
    </Speed>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectLabel2>) {
  return (
    <SelectLabel2
      className={withClass("mb-2 block text-[13px] leading-none font-medium text-foreground data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

/* The field. Its chevron sits at the end; pass a SelectValue (and a SelectValueIcon) inside. */
function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectTriggerPrimitivesSelect>) {
  return (
    <SelectTriggerPrimitivesSelect
      className={withClass(
        cn(
          field,
          "cursor-pointer text-start select-none",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "data-open:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:data-open:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25 dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
          "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] aria-invalid:focus-visible:ring-destructive/25 dark:aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "data-invalid:shadow-[0_0_0_1px_var(--destructive)] dark:data-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "active:bg-[color-mix(in_oklab,var(--select-face,var(--background)),var(--select-ink,var(--foreground))_2%)]",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default data-readonly:bg-muted/40",
          "[&>svg:last-child]:ms-auto [&>svg:last-child]:size-4 [&>svg:last-child]:shrink-0 [&>svg:last-child]:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    >
      {mapChildren(children, (content) => (
        <>
          {content}
          <ChevronIcon />
        </>
      ))}
    </SelectTriggerPrimitivesSelect>
  )
}

function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectValuePrimitivesSelect>) {
  return (
    <SelectValuePrimitivesSelect
      className={withClass("min-w-0 flex-1 truncate data-placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

/* Shows the chosen item's icon inside the field. */
function SelectValueIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectValueIcon2>) {
  return (
    <SelectValueIcon2
      className={withClass("-ms-0.5 grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4", className)}
      {...props}
    />
  )
}

function SelectClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectClear2>) {
  return (
    <SelectClear2
      className={withClass(
        cn(
          "grid size-6 shrink-0 cursor-pointer place-items-center rounded-[6px] text-muted-foreground outline-none [&_svg]:size-3.5",
          "transition-[color,background-color,scale] duration-[calc(150ms*var(--kf-speed,1))] hover:bg-foreground/[0.06] hover:text-foreground active:scale-[calc(1-0.06*var(--kf-flourish,1))]",
          "focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-40 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <XIcon />}
    </SelectClear2>
  )
}

function SelectContent({
  className,
  children,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof SelectContentPrimitivesSelect>) {
  return (
    <SelectContentPrimitivesSelect
      sideOffset={sideOffset}
      className={withClass(sheet, className)}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <SelectList />}
    </SelectContentPrimitivesSelect>
  )
}

function SelectList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectList2>) {
  return (
    <SelectList2
      className={withClass(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none",
          "aria-busy:opacity-60",
          "group-has-[[data-slot=select-empty][data-empty]]/content:hidden",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => <SelectItems items={state.items} />)}
    </SelectList2>
  )
}

/* A search field at the top of the sheet. */
function SelectInput({
  className,
  ...props
}: React.ComponentProps<typeof SelectInput2>) {
  return (
    <div data-slot="select-input-row" className="relative flex items-center border-b border-border">
      <span className="pointer-events-none absolute start-3 grid size-4 place-items-center text-muted-foreground [&_svg]:size-4">
        <SearchIcon />
      </span>
      <SelectInput2
        className={withClass("h-10 w-full min-w-0 bg-transparent ps-9 pe-3 text-[13px] text-[color:var(--select-ink,var(--foreground))] outline-none placeholder:text-muted-foreground", className)}
        {...props}
      />
    </div>
  )
}

function SelectItem<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemPrimitivesSelect<T>>) {
  return <SelectItemPrimitivesSelect<T> className={withClass(row, className)} {...props} />
}

/* The label of an item. It takes the free space, so hints and the check line up at the end.
   While searching, the matched part reads stronger. */
function SelectItemText({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemText2>) {
  return (
    <SelectItemText2
      className={withClass("min-w-0 flex-1 truncate data-matched:text-muted-foreground [&_mark]:bg-transparent [&_mark]:font-medium [&_mark]:text-foreground", className)}
      {...props}
    />
  )
}

/* The check. It stays mounted, so the primitive can draw it in when its item is chosen and
   when the sheet opens on the chosen item. */
function SelectItemIndicator({
  className,
  children,
  keepMounted = true,
  ...props
}: React.ComponentProps<typeof SelectItemIndicatorPrimitivesSelect>) {
  return (
    <SelectItemIndicatorPrimitivesSelect
      keepMounted={keepMounted}
      className={withClass("ms-auto grid size-4 shrink-0 place-items-center text-foreground [&_svg]:size-4", className)}
      {...props}
    >
      {children ?? <CheckIcon />}
    </SelectItemIndicatorPrimitivesSelect>
  )
}

function SelectItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemIcon2>) {
  return (
    <SelectItemIcon2
      className={withClass(
        cn(
          "grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4",
          "group-data-highlighted/item:text-current",
          "rtl:data-mirror:-scale-x-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroup2>) {
  return <SelectGroup2 className={withClass("flex flex-col", className)} {...props} />
}

function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupLabel2>) {
  return (
    <SelectGroupLabel2
      className={withClass(
        cn(
          "px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none",
          "[[data-has-icons]_&]:ps-8",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectSeparator2>) {
  return (
    <SelectSeparator2
      className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectEmpty({
  className,
  ...props
}: React.ComponentProps<typeof SelectEmpty2>) {
  return (
    <SelectEmpty2
      className={withClass("hidden px-3 py-6 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

function SelectStatus({
  className,
  ...props
}: React.ComponentProps<typeof SelectStatus2>) {
  return (
    <SelectStatus2
      className={withClass("px-3.5 pt-2.5 pb-0.5 text-[12px] text-muted-foreground empty:hidden", className)}
      {...props}
    />
  )
}

function SelectSelectAll({
  className,
  ...props
}: React.ComponentProps<typeof SelectSelectAllPrimitivesSelect>) {
  return (
    <SelectSelectAllPrimitivesSelect
      className={withClass(
        cn(
          row, "font-medium data-unchecked:font-normal",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectArrow({
  className,
  ...props
}: React.ComponentProps<typeof SelectArrow2>) {
  return (
    <SelectArrow2
      className={withClass("size-2.5 rotate-45 rounded-[2px] bg-[var(--select-face,var(--popover))]", className)}
      {...props}
    />
  )
}

/* Renders items passed as data with the styled parts above. */
function SelectItems({ items }: { items?: ListData<unknown> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <SelectItem key={entry} value={entry}>
          <SelectItemText>{entry}</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <SelectSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <SelectGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <SelectGroupLabel>{entry.label}</SelectGroupLabel>}
          <SelectItems items={entry.items} />
        </SelectGroup>
      )
    }
    const { value, label, disabled } = entry
    return (
      <SelectItem<unknown>
        key={typeof value === "string" ? value : index}
        value={value}
        label={label}
        disabled={disabled}
      >
        <SelectItemText>{label}</SelectItemText>
        <SelectItemIndicator />
      </SelectItem>
    )
  })
}

export type { ListData }
export { createSelectController, Select, SelectArrow, SelectClear, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectItemIcon, SelectItemIndicator, SelectItems, SelectItemText, SelectLabel, SelectList, SelectSelectAll, SelectSeparator, SelectStatus, SelectTrigger, SelectValue, SelectValueIcon }

export default Select
