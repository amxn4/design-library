"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animate, press as onPress } from "motion"
import { MenuCheckboxItem as MenuCheckboxItemPart, MenuContent as MenuContentPart, MenuItem as MenuItemPart, MenuItemIndicator as MenuItemIndicatorPart, MenuRadioItem as MenuRadioItemPart, MenuSubContent as MenuSubContentPart, MenuSubTrigger as MenuSubTriggerPart, MenuTrigger as MenuTriggerPart, Menu as Menu2, MenuContextTrigger as MenuContextTrigger2, MenuGroup as MenuGroup2, MenuGroupLabel as MenuGroupLabel2, MenuItemIcon as MenuItemIcon2, MenuRadioGroup as MenuRadioGroup2, MenuSeparator as MenuSeparator2, MenuShortcut as MenuShortcut2, MenuSub as MenuSub2, MenuData } from "@ui-sdk/react/menu"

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

// ---- inlined from registry/components/keyframery/primitives/menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Unfold + Cascade + Glide, shared by the content and its submenus. The cascade runs on the
   direct children (rows, groups, separators), never on a nested submenu. */
const sheet = cn(
  "group/kf-menu origin-(--transform-origin)",
  "[transition:opacity_calc(380ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(380ms*var(--kf-speed,1))_var(--ease-spring),translate_calc(380ms*var(--kf-speed,1))_var(--ease-spring),filter_calc(380ms*var(--kf-speed,1))_var(--ease-spring)]",
  "data-[side=bottom]:[--kf-from:0_-8px] data-[side=top]:[--kf-from:0_8px] data-[side=left]:[--kf-from:8px_0] data-[side=right]:[--kf-from:-8px_0]",
  "data-[side=inline-end]:[--kf-from:-8px_0] data-[side=inline-start]:[--kf-from:8px_0]",
  "data-starting-style:[translate:var(--kf-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
  /* As a sheet it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
  "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
  "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))]",
  "data-ending-style:[transition:opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(150ms*var(--kf-speed,1))_var(--ease-house),translate_calc(150ms*var(--kf-speed,1))_var(--ease-house),filter_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  /* Cascade (scales with --kf-flourish; at 0 the rows arrive with the sheet) */
  "[&>*:not([data-slot=menu-content])]:transition-[opacity,translate,filter] [&>*:not([data-slot=menu-content])]:duration-[calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&>*:not([data-slot=menu-content])]:ease-spring",
  "[&>*:not([data-slot=menu-content])]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
  "data-starting-style:[&>*:not([data-slot=menu-content])]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:[&>*:not([data-slot=menu-content])]:opacity-0 data-starting-style:[&>*:not([data-slot=menu-content])]:blur-[calc(4px*var(--kf-flourish,1))]",
  "data-ending-style:[&>*:not([data-slot=menu-content])]:[transition-delay:0ms]",
  "motion-reduce:[&>*:not([data-slot=menu-content])]:[translate:none]! motion-reduce:[&>*:not([data-slot=menu-content])]:[filter:none]! data-starting-style:[&>*:not([data-slot=menu-content])]:[transition:none]",
  /* Glide */
  "relative isolate [anchor-scope:--kf-hl]",
  "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
  "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
  "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  "has-[[data-highlighted],[data-slot=menu-trigger][data-open]]:before:block starting:before:opacity-0",
  "motion-reduce:[transition:none]! motion-reduce:before:[transition:none]! motion-reduce:[&>*]:[transition:none]",
)

/* A row anchors the highlight while it is highlighted. */
const row = "data-highlighted:[anchor-name:--kf-hl]"

function MenuTrigger({ ref, className, ...props }: React.ComponentProps<typeof MenuTriggerPart>) {
  return (
    <MenuTriggerPart
      className={withClassPrimitivesMenu("", className)}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => press(el))}
    />
  )
}

function MenuContent<Payload = unknown>({
  ref, className,
  ...props
}: React.ComponentProps<typeof MenuContentPart<Payload>>) {
  return <MenuContentPart<Payload> className={withClassPrimitivesMenu(cn("group/kf-menu origin-(--transform-origin)", "relative isolate [anchor-scope:--kf-hl]", "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]", "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]", "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]", "has-[[data-highlighted],[data-slot=menu-trigger][data-open]]:before:block starting:before:opacity-0", "motion-reduce:before:[transition:none]!"), className)} {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => presence(el, appearing({ ms: 380, ease: "spring", from: { side: 8, scale: [0.95, -0.09], opacity: 0, blur: [0, 6] }, out: { scale: [0.96, 0], opacity: 0, blur: [0, 2], ms: 150, ease: "house" } }, { cascade: { stepMs: 32, skip: "[data-slot=\"menu-content\"]" } })))} />
}

