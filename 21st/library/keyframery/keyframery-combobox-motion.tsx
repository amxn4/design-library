"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animate, press as onPress } from "motion"
import { ComboboxChip as ComboboxChipPart, ComboboxChipRemove as ComboboxChipRemovePart, ComboboxClear as ComboboxClearPart, ComboboxContent as ComboboxContentPart, ComboboxCreate as ComboboxCreatePart, ComboboxItem as ComboboxItemPart, ComboboxList as ComboboxListPart, ComboboxSelectAll as ComboboxSelectAllPart, ComboboxTrigger as ComboboxTriggerPart, Combobox as Combobox2, ComboboxArrow as ComboboxArrow2, ComboboxChips as ComboboxChips2, ComboboxChipsOverflow as ComboboxChipsOverflow2, ComboboxEmpty as ComboboxEmpty2, ComboboxGroup as ComboboxGroup2, ComboboxGroupLabel as ComboboxGroupLabel2, ComboboxInput as ComboboxInput2, ComboboxItemIcon as ComboboxItemIcon2, ComboboxItemIndicator as ComboboxItemIndicator2, ComboboxItemText as ComboboxItemText2, ComboboxLabel as ComboboxLabel2, ComboboxProps, ComboboxSeparator as ComboboxSeparator2, ComboboxStatus as ComboboxStatus2, ComboboxValue as ComboboxValue2, ComboboxValueIcon as ComboboxValueIcon2, createComboboxController, ListData } from "@ui-sdk/react/combobox"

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

// ---- inlined from registry/components/keyframery/primitives/combobox.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCombobox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const pressPrimitivesCombobox =
  "transition-[scale,color,background-color,opacity] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--kf-flourish,1))] motion-reduce:transition-none!"

/* Rows that cascade while the content they sit in has its starting style, and that anchor the
   gliding highlight while highlighted. Only opacity, translate and filter carry the delay. */
const rowPrimitivesCombobox = cn(
  "transition-[opacity,translate,filter] duration-[calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
  "group-data-starting-style/kf-content:translate-y-2 group-data-starting-style/kf-content:opacity-0 group-data-starting-style/kf-content:blur-[4px]",
  "group-data-ending-style/kf-content:[transition-delay:0ms]",
  "group-data-starting-style/kf-content:transition-none",
  "data-highlighted:[anchor-name:--kf-hl]",
  "motion-reduce:transition-none!",
)

function ComboboxContentPrimitivesCombobox({ ref, className, ...props }: React.ComponentProps<typeof ComboboxContentPart>) {
  return (
    <ComboboxContentPart
      className={withClassPrimitivesCombobox(
        cn(
          "group/kf-content origin-(--transform-origin)",
        ),
        className,
      )}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => presence(el, appearing({ ms: 380, ease: "spring", from: { scale: [0.95, -0.09], opacity: 0, blur: [0, 6], side: 8 }, out: { scale: [0.96, 0], opacity: 0, blur: [0, 2], ms: 150, ease: "house" } })))}
    />
  )
}

/* The list carries the highlight: a `::before` that follows whichever row is highlighted. Its
   neutral surface follows the text colour; give `before:bg-…` in className to change it. */
