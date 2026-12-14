"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animate, press as onPress } from "motion"
import { NavigationMenuContent as NavigationMenuContentPart, NavigationMenuIndicator as NavigationMenuIndicatorPart, NavigationMenuTrigger as NavigationMenuTriggerPart, NavigationMenuViewport as NavigationMenuViewportPart, createNavigationMenuController, NavigationMenu as NavigationMenu2, NavigationMenuItem as NavigationMenuItem2, NavigationMenuLink as NavigationMenuLink2, NavigationMenuLinkIcon as NavigationMenuLinkIcon2, NavigationMenuList as NavigationMenuList2, NavigationMenuProps } from "@ui-sdk/react/navigation-menu"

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

// ---- inlined from registry/components/keyframery/primitives/navigation-menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesNavigationMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The same registered properties as the tabs key (shared by href). */
const stretchProperties = ["la", "lb", "ra", "rb", "ta", "tb", "ba", "bb"]
  .map((n) => `@property --kf-${n}{syntax:"<length>";inherits:true;initial-value:0px}`)
  .join("")

function NavigationMenuTriggerPrimitivesNavigationMenu({ ref, className, ...props }: React.ComponentProps<typeof NavigationMenuTriggerPart>) {
  return (
    <NavigationMenuTriggerPart
      className={withClassPrimitivesNavigationMenu(
        cn(
          "[&>svg]:transition-[rotate] [&>svg]:duration-[calc(280ms*var(--kf-speed,1))] [&>svg]:ease-spring data-open:[&>svg]:rotate-180",
          "motion-reduce:[&>svg]:transition-none",
        ),
        className,
      )}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => press(el))}
    />
  )
}

/* Stretch: each edge is tracked by a fast and a slow (calc(80ms*var(--kf-speed,1)) later) registered property, and the
   inset is the smaller of the two, so the leading edge leads in either direction with no direction
   attribute. Hidden while there is nothing to sit under, and it appears in place. The lag and the
   extra length scale with --kf-flourish: at 0 both edges move together and it simply slides. */