/* For a menu opened by a `MenuContextTrigger` (a right-click, a long press or Shift+F10). It has no
   trigger to grow out of: UI SDK anchors it to the press point and puts that point in
   `--transform-origin`. So the sheet starts smaller, does not slide toward a trigger, and grows
   straight out of the pointer (the extra growth and blur scale with --kf-flourish). Add it to the content: `<MenuContent className={contextMenuMotion}>`. */
const contextMenuMotion = cn(
  "data-starting-style:[translate:0_0] data-starting-style:scale-[calc(0.95-0.35*var(--kf-flourish,1))] data-starting-style:blur-[calc(8px*var(--kf-flourish,1))]",
  /* As a sheet it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
  "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
  "data-ending-style:scale-[calc(0.96-0.02*var(--kf-flourish,1))]",
  /* Reduced motion: appear in place, no scale or blur. */
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-starting-style:blur-none motion-reduce:data-ending-style:scale-100",
)

function MenuSubContent<Payload = unknown>({
  ref, className,
  ...props
}: React.ComponentProps<typeof MenuSubContentPart<Payload>>) {
  return <MenuSubContentPart<Payload> className={withClassPrimitivesMenu(cn("group/kf-menu origin-(--transform-origin)", "relative isolate [anchor-scope:--kf-hl]", "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]", "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]", "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]", "has-[[data-highlighted],[data-slot=menu-trigger][data-open]]:before:block starting:before:opacity-0", "motion-reduce:before:[transition:none]!"), className)} {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => presence(el, appearing({ ms: 380, ease: "spring", from: { side: 8, scale: [0.95, -0.09], opacity: 0, blur: [0, 6] }, out: { scale: [0.96, 0], opacity: 0, blur: [0, 2], ms: 150, ease: "house" } }, { cascade: { stepMs: 32, skip: "[data-slot=\"menu-content\"]" } })))} />
}

function MenuItem({ className, ...props }: React.ComponentProps<typeof MenuItemPart>) {
  return <MenuItemPart className={withClassPrimitivesMenu(row, className)} {...props} />
}

function MenuCheckboxItem({ className, ...props }: React.ComponentProps<typeof MenuCheckboxItemPart>) {
  return <MenuCheckboxItemPart className={withClassPrimitivesMenu(row, className)} {...props} />
}

function MenuRadioItem({ className, ...props }: React.ComponentProps<typeof MenuRadioItemPart>) {
  return <MenuRadioItemPart className={withClassPrimitivesMenu(row, className)} {...props} />
}