function ComboboxListPrimitivesCombobox({ className, ...props }: React.ComponentProps<typeof ComboboxListPart>) {
  return (
    <ComboboxListPart
      className={withClassPrimitivesCombobox(
        cn(
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_9%,transparent)] before:opacity-0",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(260ms*var(--kf-speed,1))] before:ease-spring",
          "has-[[data-highlighted]]:before:opacity-100",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ComboboxItemPrimitivesCombobox<T = string>({ className, ...props }: React.ComponentProps<typeof ComboboxItemPart<T>>) {
  return <ComboboxItemPart<T> className={withClassPrimitivesCombobox(rowPrimitivesCombobox, className)} {...props} />
}

function ComboboxCreatePrimitivesCombobox({ className, ...props }: React.ComponentProps<typeof ComboboxCreatePart>) {
  return <ComboboxCreatePart className={withClassPrimitivesCombobox(rowPrimitivesCombobox, className)} {...props} />
}

function ComboboxSelectAllPrimitivesCombobox({ className, ...props }: React.ComponentProps<typeof ComboboxSelectAllPart>) {
  return <ComboboxSelectAllPart className={withClassPrimitivesCombobox(rowPrimitivesCombobox, className)} {...props} />
}

function ComboboxTriggerPrimitivesCombobox({ ref, className, ...props }: React.ComponentProps<typeof ComboboxTriggerPart>) {
  return (
    <ComboboxTriggerPart
      className={withClassPrimitivesCombobox(
        cn(
          "",
          "[&_svg]:transition-[rotate] [&_svg]:duration-[calc(280ms*var(--kf-speed,1))] [&_svg]:ease-spring data-open:[&_svg]:rotate-180 motion-reduce:[&_svg]:transition-none [transition:color_calc(200ms*var(--kf-speed,1))_var(--ease-pop),background-color_calc(200ms*var(--kf-speed,1))_var(--ease-pop)] motion-reduce:[transition:none]",
        ),
        className,
      )}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => press(el))}
    />
  )
}

/* Only in the page while there is text, so it pops in from its starting style. */
function ComboboxClearPrimitivesCombobox({ className, ...props }: React.ComponentProps<typeof ComboboxClearPart>) {
  return (
    <ComboboxClearPart
      className={withClassPrimitivesCombobox(
        cn(
          pressPrimitivesCombobox, "duration-[calc(360ms*var(--kf-speed,1))] starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:opacity-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A chip pops in when its value is added. */
function ComboboxChipPrimitivesCombobox<T = string>({ className, ...props }: React.ComponentProps<typeof ComboboxChipPart<T>>) {
  return (
    <ComboboxChipPart<T>
      className={withClassPrimitivesCombobox("transition-[scale,opacity] duration-[calc(380ms*var(--kf-speed,1))] ease-pop starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:opacity-0 motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function ComboboxChipRemovePrimitivesCombobox({ ref, className, ...props }: React.ComponentProps<typeof ComboboxChipRemovePart>) {
  return <ComboboxChipRemovePart className={withClassPrimitivesCombobox("[transition:color_calc(200ms*var(--kf-speed,1))_var(--ease-pop),background-color_calc(200ms*var(--kf-speed,1))_var(--ease-pop)] motion-reduce:[transition:none]", className)} {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => press(el))} />
}

export { ComboboxChipPrimitivesCombobox, ComboboxChipRemovePrimitivesCombobox, ComboboxClearPrimitivesCombobox, ComboboxContentPrimitivesCombobox, ComboboxCreatePrimitivesCombobox, ComboboxItemPrimitivesCombobox, ComboboxListPrimitivesCombobox, ComboboxSelectAllPrimitivesCombobox, ComboboxTriggerPrimitivesCombobox }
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

/* A row in the list. Shared by items, the select-all row and the create row. */
const row =
  "group/item relative flex min-h-8 cursor-default items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] leading-[1.3] outline-none select-none data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-40"

const key =
  "bg-[var(--combobox-face,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)] dark:bg-[var(--combobox-face,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]"

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4 6 4 4 4-4" />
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
      <path d="m3.5 8.5 3 3 6-7" pathLength={1} />
    </svg>
  )
}

/* A popover on wide screens and a sheet from the bottom edge on small touch screens (UI SDK's
   presentation="auto"). Pass presentation="popover" to keep it floating everywhere. */
function Combobox<T = string, Multiple extends boolean | undefined = false>(
  { speed, presentation = "auto", ...props }: ComboboxProps<T, Multiple> & SpeedProps,
) {
  return (
    <Speed speed={speed}>
      <Combobox2<T, Multiple> presentation={presentation} {...(props as ComboboxProps<T, Multiple>)} />
    </Speed>
  )
}

function ComboboxLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxLabel2>) {
  return (
    <ComboboxLabel2
      className={withClass("text-[13px] leading-none font-medium text-[color:var(--combobox-ink,var(--foreground))] data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

/* The row that holds the input (or the chips) with the clear button and the trigger laid over
   its right edge. A leading svg sits over its left edge. */
function ComboboxControl({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="combobox-control"
      className={cn(
        "group/control relative flex w-full items-center",
        "[&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:top-2.5 [&>svg]:left-3 [&>svg]:size-4 [&>svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxInput({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxInput2>) {
  return (
    <ComboboxInput2
      className={withClass(
        cn(
          "h-[var(--combobox-height,2.25rem)] w-full min-w-0 rounded-[10px] bg-[var(--combobox-face,var(--background))] px-3 text-[13px] text-[color:var(--combobox-ink,var(--foreground))] outline-none placeholder:text-muted-foreground",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
          "transition-shadow duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25 dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
          "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] aria-invalid:focus-visible:ring-destructive/25 dark:aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          /* Room for what the control lays over it. */
          "group-has-[>svg]/control:pl-9",
          "group-has-[[data-slot=combobox-trigger]]/control:pr-9 group-has-[[data-slot=combobox-clear]]/control:pr-9",
          "group-has-[[data-slot=combobox-trigger]]/control:group-has-[[data-slot=combobox-clear]]/control:pr-16",
          /* Inside chips, the chips are the field and the input is bare text. */
          "in-data-[slot=combobox-chips]:h-7 in-data-[slot=combobox-chips]:w-auto in-data-[slot=combobox-chips]:min-w-20 in-data-[slot=combobox-chips]:flex-1 in-data-[slot=combobox-chips]:rounded-none in-data-[slot=combobox-chips]:bg-transparent in-data-[slot=combobox-chips]:px-1.5 in-data-[slot=combobox-chips]:shadow-none! in-data-[slot=combobox-chips]:ring-0! in-data-[slot=combobox-chips]:pr-1.5!",
        ),
        className,
      )}
      {...props}
    />
  )
}

const controlButton =
  "absolute top-1 grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none hover:bg-foreground/[0.06] hover:text-[color:var(--combobox-ink,var(--foreground))] focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-40 [&_svg]:size-4"

function ComboboxTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxTriggerPrimitivesCombobox>) {
  return (
    <ComboboxTriggerPrimitivesCombobox
      className={withClass(
        cn(
          controlButton,
          "right-1",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <ChevronIcon />}
    </ComboboxTriggerPrimitivesCombobox>
  )
}

function ComboboxClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxClearPrimitivesCombobox>) {
  return (
    <ComboboxClearPrimitivesCombobox
      className={withClass(
        cn(
          controlButton,
          "right-1 group-has-[[data-slot=combobox-trigger]]/control:right-8 [&_svg]:size-3.5",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <XIcon />}
    </ComboboxClearPrimitivesCombobox>
  )
}

function ComboboxContent({
  className,
  children,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof ComboboxContentPrimitivesCombobox>) {
  return (
    <ComboboxContentPrimitivesCombobox
      sideOffset={sideOffset}
      className={withClass(
        cn(
          "group/content flex w-(--anchor-width) min-w-[200px] flex-col rounded-[var(--combobox-radius,14px)] bg-[var(--combobox-face,var(--popover))] text-[color:var(--combobox-ink,var(--popover-foreground))] outline-none",
          "[--list-height:var(--available-height)]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
    /* As a sheet (presentation="sheet", or "auto" on small touch screens): UI SDK stretches it across
       the bottom of the screen, so it drops its own width, squares its bottom edge, leaves room for the
       home indicator and shows a grip. */
    "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
    "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
    /* UI SDK moves the input into a header at the top of the sheet; inset it like the list rows. */
    "data-[presentation=sheet]:[&>[data-slot=combobox-header]]:px-3 data-[presentation=sheet]:[&>[data-slot=combobox-header]]:pb-1",
    "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <ComboboxList />}
    </ComboboxContentPrimitivesCombobox>
  )
}

function ComboboxArrow({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxArrow2>) {
  return (
    <ComboboxArrow2
      className={withClass("size-2.5 rotate-45 rounded-[2px] bg-[var(--combobox-face,var(--popover))]", className)}
      {...props}
    />
  )
}

function ComboboxList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxListPrimitivesCombobox>) {
  return (
    <ComboboxListPrimitivesCombobox
      className={withClass(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] scroll-py-1.5 overflow-y-auto overscroll-contain rounded-[var(--combobox-radius,14px)] p-1.5 outline-none",
          "group-has-[[data-slot=combobox-empty][data-empty]]/content:hidden",
          /* The gliding highlight, in the row's shape and colour. */
          "before:rounded-[8px] before:bg-[var(--combobox-accent,var(--accent))]",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => <ComboboxItems items={state.items} />)}
    </ComboboxListPrimitivesCombobox>
  )
}

function ComboboxItem<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemPrimitivesCombobox<T>>) {
  return <ComboboxItemPrimitivesCombobox<T> className={withClass(row, className)} {...props} />
}

/* The matched part of the label reads stronger, the rest steps back. */
function ComboboxItemText({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemText2>) {
  return (
    <ComboboxItemText2
      className={withClass("min-w-0 flex-1 truncate data-matched:text-muted-foreground [&_mark]:bg-transparent [&_mark]:font-medium [&_mark]:text-[color:var(--combobox-ink,var(--foreground))]", className)}
      {...props}
    />
  )
}

/* The check. It stays mounted, so it draws itself when its item is selected and when the
   list opens on a selected item. */
function ComboboxItemIndicator({
  className,
  children,
  keepMounted = true,
  ...props
}: React.ComponentProps<typeof ComboboxItemIndicator2>) {
  return (
    <ComboboxItemIndicator2
      keepMounted={keepMounted}
      className={withClass(
        cn(
          "ml-auto grid size-4 shrink-0 place-items-center text-[color:var(--combobox-ink,var(--foreground))] [&_svg]:size-4",
          "[&_path]:transition-[stroke-dashoffset] [&_path]:delay-[calc(100ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_path]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_path]:ease-house [&_path]:[stroke-dasharray:1_2] [&_path]:[stroke-dashoffset:1.2]",
          "data-selected:[&_path]:[stroke-dashoffset:0] group-data-starting-style/content:[&_path]:[stroke-dashoffset:1.2]!",
          "motion-reduce:[&_path]:transition-none",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <CheckIcon />}
    </ComboboxItemIndicator2>
  )
}

function ComboboxItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemIcon2>) {
  return (
    <ComboboxItemIcon2
      className={withClass("grid size-4 shrink-0 place-items-center text-muted-foreground group-data-highlighted/item:text-[color:var(--combobox-ink,var(--foreground))] data-mirror:rtl:-scale-x-100 [&_svg]:size-4", className)}
      {...props}
    />
  )
}

function ComboboxValueIcon({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxValueIcon2>) {
  return (
    <ComboboxValueIcon2
      className={withClass("pointer-events-none absolute top-2.5 left-3 grid size-4 place-items-center text-muted-foreground [&_svg]:size-4", className)}
      {...props}
    />
  )
}

function ComboboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxGroup2>) {
  return <ComboboxGroup2 className={withClass("flex flex-col", className)} {...props} />
}

function ComboboxGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxGroupLabel2>) {
  return (
    <ComboboxGroupLabel2
      className={withClass("px-2.5 pt-2 pb-1.5 text-[11px] leading-none font-medium text-muted-foreground select-none", className)}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxSeparator2>) {
  return (
    <ComboboxSeparator2
      className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxEmpty({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxEmpty2>) {
  return (
    <ComboboxEmpty2
      className={withClass("hidden px-3 py-6 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

function ComboboxStatus({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxStatus2>) {
  return (
    <ComboboxStatus2
      className={withClass("px-4 pt-3 pb-1 text-[12px] text-muted-foreground empty:hidden", className)}
      {...props}
    />
  )
}

function ComboboxCreate({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxCreatePrimitivesCombobox>) {
  return (
    <ComboboxCreatePrimitivesCombobox
      className={withClass(
        cn(
          row, "font-medium data-pending:opacity-60",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ComboboxSelectAll({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxSelectAllPrimitivesCombobox>) {
  return (
    <ComboboxSelectAllPrimitivesCombobox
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

/* Renders no element of its own: its children function receives the selected values. */
function ComboboxValue(props: React.ComponentProps<typeof ComboboxValue2>) {
  return <ComboboxValue2 {...props} />
}

/* With `multiple`, the chips and the input share one field. */
function ComboboxChips({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChips2>) {
  return (
    <ComboboxChips2
      className={withClass(
        cn(
          "flex min-h-[var(--combobox-height,2.25rem)] w-full min-w-0 flex-wrap items-center gap-1 rounded-[10px] bg-[var(--combobox-face,var(--background))] p-1 text-[13px]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
          "transition-shadow duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "has-[input:focus-visible]:shadow-[0_0_0_1px_var(--ring)] has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/25 dark:has-[input:focus-visible]:shadow-[0_0_0_1px_var(--ring)]",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          "group-has-[[data-slot=combobox-trigger]]/control:pr-9",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A chip is a small key. It scales in when its value is added. */
function ComboboxChip<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipPrimitivesCombobox<T>>) {
  return (
    <ComboboxChipPrimitivesCombobox<T>
      className={withClass(
        cn(
          "inline-flex h-7 max-w-full items-center gap-1 rounded-[7px] pr-1 pl-2 text-[12px] leading-none font-medium whitespace-nowrap outline-none",
          key,
          "focus-visible:ring-2 focus-visible:ring-ring",
          "data-disabled:opacity-60",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ComboboxChipRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxChipRemovePrimitivesCombobox>) {
  return (
    <ComboboxChipRemovePrimitivesCombobox
      className={withClass("grid size-[18px] cursor-pointer place-items-center rounded-[5px] text-muted-foreground outline-none hover:bg-foreground/[0.08] hover:text-[color:var(--combobox-ink,var(--foreground))] focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-40 [&_svg]:size-3", className)}
      {...props}
    >
      {children ?? <XIcon />}
    </ComboboxChipRemovePrimitivesCombobox>
  )
}

function ComboboxChipsOverflow({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipsOverflow2>) {
  return (
    <ComboboxChipsOverflow2
      className={withClass("px-1.5 text-[12px] leading-none whitespace-nowrap text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

/* Renders items passed as data with the styled parts above. */
function ComboboxItems({ items }: { items?: ListData<unknown> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <ComboboxItem key={entry} value={entry}>
          <ComboboxItemText>{entry}</ComboboxItemText>
          <ComboboxItemIndicator />
        </ComboboxItem>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <ComboboxSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <ComboboxGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <ComboboxGroupLabel>{entry.label}</ComboboxGroupLabel>}
          <ComboboxItems items={entry.items} />
        </ComboboxGroup>
      )
    }
    const { value, label, disabled, keywords } = entry
    return (
      <ComboboxItem<unknown>
        key={typeof value === "string" ? value : index}
        value={value}
        label={label}
        disabled={disabled}
        keywords={keywords}
      >
        <ComboboxItemText>{label}</ComboboxItemText>
        <ComboboxItemIndicator />
      </ComboboxItem>
    )
  })
}

export { Combobox, ComboboxArrow, ComboboxChip, ComboboxChipRemove, ComboboxChips, ComboboxChipsOverflow, ComboboxClear, ComboboxContent, ComboboxControl, ComboboxCreate, ComboboxEmpty, ComboboxGroup, ComboboxGroupLabel, ComboboxInput, ComboboxItem, ComboboxItemIcon, ComboboxItemIndicator, ComboboxItems, ComboboxItemText, ComboboxLabel, ComboboxList, ComboboxSelectAll, ComboboxSeparator, ComboboxStatus, ComboboxTrigger, ComboboxValue, ComboboxValueIcon, createComboboxController }

export default Combobox