function NavigationMenuIndicatorPrimitivesNavigationMenu({ className, ...props }: React.ComponentProps<typeof NavigationMenuIndicatorPart>) {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])
  return (
    <>
      <style href="kf-stretch" precedence="default">
        {stretchProperties}
      </style>
      <NavigationMenuIndicatorPart
        data-ready={ready || undefined}
        className={withClassPrimitivesNavigationMenu(
          cn(
            "pointer-events-none absolute hidden data-visible:block",
            "[--kf-la:var(--active-item-left,0px)] [--kf-lb:var(--active-item-left,0px)] [--kf-ra:var(--active-item-right,0px)] [--kf-rb:var(--active-item-right,0px)]",
            "[--kf-ta:var(--active-item-top,0px)] [--kf-tb:var(--active-item-top,0px)] [--kf-ba:var(--active-item-bottom,0px)] [--kf-bb:var(--active-item-bottom,0px)]",
            "top-[min(var(--kf-ta),var(--kf-tb))] right-[min(var(--kf-ra),var(--kf-rb))] bottom-[min(var(--kf-ba),var(--kf-bb))] left-[min(var(--kf-la),var(--kf-lb))]",
            "motion-reduce:transition-none! data-ready:[transition:--kf-la_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-ra_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-ta_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-ba_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-lb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),--kf-rb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),--kf-tb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),--kf-bb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
            "starting:opacity-0",
            "motion-reduce:[transition:none]!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

/* Unfold, then follow the open item on a spring. */
function NavigationMenuViewportPrimitivesNavigationMenu({ ref, className, ...props }: React.ComponentProps<typeof NavigationMenuViewportPart>) {
  return (
    <NavigationMenuViewportPart
      className={withClassPrimitivesNavigationMenu(
        cn(
          "origin-(--transform-origin) [transition:width_calc(440ms*var(--kf-speed,1))_var(--ease-spring),left_calc(440ms*var(--kf-speed,1))_var(--ease-spring),top_calc(440ms*var(--kf-speed,1))_var(--ease-spring)] motion-reduce:[transition:none]",
        ),
        className,
      )}
      {...props} ref={useMove(ref as React.Ref<HTMLElement>, engine, (el) => presence(el, appearing({ ms: 440, ease: "spring", from: { side: 8, scale: [0.95, -0.09], opacity: 0, blur: [0, 6] }, out: { scale: [0.96, 0], opacity: 0, blur: [0, 2], ms: 150, ease: "house" } })))}
    />
  )
}

/* Direction + Cascade. */
function NavigationMenuContentPrimitivesNavigationMenu({ className, ...props }: React.ComponentProps<typeof NavigationMenuContentPart>) {
  return (
    <NavigationMenuContentPart
      className={withClassPrimitivesNavigationMenu(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(460ms*var(--kf-speed,1))] ease-spring",
          "data-ending-style:duration-[calc(200ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "data-[motion=from-end]:data-starting-style:translate-x-[calc(1.75rem*var(--kf-flourish,1))] data-[motion=from-start]:data-starting-style:-translate-x-[calc(1.75rem*var(--kf-flourish,1))]",
          "data-[motion=to-start]:data-ending-style:-translate-x-[calc(1.5rem*var(--kf-flourish,1))] data-[motion=to-end]:data-ending-style:translate-x-[calc(1.5rem*var(--kf-flourish,1))]",
          "rtl:data-[motion=from-end]:data-starting-style:-translate-x-[calc(1.75rem*var(--kf-flourish,1))] rtl:data-[motion=from-start]:data-starting-style:translate-x-[calc(1.75rem*var(--kf-flourish,1))]",
          "rtl:data-[motion=to-start]:data-ending-style:translate-x-[calc(1.5rem*var(--kf-flourish,1))] rtl:data-[motion=to-end]:data-ending-style:-translate-x-[calc(1.5rem*var(--kf-flourish,1))]",
          "data-motion:data-starting-style:opacity-0 data-motion:data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-motion:data-ending-style:opacity-0 data-motion:data-ending-style:blur-[calc(6px*var(--kf-flourish,1))]",
          /* Cascade the links (grandchildren, as in ul > li) while the panel arrives. */
          "[&>*>*]:transition-[opacity,translate,filter] [&>*>*]:duration-[calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&>*>*]:ease-spring",
          "[&>*>*]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "data-starting-style:[&>*>*]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:[&>*>*]:opacity-0 data-starting-style:[&>*>*]:blur-[calc(4px*var(--kf-flourish,1))] data-starting-style:[&>*>*]:[transition:none]",
          "data-ending-style:[&>*>*]:[transition-delay:0ms]",
          "motion-reduce:transition-none! motion-reduce:[&>*>*]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { NavigationMenuContentPrimitivesNavigationMenu, NavigationMenuIndicatorPrimitivesNavigationMenu, NavigationMenuTriggerPrimitivesNavigationMenu, NavigationMenuViewportPrimitivesNavigationMenu }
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

/* The label look shared by triggers and top-level links. */
const topLevel =
  "relative inline-flex h-[var(--navigation-menu-height,2rem)] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[var(--navigation-menu-item-radius,9px)] px-3 text-[13px] leading-none font-medium whitespace-nowrap text-[color:var(--navigation-menu-muted,var(--muted-foreground))] outline-none select-none hover:text-[color:var(--navigation-menu-ink,var(--foreground))] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/* The root is the positioned ancestor the indicator measures from. */
function NavigationMenu<T extends string = string>({
  speed,
  className,
  ...props
}: NavigationMenuProps<T> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <NavigationMenu2<T>
        className={withClass("group/nav relative flex items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", className)}
        {...props}
      />
    </Speed>
  )
}

function NavigationMenuList({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuList2>) {
  return (
    <NavigationMenuList2
      className={withClass("relative z-[1] m-0 flex list-none items-center gap-[var(--navigation-menu-gap,0.125rem)] p-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", className)}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuItem2>) {
  return <NavigationMenuItem2 className={withClass("relative", className)} {...props} />
}

/* A flat label with a chevron that turns while its panel is open. */
function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuTriggerPrimitivesNavigationMenu>) {
  return (
    <NavigationMenuTriggerPrimitivesNavigationMenu
      className={withClass(
        cn(
          topLevel,
          "data-open:text-[color:var(--navigation-menu-ink,var(--foreground))]",
          "data-disabled:pointer-events-none data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    >
      {mapChildren(children, (content) => (
        <>
          {content}
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="-me-1 size-3.5 shrink-0 opacity-60 in-data-open:opacity-100"
          >
            <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
          </svg>
        </>
      ))}
    </NavigationMenuTriggerPrimitivesNavigationMenu>
  )
}

/* A panel. Inside the viewport it sits at the corner with its own width, so the viewport
   takes its size. The primitive slides it in from the side it was reached from. */
function NavigationMenuContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof NavigationMenuContentPrimitivesNavigationMenu>) {
  return (
    <NavigationMenuContentPrimitivesNavigationMenu
      className={withClass(
        cn(
          "p-1.5 outline-none",
          "[[data-slot=navigation-menu-viewport]>&]:absolute [[data-slot=navigation-menu-viewport]>&]:start-0 [[data-slot=navigation-menu-viewport]>&]:top-0 [[data-slot=navigation-menu-viewport]>&]:w-max",
          "[[data-slot=navigation-menu-viewport]>&]:max-h-(--panel-height) [[data-slot=navigation-menu-viewport]>&]:overflow-y-auto",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

/* The sheet that holds the open panel. The primitive unfolds it and springs it between panels. */
function NavigationMenuViewport({
  className,
  sideOffset = 8,
  style,
  ...props
}: React.ComponentProps<typeof NavigationMenuViewportPrimitivesNavigationMenu>) {
  return (
    <NavigationMenuViewportPrimitivesNavigationMenu
      sideOffset={sideOffset}
      className={withClass(
        cn(
          "m-0 overflow-hidden border-0 p-0",
          "h-(--viewport-height) w-(--viewport-width) [--panel-height:var(--available-height)]",
          "rounded-[var(--navigation-menu-radius,14px)] bg-[var(--navigation-menu-surface,var(--popover))] text-[color:var(--navigation-menu-ink,var(--popover-foreground))]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

/* A soft pill under the open trigger (or the current page's link). The primitive stretches it. */
function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuIndicatorPrimitivesNavigationMenu>) {
  return (
    <NavigationMenuIndicatorPrimitivesNavigationMenu
      className={withClass("z-0 rounded-[var(--navigation-menu-item-radius,9px)] bg-[var(--navigation-menu-highlight,var(--accent))]", className)}
      {...props}
    />
  )
}

/* A link. At the top level it reads like a trigger; inside a panel it is a roomy row with
   an optional icon tile, a title and a hint. */
function NavigationMenuLink({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuLink2>) {
  return (
    <NavigationMenuLink2
      className={withClass(
        cn(
          "group/link flex cursor-pointer items-start gap-3 rounded-[10px] px-3 py-2.5 text-[13px] leading-5 text-[color:var(--navigation-menu-ink,var(--foreground))] no-underline outline-none",
          "transition-[background-color] duration-[calc(150ms*var(--kf-speed,1))] hover:bg-[var(--navigation-menu-highlight,var(--accent))] hover:duration-0 data-current:bg-[color-mix(in_oklab,var(--navigation-menu-highlight,var(--accent))_60%,transparent)]",
          "focus-visible:bg-[var(--navigation-menu-highlight,var(--accent))] focus-visible:ring-2 focus-visible:ring-ring",
          "motion-reduce:transition-none!",
          /* Directly in the bar, it is a label like the triggers. */
          "[[data-slot=navigation-menu-list]>li>&]:items-center [[data-slot=navigation-menu-list]>li>&]:h-[var(--navigation-menu-height,2rem)] [[data-slot=navigation-menu-list]>li>&]:gap-1 [[data-slot=navigation-menu-list]>li>&]:rounded-[var(--navigation-menu-item-radius,9px)] [[data-slot=navigation-menu-list]>li>&]:px-3 [[data-slot=navigation-menu-list]>li>&]:py-0 [[data-slot=navigation-menu-list]>li>&]:leading-none [[data-slot=navigation-menu-list]>li>&]:font-medium",
          "[[data-slot=navigation-menu-list]>li>&]:text-[color:var(--navigation-menu-muted,var(--muted-foreground))] [[data-slot=navigation-menu-list]>li>&]:hover:bg-transparent [[data-slot=navigation-menu-list]>li>&]:hover:text-[color:var(--navigation-menu-ink,var(--foreground))] [[data-slot=navigation-menu-list]>li>&]:data-current:bg-transparent [[data-slot=navigation-menu-list]>li>&]:data-current:text-[color:var(--navigation-menu-ink,var(--foreground))]",
          "[[data-slot=navigation-menu-list]>li>&]:focus-visible:bg-transparent [[data-slot=navigation-menu-list]>li>&]:focus-visible:ring-offset-2 [[data-slot=navigation-menu-list]>li>&]:focus-visible:ring-offset-background",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The icon tile of a panel link. */
function NavigationMenuLinkIcon({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuLinkIcon2>) {
  return (
    <NavigationMenuLinkIcon2
      className={withClass(
        cn(
          "grid size-8 shrink-0 place-items-center rounded-[8px] bg-muted text-[color:var(--navigation-menu-muted,var(--muted-foreground))] [&>svg]:size-4",
          "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
          "transition-[background-color,color,box-shadow] duration-[calc(150ms*var(--kf-speed,1))] group-hover/link:bg-background group-hover/link:text-[color:var(--navigation-menu-ink,var(--foreground))] group-hover/link:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.06)]",
          "dark:group-hover/link:bg-popover dark:group-hover/link:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
          "rtl:data-mirror:-scale-x-100 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { createNavigationMenuController, NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuItem, NavigationMenuLink, NavigationMenuLinkIcon, NavigationMenuList, NavigationMenuTrigger, NavigationMenuViewport }

export default NavigationMenu