/* Keeps the highlight while its submenu is open; its chevron (the last svg) nudges toward it. */
function MenuSubTrigger({ className, ...props }: React.ComponentProps<typeof MenuSubTriggerPart>) {
  return (
    <MenuSubTriggerPart
      className={withClassPrimitivesMenu(
        cn(
          row,
          "data-open:[anchor-name:--kf-hl]",
          "[&>svg:last-child]:transition-[translate] [&>svg:last-child]:duration-[calc(380ms*var(--kf-speed,1))] [&>svg:last-child]:ease-spring data-open:[&>svg:last-child]:translate-x-[calc(0.125rem*var(--kf-flourish,1))] rtl:data-open:[&>svg:last-child]:-translate-x-[calc(0.125rem*var(--kf-flourish,1))]",
          "motion-reduce:[&>svg:last-child]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Draw: the check's stroke draws in when its item turns on, and again as the sheet unfolds.
   Works with any check path up to 24 units long (a 16 or 24 unit icon). */
function MenuItemIndicator({ className, ...props }: React.ComponentProps<typeof MenuItemIndicatorPart>) {
  return (
    <MenuItemIndicatorPart
      className={withClassPrimitivesMenu(
        cn(
          "[&_:is(path,polyline)]:[stroke-dasharray:24] [&_:is(path,polyline)]:[stroke-dashoffset:24]",
          "[&_:is(path,polyline)]:transition-[stroke-dashoffset] [&_:is(path,polyline)]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_:is(path,polyline)]:ease-house",
          "data-checked:[&_:is(path,polyline)]:[stroke-dashoffset:0] data-checked:[&_:is(path,polyline)]:delay-[calc(100ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "data-checked:[&_:is(path,polyline)]:starting:[stroke-dashoffset:24]",
          "group-data-starting-style/kf-menu:[&_:is(path,polyline)]:[stroke-dashoffset:24]!",
          "motion-reduce:[&_:is(path,polyline)]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { contextMenuMotion, MenuCheckboxItem, MenuContent, MenuItem, MenuItemIndicator, MenuRadioItem, MenuSubContent, MenuSubTrigger, MenuTrigger }
// ---- inlined from registry/components/keyframery/primitives/context-menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesContextMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Unfold from the point: no travel, a deeper scale and blur, the same spring in and quick fade out.
   The fade and a 0.95 scale are feedback; the deeper scale and the blur scale with --kf-flourish. */
const contextMenuMotionPrimitivesContextMenu = cn(
  "data-starting-style:[translate:0_0] data-starting-style:scale-[calc(0.95-0.35*var(--kf-flourish,1))] data-starting-style:blur-[calc(8px*var(--kf-flourish,1))]",
  "data-ending-style:scale-[0.94]",
  /* Reduced motion: appear in place, no scale or blur. */
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-starting-style:blur-none motion-reduce:data-ending-style:scale-100",
)

function ContextMenuContentPrimitivesContextMenu<Payload = unknown>({
  ref, className,
  ...props
}: React.ComponentProps<typeof MenuContent<Payload>>) {
  return <MenuContent<Payload> className={withClassPrimitivesContextMenu(cn(), className)} {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => presence(el, appearing({ from: { x: [0, 0], y: [0, 0], scale: [0.95, -0.35], blur: [0, 8] }, out: { scale: [0.94, 0] } })))} />
}

export { Menu2, ContextMenuContentPrimitivesContextMenu, MenuGroup2, MenuGroupLabel2, MenuItemIcon2, contextMenuMotionPrimitivesContextMenu, MenuRadioGroup2, MenuSeparator2, MenuShortcut2, MenuSub2, MenuContextTrigger2 }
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

// ---- inlined from registry/components/keyframery/menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The sheet. Its motion (unfold, cascade, the gliding highlight) comes from the primitive;
   here the highlight gets its colour and radius, and turns red under a destructive row. */
const sheetMenu = cn(
  "m-0 max-h-(--available-height) min-w-44 overflow-y-auto overscroll-contain border-0 p-1.5 outline-none",
  "rounded-[var(--menu-radius,14px)] bg-[var(--menu-surface,var(--popover))] text-[color:var(--menu-ink,var(--popover-foreground))]",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
  "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
  "before:rounded-[var(--menu-item-radius,8px)] before:bg-[var(--menu-highlight,var(--accent))]",
  "has-[[data-destructive][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--menu-danger,var(--destructive))_10%,transparent)]",
  "has-[[data-disabled][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--menu-highlight,var(--accent))_50%,transparent)]",
  /* As a sheet (presentation="sheet", or "auto" on small touch screens): UI SDK stretches it across
     the bottom of the screen, so it drops its own width, squares its bottom edge, leaves room for the
     home indicator and shows a grip. */
  "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
  "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
  "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
)

/* One row for every kind of item. No background of its own: the sheet's highlight glides under it,
   and that highlight is the focus indicator. */
const rowMenu = cn(
  "relative flex min-h-[var(--menu-row-height,2rem)] cursor-default items-center gap-2 rounded-[var(--menu-item-radius,8px)] px-2 py-1.5 text-[13px] leading-4 outline-none select-none",
  "data-highlighted:text-[color:var(--menu-ink,var(--accent-foreground))]",
  "data-disabled:text-muted-foreground/60 data-disabled:data-highlighted:text-muted-foreground/60",
  /* Rows without an icon keep the icon column when another row in the same menu has one. */
  "[[data-has-icons]>&:not([data-has-icon])]:ps-8 [[data-has-icons]>[role=group]>&:not([data-has-icon])]:ps-8",
)

const shortcut = "ms-auto ps-5 text-[12px] leading-4 tracking-[0.04em] text-muted-foreground"

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  )
}

/* The check. The primitive draws its stroke in. */
function Check() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

/* What the root shares with its parts: the menu as data, which parts were placed, and whether the
   menu only opens from a right-click area (it then unfolds from the pointer). */
type MenuPartKind = "content" | "trigger" | "context"
type MenuShared = {
  items: MenuData | undefined
  register: (kind: MenuPartKind) => () => void
  fromPointer: boolean
}
const MenuSharedContext = React.createContext<MenuShared | null>(null)

function useMenuPart(kind: MenuPartKind) {
  const shared = React.useContext(MenuSharedContext)
  const register = shared?.register
  React.useLayoutEffect(() => register?.(kind), [register, kind])
  return shared
}

/* Pass `items` to write the menu as data. Like UI SDK, the root then renders the content for you,
   unless you place a MenuContent of your own. */
/* A popover on wide screens and a sheet from the bottom edge on small touch screens (UI SDK's
   presentation="auto"). Pass presentation="popover" to keep it floating everywhere. */
function Menu({ speed, children, presentation = "auto", ...props }: React.ComponentProps<typeof Menu2> & SpeedProps) {
  const { items } = props
  const [placed, setPlaced] = React.useState({ content: 0, trigger: 0, context: 0 })
  const register = React.useCallback((kind: MenuPartKind) => {
    setPlaced((now) => ({ ...now, [kind]: now[kind] + 1 }))
    return () => setPlaced((now) => ({ ...now, [kind]: now[kind] - 1 }))
  }, [])
  const fromPointer = placed.context > 0 && placed.trigger === 0
  const shared = React.useMemo(() => ({ items, register, fromPointer }), [items, register, fromPointer])
  const hasContent =
    placed.content > 0 ||
    React.Children.toArray(children).some((child) => React.isValidElement(child) && child.type === MenuContentMenu)
  return (
    <Speed speed={speed}>
      <MenuSharedContext value={shared}>
        <Menu2 presentation={presentation} {...props}>
          {children}
          {items && !hasContent ? <MenuSheet /> : null}
        </Menu2>
      </MenuSharedContext>
    </Speed>
  )
}

/* A key by default. Pass `render` to use a button of your own instead. */
function MenuTriggerMenu({
  className,
  ...props
}: React.ComponentProps<typeof MenuTrigger>) {
  useMenuPart("trigger")
  return (
    <MenuTrigger
      className={withClassMenu(
        cn(
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          !props.render && [
            "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] bg-[var(--menu-trigger,var(--background))] px-3 text-[13px] leading-none font-medium whitespace-nowrap text-foreground select-none [&_svg]:size-4 [&_svg]:shrink-0",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
            "dark:bg-[var(--menu-trigger,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
            "hover:bg-[var(--menu-trigger,var(--muted))] data-open:bg-[var(--menu-trigger,var(--muted))] dark:hover:bg-[color-mix(in_oklab,var(--menu-trigger,var(--accent))_80%,transparent)] dark:data-open:bg-[color-mix(in_oklab,var(--menu-trigger,var(--accent))_80%,transparent)]",
            "active:shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.04)]",
            "dark:active:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.05),0_1px_2px_rgb(0_0_0/0.5)]",
            "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-disabled:active:scale-100",
          ],
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The area a right-click or a long press opens the menu from. It has no look of its own. */
function MenuContextTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenuContextTrigger2>) {
  useMenuPart("context")
  return (
    <MenuContextTrigger2
      className={withClassMenu("outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", className)}
      {...props}
    />
  )
}

/* The sheet itself. With no children it renders the root's `items`. A menu that only opens from a
   right-click area sits right at the pointer and unfolds out of it. */
function MenuSheet<Payload = unknown>({
  className,
  sideOffset,
  style,
  children,
  ...props
}: React.ComponentProps<typeof MenuContent<Payload>>) {
  const shared = React.useContext(MenuSharedContext)
  const fromPointer = shared?.fromPointer ?? false
  return (
    <MenuContent<Payload>
      sideOffset={sideOffset ?? (fromPointer ? 2 : 6)}
      className={withClassMenu(
        cn(
          sheetMenu, fromPointer && contextMenuMotion,
        ),
        className,
      )}
      {...props}
      style={useSpeedStyle(style)}
    >
      {children ?? (shared?.items ? <MenuItems items={shared.items} /> : undefined)}
    </MenuContent>
  )
}

function MenuContentMenu<Payload = unknown>(props: React.ComponentProps<typeof MenuContent<Payload>>) {
  useMenuPart("content")
  return <MenuSheet<Payload> {...props} />
}

function MenuItemMenu({
  className,
  ...props
}: React.ComponentProps<typeof MenuItem>) {
  return (
    <MenuItem
      className={withClassMenu(
        cn(
          rowMenu,
          "*:data-[slot=menu-shortcut]:ms-auto *:data-[slot=menu-shortcut]:ps-5 *:data-[slot=menu-shortcut]:text-[12px] *:data-[slot=menu-shortcut]:tracking-[0.04em] *:data-[slot=menu-shortcut]:text-muted-foreground",
          "data-destructive:text-[color:var(--menu-danger,var(--destructive))] data-destructive:data-highlighted:text-[color:var(--menu-danger,var(--destructive))]",
          "data-pending:cursor-progress data-pending:text-muted-foreground",
          "data-pending:after:ms-auto data-pending:after:size-3 data-pending:after:shrink-0 data-pending:after:animate-spin data-pending:after:rounded-full data-pending:after:border-[1.5px] data-pending:after:border-current data-pending:after:border-t-transparent motion-reduce:data-pending:after:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuShortcut({
  className,
  ...props
}: React.ComponentProps<typeof MenuShortcut2>) {
  return <MenuShortcut2 className={withClassMenu(shortcut, className)} {...props} />
}

function MenuCheckboxItemMenu({
  className,
  ...props
}: React.ComponentProps<typeof MenuCheckboxItem>) {
  return <MenuCheckboxItem className={withClassMenu(rowMenu, className)} {...props} />
}

function MenuRadioGroup<T extends string = string>({
  className,
  ...props
}: React.ComponentProps<typeof MenuRadioGroup2<T>>) {
  return <MenuRadioGroup2<T> className={className} {...props} />
}

function MenuRadioItemMenu({
  className,
  ...props
}: React.ComponentProps<typeof MenuRadioItem>) {
  return <MenuRadioItem className={withClassMenu(rowMenu, className)} {...props} />
}

/* The check of a checkbox or radio item, at the end of its row. It stays mounted so it can draw in and out. */
function MenuItemIndicatorMenu({
  className,
  children,
  keepMounted = true,
  ...props
}: React.ComponentProps<typeof MenuItemIndicator>) {
  return (
    <MenuItemIndicator
      keepMounted={keepMounted}
      className={withClassMenu("order-last ms-auto flex size-4 shrink-0 items-center justify-center ps-0 [&>svg]:size-4", className)}
      {...props}
    >
      {children ?? <Check />}
    </MenuItemIndicator>
  )
}

function MenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof MenuItemIcon2>) {
  return (
    <MenuItemIcon2
      className={withClassMenu(
        cn(
          "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4",
          "in-data-destructive:text-current in-data-highlighted:text-current",
          "rtl:data-mirror:-scale-x-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuGroup({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroup2>) {
  return <MenuGroup2 className={className} {...props} />
}

function MenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroupLabel2>) {
  return (
    <MenuGroupLabel2
      className={withClassMenu(
        cn(
          "px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none",
          /* Lines up with the item text when the rows carry icons. */
          "[[data-has-icons]>&]:ps-8 [[data-has-icons]>[role=group]>&]:ps-8",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparator2>) {
  return (
    <MenuSeparator2
      className={withClassMenu("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function MenuSub(props: React.ComponentProps<typeof MenuSub2>) {
  return <MenuSub2 {...props} />
}

/* A row that keeps its highlight while its submenu is open, with a chevron that points to it. */
function MenuSubTriggerMenu({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuSubTrigger>) {
  return (
    <MenuSubTrigger
      className={withClassMenu(
        cn(
          rowMenu,
          "data-open:text-[color:var(--menu-ink,var(--accent-foreground))]",
        ),
        className,
      )}
      {...props}
    >
      {mapChildren(children, (content) => (
        <>
          {content}
          <Chevron className="ms-auto -me-0.5 size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" />
        </>
      ))}
    </MenuSubTrigger>
  )
}

function MenuSubContentMenu<Payload = unknown>({
  className,
  sideOffset = 8,
  style,
  ...props
}: React.ComponentProps<typeof MenuSubContent<Payload>>) {
  return (
    <MenuSubContent<Payload>
      sideOffset={sideOffset}
      className={withClassMenu(sheetMenu, className)}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

/* Renders a menu written as data with the styled parts above. */
function MenuItems({ items }: { items: MenuData }) {
  return items.map((entry, index) => {
    const item = typeof entry === "string" ? { value: entry, label: entry } : entry
    if (!("type" in item) || item.type === undefined || item.type === "item") {
      return (
        <MenuItemMenu
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          shortcut={item.shortcut}
          closeOnSelect={item.closeOnSelect}
          destructive={item.destructive}
        >
          {item.label}
        </MenuItemMenu>
      )
    }
    switch (item.type) {
      case "separator":
        return <MenuSeparator key={`separator-${index}`} />
      case "group":
        return (
          <MenuGroup key={`group-${index}`}>
            {item.label && <MenuGroupLabel>{item.label}</MenuGroupLabel>}
            <MenuItems items={item.items} />
          </MenuGroup>
        )
      case "checkbox":
        return (
          <MenuCheckboxItemMenu
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            checked={item.checked}
            defaultChecked={item.defaultChecked}
            closeOnSelect={item.closeOnSelect}
          >
            {item.label}
            <MenuItemIndicatorMenu />
          </MenuCheckboxItemMenu>
        )
      case "radio-group":
        return (
          <MenuRadioGroup
            key={item.name}
            name={item.name}
            value={item.value}
            defaultValue={item.defaultValue}
          >
            {item.label && <MenuGroupLabel>{item.label}</MenuGroupLabel>}
            {item.items.map((radio) => (
              <MenuRadioItemMenu key={radio.value} value={radio.value} disabled={radio.disabled}>
                {radio.label}
                <MenuItemIndicatorMenu />
              </MenuRadioItemMenu>
            ))}
          </MenuRadioGroup>
        )
      case "submenu":
        return (
          <MenuSub key={`submenu-${index}`}>
            <MenuSubTriggerMenu disabled={item.disabled}>{item.label}</MenuSubTriggerMenu>
            <MenuSubContentMenu>
              <MenuItems items={item.items} />
            </MenuSubContentMenu>
          </MenuSub>
        )
    }
  })
}
export { Menu, MenuCheckboxItemMenu, MenuContentMenu, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItemMenu, MenuItemIcon, MenuItemIndicatorMenu, MenuItems, MenuRadioGroup, MenuRadioItemMenu, MenuSeparator, MenuShortcut, MenuSub, MenuSubContentMenu, MenuSubTriggerMenu, MenuTriggerMenu }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const contextTheme = "[--menu-surface:var(--context-menu-face,var(--popover))] [--menu-ink:var(--context-menu-ink,var(--popover-foreground))] [--menu-highlight:var(--context-menu-accent,var(--accent))] [--menu-danger:var(--context-menu-danger,var(--destructive))] [--menu-radius:var(--context-menu-radius,14px)] [--menu-item-radius:var(--context-menu-item-radius,8px)] [--menu-row-height:var(--context-menu-row-height,2rem)]"

function ContextMenuSubContent<Payload = unknown>({ className, ...props }: React.ComponentProps<typeof MenuSubContentMenu<Payload>>) {
  return <MenuSubContentMenu<Payload> className={withClass(contextTheme, className)} {...props} />
}

/* Supply our sheet for the shared menu's data shorthand as well as composed content. */
function ContextMenu({ children, ...props }: React.ComponentProps<typeof Menu>) {
  const hasContent = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && (child.type === ContextMenuContent || child.type === MenuContentMenu),
  )
  return (
    <Menu {...props}>
      {children}
      {props.items && !hasContent ? (
        <MenuContentMenu className={contextTheme} />
      ) : null}
    </Menu>
  )
}

/* Opens right at the pointer, so only a hair of offset. */
function ContextMenuContent<Payload = unknown>({
  className,
  sideOffset = 2,
  style,
  ...props
}: React.ComponentProps<typeof MenuContentMenu<Payload>>) {
  return <MenuContentMenu<Payload> sideOffset={sideOffset} className={withClass(
    cn(
      contextMenuMotionPrimitivesContextMenu, contextTheme,
    ),
    className,
  )} {...props} style={useSpeedStyle(style)} />
}

export { ContextMenu, MenuCheckboxItemMenu as ContextMenuCheckboxItem, ContextMenuContent, MenuGroup as ContextMenuGroup, MenuGroupLabel as ContextMenuGroupLabel, MenuItemMenu as ContextMenuItem, MenuItemIcon as ContextMenuItemIcon, MenuItemIndicatorMenu as ContextMenuItemIndicator, MenuItems as ContextMenuItems, MenuRadioGroup as ContextMenuRadioGroup, MenuRadioItemMenu as ContextMenuRadioItem, MenuSeparator as ContextMenuSeparator, MenuShortcut as ContextMenuShortcut, MenuSub as ContextMenuSub, ContextMenuSubContent, MenuSubTriggerMenu as ContextMenuSubTrigger, MenuContextTrigger as ContextMenuTrigger }

export default ContextMenu
