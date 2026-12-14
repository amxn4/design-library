"use client"

/**
 * Box Breath Footer: the site footer of Limber, a boutique fitness and wellness studio network.
 * Its centre is a lit glass well that breathes: a bright bead traces the rim on a 4-4-4-4 count
 * (inhale along the top, hold down the right, exhale along the bottom, hold up the left) while four
 * translucent shells inside bloom open around a swelling core of light, hold, and fold shut again.
 * The light falls on the footer around it, so the whole footer brightens and settles with the
 * count. Tap the well and the footer becomes a guided cooldown: the link columns step aside, the
 * rest dims under a tint that breathes with it, and the well grows to take the stage. Escape or
 * Stop ends it and everything returns to where it was.
 *
 * Time is absolute (a fixed origin against `performance.now()`), never summed from frames, so the
 * count never drifts and is right again when a hidden tab comes back. One requestAnimationFrame
 * loop writes transforms, opacities and two dash lengths through refs, only when they change, at
 * 30 fps at rest and every frame in a cooldown, and sleeps off screen, in a hidden tab, when
 * paused and under reduced motion. Nothing it writes causes layout. Every glow is a
 * pre-softened gradient layer whose scale and opacity change, never an animated blur. Labels swap
 * whole words (out, then in, opacity only), so no frame ever shows two words or a moving letter.
 * React state changes at most once per phase. The server renders the seeded frame, so the first
 * paint is the frame the loop continues from.
 *
 * Takeover: from `lg` up the square grows by `scale` inside its own reserved row, so nothing on
 * the page moves. Below `lg` it is scrolled to the middle of the screen and grows to the
 * viewport's width (edge to edge on a phone) over the columns, which are transparent while away.
 *
 * Every colour is a shadcn token reached through `currentColor`, `var(--color-x)` and
 * `color-mix()`: the light, the shells and the tint are `chart-2`, the bead and its line
 * `primary`, the well's shading `foreground` and `background`. Where a theme's charts are grey the
 * well still reads as lit by tone: a pale lit face, darker shells, a soft cast shadow. A theme or
 * dark-mode change repaints it live. All content is fixed below; nothing reads the date or
 * randomness. Works on React 18 and 19 (21st runs 19.1).
 *
 * `triggerId` (default "cooldown-start") is the square's id; keep it unique on the page. Links are
 * in-page anchors named after the sections of a studio site (`#timetable`, `#studio-fitzroy`):
 * point them at your own routes.
 */

import {
  forwardRef,
  startTransition,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react"
import { motion, MotionConfig, useReducedMotion } from "motion/react"
import { ArrowRight, Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------ */
/* Content: Limber's four Melbourne flagships, its classes, prices and house rules.           */
/* ------------------------------------------------------------------------------------------ */

type FooterLink = { label: string; href: string; detail?: string }
type FooterColumn = { id: string; title: string; links: FooterLink[] }

const studios = [
  { name: "Fitzroy", opens: "05:45", closes: "21:00", href: "#studio-fitzroy" },
  { name: "Southbank", opens: "06:00", closes: "21:30", href: "#studio-southbank" },
  { name: "Richmond", opens: "05:30", closes: "20:30", href: "#studio-richmond" },
  { name: "Northcote", opens: "06:30", closes: "21:00", href: "#studio-northcote" },
]

/** Prices in integer cents, AUD, through one formatter: A$34, A$28.90. */
const money = (cents: number) => {
  const rest = cents % 100
  return rest === 0 ? `A$${Math.floor(cents / 100)}` : `A$${Math.floor(cents / 100)}.${String(rest).padStart(2, "0")}`
}

/** The `.example` domain is reserved, so mail sent here reaches nobody; (03) 5550 is fiction's range. */
const contact = { email: "hello@limber.example", phone: "(03) 5550 0184", phoneHref: "tel:+61355500184" }

/** The first two columns leave to the left during a cooldown, the last two to the right. */
const columns: FooterColumn[] = [
  {
    id: "studios",
    title: "Studios",
    links: studios.map(studio => ({ label: studio.name, href: studio.href, detail: `${studio.opens} to ${studio.closes}` })),
  },
  {
    id: "classes",
    title: "Classes",
    links: [
      { label: "Reformer 45", href: "#class-reformer" },
      { label: "Spin Climb 45", href: "#class-spin-climb" },
      { label: "Strength Base", href: "#class-strength-base" },
      { label: "Mat Flow", href: "#class-mat-flow" },
      { label: "Recovery", href: "#class-recovery" },
    ],
  },
  {
    id: "membership",
    title: "Membership",
    links: [
      { label: "Drop-in", href: "#membership-drop-in", detail: `${money(3400)} a class` },
      { label: "10-class pack", href: "#membership-pack", detail: money(28900) },
      { label: "8 a month", href: "#membership-eight", detail: `${money(19900)} a month` },
      { label: "Unlimited", href: "#membership-unlimited", detail: `${money(24900)} a month` },
    ],
  },
  {
    id: "help",
    title: "Help",
    links: [
      { label: "24-hour cancellation window", href: "#help-cancellation" },
      { label: `Late cancel fee ${money(1500)}`, href: "#help-late-cancel" },
      { label: "Pause up to 8 weeks a year", href: "#help-pause" },
    ],
  },
]

const copy = {
  eyebrow: "Limber Studios · 34 studios, 6 cities",
  /** Says nothing about the square, so the footer still reads if the square is taken out. */
  lede: "Stretch, breathe, then book the next one. Cancel free up to 24 hours before any class.",
  ctaHref: "#timetable",
  copyright: "© 2026 Limber Studios",
  legal: [
    { label: "Privacy", href: "#privacy" },
    { label: "Terms", href: "#terms" },
    { label: "Accessibility", href: "#accessibility" },
  ],
  /* The square's words. {duration} and {article} are computed from the rounds and the lap. */
  trigger: "Start {article} {duration} cooldown",
  description: "Box breathing guide: in {n}, hold {n}, out {n}, hold {n}.",
  caption: "Box breathing, {n} {n} {n} {n}",
  invite: "Tap the square for {article} {duration} cooldown: {roundsLabel} of box breathing.",
  stillInstruction: "In {n}, hold {n}, out {n}, hold {n}",
  phases: ["Inhale", "Hold", "Exhale", "Hold"],
  ready: "Ready",
  round: "Round {round} of {rounds}",
  stop: "Stop",
  /** One fixed label: the button reports its state through `aria-pressed`. */
  pause: "Pause the breathing guide",
  announceStart: "Cooldown started, round 1 of {rounds}. Breathe in for {n}.",
  announcePhases: ["Round {round} of {rounds}. Breathe in for {n}.", "Hold for {n}.", "Breathe out for {n}.", "Hold for {n}."],
  announceStop: "Cooldown stopped.",
  done: "Nice work.",
  doneLine: `${studios[0].name} opens at ${studios[0].opens}.`,
}

/* ------------------------------------------------------------------------------------------ */
/* Geometry and timing                                                                         */
/* ------------------------------------------------------------------------------------------ */

/* A rounded square in a 100 x 100 box. The lap starts at the middle of the top left corner's arc
   and runs clockwise; each side runs corner midpoint to corner midpoint, so the dot sits exactly
   on a corner at every phase change. */
const LOW = 5
const HIGH = 95
const RADIUS = 16
const STRAIGHT = HIGH - LOW - 2 * RADIUS
const EIGHTH = (Math.PI * RADIUS) / 4
const SIDE = STRAIGHT + 2 * EIGHTH
const CORNER = Number((LOW + RADIUS - RADIUS * Math.SQRT1_2).toFixed(3))
const SQUARE_PATH = [
  `M ${CORNER} ${CORNER}`,
  `A ${RADIUS} ${RADIUS} 0 0 1 ${LOW + RADIUS} ${LOW}`,
  `H ${HIGH - RADIUS}`,
  `A ${RADIUS} ${RADIUS} 0 0 1 ${HIGH} ${LOW + RADIUS}`,
  `V ${HIGH - RADIUS}`,
  `A ${RADIUS} ${RADIUS} 0 0 1 ${HIGH - RADIUS} ${HIGH}`,
  `H ${LOW + RADIUS}`,
  `A ${RADIUS} ${RADIUS} 0 0 1 ${LOW} ${HIGH - RADIUS}`,
  `V ${LOW + RADIUS}`,
  `A ${RADIUS} ${RADIUS} 0 0 1 ${CORNER} ${CORNER}`,
  "Z",
].join(" ")

/** The cooldown's first beat: the square grows while the dot glides back to the start corner. */
const LEAD_MS = 800
/** A finished lap fades over the first 6% of the next one instead of vanishing. */
const AFTERGLOW = 0.06
const DONE_MS = 4000
const MAX_GROW = 1.6
/** The resting breath draws at 30 fps (a little under 33.3 ms, so a 60 Hz frame is never missed). */
const AMBIENT_MS = 30
const GROW = { type: "spring", stiffness: 220, damping: 30 } as const
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]

const mod1 = (value: number) => ((value % 1) + 1) % 1
const easeInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(Math.max(t, 0), 1))
/** Laps round to a multiple of 4 seconds so every side is whole seconds. */
const lapOf = (seconds: number) => Math.max(8, Math.round(seconds / 4) * 4)
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))

/**
 * "one-minute", "96-second", with its article ("an eight-minute"). Within 6 s of whole minutes it
 * says minutes: four 16 s laps are 64 s, which people call one minute.
 */
function durationOf(seconds: number) {
  const minutes = Math.round(seconds / 60)
  const duration =
    minutes >= 1 && Math.abs(seconds - minutes * 60) <= 6
      ? `${minutes <= 10 ? NUMBER_WORDS[minutes] : minutes}-minute`
      : `${seconds}-second`
  return { duration, article: /^(8|11|18|eight|eleven)/.test(duration) ? "an" : "a" }
}

function pointAt(u: number): [number, number] {
  const scaled = mod1(u) * 4
  const side = Math.floor(scaled) % 4
  const along = (scaled - Math.floor(scaled)) * SIDE
  let x: number
  let y: number
  if (along < EIGHTH) {
    const angle = 1.25 * Math.PI + (along / EIGHTH) * 0.25 * Math.PI
    x = LOW + RADIUS + RADIUS * Math.cos(angle)
    y = LOW + RADIUS + RADIUS * Math.sin(angle)
  } else if (along < EIGHTH + STRAIGHT) {
    x = LOW + RADIUS + (along - EIGHTH)
    y = LOW
  } else {
    const angle = 1.5 * Math.PI + ((along - EIGHTH - STRAIGHT) / EIGHTH) * 0.25 * Math.PI
    x = HIGH - RADIUS + RADIUS * Math.cos(angle)
    y = LOW + RADIUS + RADIUS * Math.sin(angle)
  }
  // The top side's shape, turned a quarter clockwise about the centre once per side.
  for (let turn = 0; turn < side; turn++) {
    const turned = 100 - y
    y = x
    x = turned
  }
  return [x, y]
}

/** The breath, 0 (empty) to 1 (full): fills on the inhale, holds, empties on the exhale, holds. */
function breathAt(u: number) {
  const scaled = mod1(u) * 4
  const side = Math.floor(scaled) % 4
  const eased = easeInOut(scaled - Math.floor(scaled))
  if (side === 0) return eased
  if (side === 1) return 1
  if (side === 2) return 1 - eased
  return 0
}

function phaseAt(u: number, sideSeconds: number) {
  const scaled = mod1(u) * 4
  const side = Math.floor(scaled) % 4
  return { side, count: sideSeconds - Math.floor((scaled - Math.floor(scaled)) * sideSeconds) }
}

const glowAt = (u: number) => (u < AFTERGLOW ? 1 - u / AFTERGLOW : 0)

/* The form, as a function of the breath b (0 to 1). Everything that moves every frame is a
   transform or an opacity on a layer of its own. */

/** Four shells fan from one square (b 0) to an even eight-point rosette (b 1), 22.5 degrees apart. */
const SHELLS = [-1.5, -0.5, 0.5, 1.5]
const SHELL_SPREAD = 22.5
const shellTransform = (index: number, b: number, depth: number) =>
  `rotate(${(SHELLS[index] * SHELL_SPREAD * b).toFixed(2)}deg) scale(${(1 - depth + depth * b).toFixed(4)})`
/** The core of light swells on the inhale and settles on the exhale. */
const coreTransform = (b: number) => `scale(${(0.62 + 0.42 * b).toFixed(4)})`
const coreOpacity = (b: number) => (0.35 + 0.65 * b).toFixed(3)
/** The light the well casts on the footer: brighter while a cooldown runs. */
const fieldTransform = (b: number) => `scale(${(0.86 + 0.14 * b).toFixed(4)})`
const fieldOpacity = (b: number, cooling: boolean) => ((cooling ? 0.6 : 0.45) + (cooling ? 0.4 : 0.55) * b).toFixed(3)
/** The bead rides the rim: its carrier is the size of the square, so a % translate is viewBox units. */
const beadTransform = ([x, y]: [number, number]) => `translate(${x.toFixed(3)}%, ${y.toFixed(3)}%)`

/* Static paint for the layers above. Tokens only, mixed in OKLab. Written out in full: 21st's
   Tailwind build drops class or variable names assembled at run time. */
const mix = (token: string, amount: number, other = "transparent") => `color-mix(in oklab, ${token} ${amount}%, ${other})`
const LOOK = {
  /** The well: a pale lit face, darker toward the bottom, with a soft cast shadow under it. */
  well: {
    background: `radial-gradient(120% 95% at 30% 12%, ${mix("var(--color-background)", 94, "var(--color-chart-2)")}, ${mix("var(--color-background)", 85, "var(--color-chart-2)")} 55%, ${mix("var(--color-background)", 72, "var(--color-chart-2)")})`,
    boxShadow: [
      `inset 0 1px 0 0 ${mix("var(--color-background)", 70)}`,
      `inset 0 0 0 1px ${mix("var(--color-foreground)", 7)}`,
      `inset 0 -2.5cqw 6cqw -3cqw ${mix("var(--color-chart-2)", 30)}`,
      `0 3cqw 7cqw -3.5cqw ${mix("var(--color-foreground)", 28)}`,
      `0 1cqw 2cqw -1cqw ${mix("var(--color-foreground)", 12)}`,
    ].join(", "),
  } satisfies CSSProperties,
  /** A translucent shell, lit from the top left. */
  shell: {
    background: `linear-gradient(150deg, ${mix("var(--color-chart-2)", 26)}, ${mix("var(--color-chart-2)", 6)} 50%, ${mix("var(--color-chart-2)", 22)})`,
    boxShadow: [
      `inset 0 0 0 1px ${mix("var(--color-chart-2)", 60)}`,
      `inset 0.5cqw 0.6cqw 0 -0.2cqw ${mix("var(--color-background)", 65)}`,
      `0 0.8cqw 1.8cqw -1cqw ${mix("var(--color-chart-2)", 45, "var(--color-foreground)")}`,
    ].join(", "),
  } satisfies CSSProperties,
  /** The core: pre-softened light, bright at the middle, gone by the edge. */
  core: {
    background: `radial-gradient(closest-side, ${mix("var(--color-chart-2)", 60, "var(--color-background)")}, ${mix("var(--color-chart-2)", 50)} 30%, ${mix("var(--color-chart-2)", 16)} 65%, transparent)`,
  } satisfies CSSProperties,
  /** The cast light on the footer: a wide, very soft ellipse. */
  field: {
    background: `radial-gradient(closest-side, ${mix("var(--color-chart-2)", 42)}, ${mix("var(--color-chart-2)", 20)} 38%, ${mix("var(--color-chart-2)", 7)} 68%, transparent)`,
  } satisfies CSSProperties,
  /** The bead's halo: a soft disc of light around the dot. */
  halo: {
    background: `radial-gradient(closest-side, ${mix("var(--color-chart-2)", 60)}, ${mix("var(--color-chart-2)", 22)} 45%, transparent)`,
  } satisfies CSSProperties,
}

/** `inert` set on the DOM node: React 19 takes it as a prop, React 18 would drop it with a warning. */
function useInert(ref: RefObject<HTMLElement | null>, on: boolean) {
  useLayoutEffect(() => {
    if (ref.current) ref.current.inert = on
  }, [ref, on])
}

/* ------------------------------------------------------------------------------------------ */
/* Swap: a label changes as a whole word. The old one fades out in place, then the new one     */
/* fades in in place: no letter moves, and no instant shows two words. Opacity only, through   */
/* the Web Animations API, driven by the loop, no re-render.                                   */
/* ------------------------------------------------------------------------------------------ */

type SwapHandle = { set: (text: string) => void; show: (text: string) => void }

/** Out, then in (ms). Under reduced motion the same swap, a little slower. */
const SWAP = { out: 90, in: 150 }
const SWAP_REDUCED = { out: 100, in: 200 }

/** `forwardRef` rather than a `ref` prop, so the file runs on React 18 as well as 19. */
const Swap = forwardRef<SwapHandle, { initial: string; reduced: boolean; className?: string }>(function Swap(
  { initial, reduced, className },
  ref
) {
  const first = useRef<HTMLSpanElement>(null)
  const second = useRef<HTMLSpanElement>(null)
  // The server-rendered text, read once: afterwards the loop owns both slots.
  const [firstText] = useState(initial)
  const state = useRef({ front: 0, text: initial, reduced })

  useLayoutEffect(() => {
    state.current.reduced = reduced
  })

  useImperativeHandle(ref, () => {
    /** Ends any running fade and leaves the slot at its final opacity. */
    const settle = (slot: HTMLElement, opacity: string) => {
      for (const running of slot.getAnimations()) running.cancel()
      slot.style.opacity = opacity
    }
    return {
      set(text) {
        const a = first.current
        const b = second.current
        if (!a || !b) return
        state.current = { ...state.current, front: 0, text }
        a.textContent = text
        b.textContent = ""
        settle(a, "1")
        settle(b, "0")
      },
      show(text) {
        const current = state.current
        if (text === current.text) return
        const slots = [first.current, second.current]
        const outgoing = slots[current.front]
        const incoming = slots[1 - current.front]
        if (!outgoing || !incoming) return
        current.text = text
        current.front = 1 - current.front
        settle(outgoing, "0")
        settle(incoming, "1")
        incoming.textContent = text
        const timing = current.reduced ? SWAP_REDUCED : SWAP
        const total = timing.out + timing.in
        outgoing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: timing.out, easing: "linear" })
        // Held at 0 until the old word is gone, then in on an ease-out.
        incoming.animate([{ opacity: 0 }, { opacity: 0, offset: timing.out / total, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }, { opacity: 1 }], {
          duration: total,
          easing: "linear",
        })
      },
    }
  }, [])

  return (
    <span className={cn("relative inline-grid", className)}>
      <span ref={first} className="[grid-area:1/1]">
        {firstText}
      </span>
      <span ref={second} className="[grid-area:1/1] opacity-0" />
    </span>
  )
})

/* ------------------------------------------------------------------------------------------ */
/* The breathing square                                                                        */
/* ------------------------------------------------------------------------------------------ */

type Mode = "idle" | "cooldown" | "done"

/** `breath` is 0 (empty) to 1 (full); the shells' size, the light and the tint all follow it. */
type Sample = { u: number; breath: number; word: string; count: string; round: number; key: number; glow: number; finished: boolean }

function BreathSquare({
  lapSeconds,
  startAt,
  cooldownRounds,
  fillDepth,
  showCount,
  triggerId,
  onModeChange,
  washRef,
}: {
  lapSeconds: number
  startAt: number
  cooldownRounds: number
  fillDepth: number
  showCount: boolean
  triggerId: string
  onModeChange: (mode: Mode) => void
  /** A layer behind the whole footer; during a cooldown its opacity follows the breath. */
  washRef: RefObject<HTMLDivElement | null>
}) {
  const lap = lapOf(lapSeconds)
  const sideSeconds = lap / 4
  const rounds = Math.max(1, Math.round(cooldownRounds))
  const depth = Math.min(Math.max(fillDepth, 0), 0.6)
  const start0 = mod1(startAt)
  const reduced = useReducedMotion() ?? false
  const descriptionId = useId()

  const [mode, setMode] = useState<Mode>("idle")
  const [paused, setPaused] = useState(false)
  const [round, setRound] = useState(1)
  const [announcement, setAnnouncement] = useState("")
  const [grow, setGrow] = useState(1)

  const cellRef = useRef<HTMLDivElement>(null)
  const squareRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const stopRef = useRef<HTMLButtonElement>(null)
  const progressRef = useRef<SVGGElement>(null)
  const glowRef = useRef<SVGPathElement>(null)
  const beadRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const shellRefs = useRef<(HTMLDivElement | null)[]>([])
  const wordSwap = useRef<SwapHandle>(null)
  const countSwap = useRef<SwapHandle>(null)

  // The seeded frame from constants, so the server paints exactly what the loop draws next.
  const seedPoint = pointAt(start0)
  const seedPhase = phaseAt(start0, sideSeconds)
  const seedBreath = breathAt(start0)

  // Read by the loop; written after commit so a discarded render never leaks into it.
  const live = useRef({ lapMs: lap * 1000, sideSeconds, rounds, depth, reduced, onModeChange })
  useLayoutEffect(() => {
    live.current = { lapMs: lap * 1000, sideSeconds, rounds, depth, reduced, onModeChange }
  })

  /** Sets the mode and tells the footer in the same event, so both commit together. */
  const changeMode = useCallback((next: Mode) => {
    setMode(next)
    live.current.onModeChange(next)
  }, [])

  const sim = useRef({
    mode: "idle" as Mode,
    origin: 0,
    lapMs: lap * 1000,
    pausedAt: null as number | null,
    coolStart: 0,
    coolFrom: 0,
    phaseKey: 0,
    roundShown: 1,
    frame: 0,
    onScreen: true,
    drawnAt: -Infinity,
    written: new WeakMap<Element, Record<string, string>>(),
  })

  /** Writes an attribute, or with `style:` one style property, only when its value changed. */
  const write = useCallback((element: Element | null | undefined, name: string, value: string) => {
    if (!element) return
    const cache = sim.current.written
    let written = cache.get(element)
    if (!written) {
      written = {}
      cache.set(element, written)
    }
    if (written[name] === value) return
    written[name] = value
    if (name.startsWith("style:")) {
      ;(element as HTMLElement).style.setProperty(name.slice(6), value)
    } else {
      element.setAttribute(name, value)
    }
  }, [])

  const idleU = useCallback((now: number) => {
    const state = sim.current
    return state.pausedAt ?? mod1((now - state.origin) / state.lapMs)
  }, [])

  /** A lap length change keeps the dot where it is instead of jumping. */
  const syncLap = useCallback(
    (now: number) => {
      const state = sim.current
      const next = live.current.lapMs
      if (next === state.lapMs) return
      if (state.mode === "cooldown") {
        const lead = live.current.reduced ? 0 : LEAD_MS
        const ridden = Math.max(0, now - state.coolStart - lead) / state.lapMs
        state.lapMs = next
        state.coolStart = now - lead - ridden * next
        return
      }
      const u = idleU(now)
      state.lapMs = next
      if (state.pausedAt === null) state.origin = now - u * next
    },
    [idleU]
  )

  const sample = useCallback(
    (now: number): Sample => {
      const state = sim.current
      const { sideSeconds: side, rounds: total, reduced: still } = live.current
      const label = (u: number) => {
        const phase = phaseAt(u, side)
        return { word: copy.phases[phase.side], count: String(phase.count), side: phase.side }
      }
      if (state.mode === "cooldown") {
        const lead = still ? 0 : LEAD_MS
        const elapsed = now - state.coolStart
        if (elapsed < lead) {
          // The lead-in: the bead glides back to the start corner while the form folds shut.
          const eased = easeInOut(elapsed / lead)
          const delta = state.coolFrom < 0.5 ? -state.coolFrom : 1 - state.coolFrom
          return {
            u: mod1(state.coolFrom + delta * eased),
            breath: breathAt(state.coolFrom) * (1 - eased),
            word: copy.ready,
            count: String(side),
            round: 0,
            key: 0,
            glow: 0,
            finished: false,
          }
        }
        const ridden = elapsed - lead
        const lapIndex = Math.floor(ridden / state.lapMs)
        const u = (ridden - lapIndex * state.lapMs) / state.lapMs
        const { word, count, side: phase } = label(u)
        return {
          u,
          breath: breathAt(u),
          word,
          count,
          round: lapIndex,
          key: lapIndex * 4 + phase,
          glow: lapIndex > 0 ? glowAt(u) : 0,
          finished: lapIndex >= total,
        }
      }
      const u = idleU(now)
      const { word, count } = label(u)
      return { u, breath: breathAt(u), word, count, round: 0, key: 0, glow: glowAt(u), finished: false }
    },
    [idleU]
  )

  const draw = useCallback(
    (now: number) => {
      const state = sim.current
      const opts = live.current
      let frame = sample(now)
      if (frame.finished) {
        // The last lap ended: carry on breathing from the start corner, seamlessly.
        const lead = opts.reduced ? 0 : LEAD_MS
        state.mode = "done"
        state.origin = state.coolStart + lead + opts.rounds * state.lapMs
        changeMode("done")
        setAnnouncement(`${copy.done} ${copy.doneLine}`)
        frame = sample(now)
      }

      // Reduced motion is a designed still: the form in full bloom, the bead parked on the start
      // corner, the line drawn all the way round.
      const cooling = state.mode === "cooldown"
      const b = opts.reduced ? 1 : frame.breath
      write(beadRef.current, "style:transform", beadTransform(pointAt(opts.reduced ? 0 : frame.u)))
      const lines = progressRef.current?.children
      const dash = opts.reduced ? "1 0" : `${frame.u.toFixed(4)} 1`
      if (lines) for (let index = 0; index < lines.length; index++) write(lines[index], "style:stroke-dasharray", dash)
      write(glowRef.current, "opacity", opts.reduced ? "0" : frame.glow.toFixed(3))
      shellRefs.current.forEach((shell, index) => write(shell, "style:transform", shellTransform(index, b, opts.depth)))
      write(coreRef.current, "style:transform", coreTransform(b))
      write(coreRef.current, "style:opacity", coreOpacity(b))
      write(fieldRef.current, "style:transform", fieldTransform(b))
      write(fieldRef.current, "style:opacity", fieldOpacity(b, cooling))

      // The tint breathes with the form (55% empty, 100% full) only while it is seen; at rest its
      // wrapper is transparent, so it is parked at 1 and never touched.
      write(washRef.current, "style:opacity", (cooling ? 0.55 + 0.45 * b : 1).toFixed(3))

      if (!opts.reduced || cooling) {
        wordSwap.current?.show(frame.word)
        countSwap.current?.show(frame.count)
      }

      if (state.mode === "cooldown" && frame.key !== state.phaseKey) {
        // Once per phase, never per count.
        state.phaseKey = frame.key
        setAnnouncement(fill(copy.announcePhases[frame.key % 4], { round: frame.round + 1, rounds: opts.rounds, n: opts.sideSeconds }))
        if (frame.round + 1 !== state.roundShown) {
          state.roundShown = frame.round + 1
          setRound(frame.round + 1)
        }
      }
    },
    [changeMode, sample, washRef, write]
  )

  const tick = useCallback(
    (now: number) => {
      const state = sim.current
      // At rest the breath is ambient and draws at 30 fps; a cooldown is the visitor's and
      // draws every frame. Time stays absolute, so a skipped frame never shifts the count.
      if (state.mode === "cooldown" || now - state.drawnAt >= AMBIENT_MS) {
        state.drawnAt = now
        syncLap(now)
        draw(now)
      }
      const running = state.mode === "cooldown" || (!live.current.reduced && state.pausedAt === null)
      if (running && state.onScreen && !document.hidden) {
        state.frame = requestAnimationFrame(tick)
      } else {
        state.frame = 0
      }
    },
    [draw, syncLap]
  )

  const wake = useCallback(() => {
    const state = sim.current
    if (!state.frame && state.onScreen && !document.hidden) {
      state.frame = requestAnimationFrame(tick)
    }
  }, [tick])

  // Mount: anchor the lap so the server-rendered seed is exactly the frame the loop continues from.
  useLayoutEffect(() => {
    const now = performance.now()
    const state = sim.current
    state.lapMs = live.current.lapMs
    state.origin = now - start0 * state.lapMs
    draw(now)
    // Seeded once; a later `startAt` is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The loop: off screen or in a hidden tab it stops; coming back wakes it on the right phase.
  useEffect(() => {
    const state = sim.current
    const cell = cellRef.current
    if (!cell) return
    const visibility = new IntersectionObserver(entries => {
      state.onScreen = entries.some(entry => entry.isIntersecting)
      wake()
    })
    visibility.observe(cell)
    const onVisibility = () => wake()
    document.addEventListener("visibilitychange", onVisibility)
    wake()
    return () => {
      visibility.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      cancelAnimationFrame(state.frame)
      state.frame = 0
    }
  }, [wake])

  const seededAt = useRef(start0)
  useLayoutEffect(() => {
    if (seededAt.current === start0) return
    seededAt.current = start0
    const state = sim.current
    state.origin = performance.now() - start0 * state.lapMs
    if (state.pausedAt !== null) state.pausedAt = start0
  }, [start0])

  // Any option change: React may have rewritten the seed attributes, so forget what the cache
  // believes is on screen, redraw once and wake the loop. Every setting is live, no remount.
  useLayoutEffect(() => {
    const now = performance.now()
    sim.current.written = new WeakMap()
    syncLap(now)
    const frame = sample(now)
    wordSwap.current?.set(frame.word)
    countSwap.current?.set(frame.count)
    draw(now)
    wake()
  }, [lap, depth, rounds, reduced, paused, start0, draw, sample, syncLap, wake])

  const start = useCallback(() => {
    const state = sim.current
    if (state.mode === "cooldown") return
    const now = performance.now()
    state.coolFrom = live.current.reduced ? 0 : idleU(now)
    // A cooldown is the visitor asking for motion, so it also ends a pause.
    state.pausedAt = null
    state.coolStart = now
    state.mode = "cooldown"
    state.phaseKey = 0
    state.roundShown = 1
    const cell = cellRef.current
    const square = squareRef.current
    let grown: number | null = null
    if (cell && square && square.offsetHeight > 0 && !live.current.reduced) {
      const size = square.offsetHeight
      let room: number
      if (window.matchMedia("(min-width: 1024px)").matches) {
        // Fill the reserved cell's height, never wider than the whole row.
        const row = cell.closest('[data-slot="breath-row"]') ?? cell
        room = Math.min(cell.clientHeight, row.clientWidth)
      } else {
        // No reserved row below lg: centre the square on screen and grow it to the viewport's
        // width, edge to edge on a phone, over the columns that are leaving.
        room = Math.min(document.documentElement.clientWidth, window.innerHeight - 160, size * MAX_GROW)
        square.scrollIntoView({ block: "center", behavior: "smooth" })
      }
      grown = Math.max(1, Math.min(room / size, MAX_GROW))
    }
    // The loop shows the start at once (Ready, the bead gliding home, the shells folding), so the
    // footer's own commit (columns, dim, grow) is a transition: React renders it in slices
    // instead of one long task on the click.
    startTransition(() => {
      if (grown !== null) setGrow(grown)
      setPaused(false)
      setRound(1)
      changeMode("cooldown")
      setAnnouncement(fill(copy.announceStart, { rounds: live.current.rounds, n: live.current.sideSeconds }))
    })
    wake()
  }, [changeMode, idleU, wake])

  const stop = useCallback(() => {
    const state = sim.current
    if (state.mode !== "cooldown") return
    const now = performance.now()
    const frame = sample(now)
    // Breathing carries on from wherever the dot is now.
    state.mode = "idle"
    state.origin = now - frame.u * state.lapMs
    changeMode("idle")
    setAnnouncement(copy.announceStop)
    wake()
  }, [changeMode, sample, wake])

  const togglePause = useCallback(() => {
    const state = sim.current
    const now = performance.now()
    if (state.pausedAt === null) {
      state.pausedAt = idleU(now)
      setPaused(true)
    } else {
      state.origin = now - state.pausedAt * state.lapMs
      state.pausedAt = null
      setPaused(false)
    }
  }, [idleU])

  // Escape ends a cooldown from anywhere on the page, unless it belongs to someone else's popup.
  useEffect(() => {
    if (mode !== "cooldown") return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      if (document.querySelector('[aria-modal="true"]')) return
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('[role="dialog"], [role="menu"], [role="listbox"], [role="combobox"]')) return
      stop()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mode, stop])

  useEffect(() => {
    if (mode !== "done") return
    const timer = window.setTimeout(() => changeMode("idle"), DONE_MS)
    return () => window.clearTimeout(timer)
  }, [mode, changeMode])

  /*
   * Focus never falls to the page. Starting moves it from the square (or from nowhere, as Safari
   * leaves it after a click) to Stop, which only exists during the cooldown. When Stop goes away
   * (Escape, the click, the last round) focus returns to the square. If the visitor had moved
   * focus elsewhere, it stays there.
   */
  const previousMode = useRef<Mode>("idle")
  useEffect(() => {
    const previous = previousMode.current
    previousMode.current = mode
    const active = document.activeElement
    const lost = !active || active === document.body
    if (mode === "cooldown" && previous !== "cooldown") {
      if (lost || active === triggerRef.current) stopRef.current?.focus({ preventScroll: true })
    } else if (previous === "cooldown" && mode !== "cooldown") {
      if (lost) triggerRef.current?.focus({ preventScroll: true })
    }
  }, [mode])

  const cooling = mode === "cooldown"
  useInert(captionRef, cooling)
  const values = { n: sideSeconds, round, rounds, roundsLabel: `${rounds} ${rounds === 1 ? "round" : "rounds"}`, ...durationOf(rounds * lap) }
  const stillAtRest = reduced && !cooling

  /* The art never changes after the seed: memoised, so a mode change (the click) does not
     reconcile it. The loop owns its moving values from the first frame on. */
  const art = useMemo(
    () => (
      <>
        {/* The well: a static lit face whose rim is the track. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] rounded-[17.8%]" style={LOOK.well} />

        {/* The core of light, then four glass shells that bloom open around it on the inhale. Each
            moving layer is a bare wrapper that only takes the transform; its paint lives on a child
            that never changes, so a frame restyles nothing heavy. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] grid place-items-center overflow-hidden rounded-[17.8%]">
          <div
            ref={coreRef}
            className="size-full will-change-[transform,opacity] [grid-area:1/1]"
            style={{ transform: coreTransform(seedBreath), opacity: coreOpacity(seedBreath) }}
          >
            <div className="size-full rounded-full" style={LOOK.core} />
          </div>
          {SHELLS.map((_, index) => (
            <div
              key={index}
              ref={element => {
                shellRefs.current[index] = element
              }}
              className="size-[50%] will-change-transform [grid-area:1/1]"
              style={{ transform: shellTransform(index, seedBreath, depth) }}
            >
              <div className="size-full rounded-[18%]" style={LOOK.shell} />
            </div>
          ))}
        </div>

        <svg viewBox="0 0 100 100" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <path d={SQUARE_PATH} fill="none" stroke="currentColor" strokeWidth={0.6} className="text-foreground/15" />
          <path ref={glowRef} d={SQUARE_PATH} pathLength={1} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={glowAt(start0)} className="text-primary" />
          {/* The lap so far: a crisp line over a soft band of light. Each path takes the dash in its
              own style, so a frame restyles two leaves, not an inherited group. */}
          <g ref={progressRef} fill="none" strokeLinecap="round">
            <path d={SQUARE_PATH} pathLength={1} stroke="currentColor" strokeWidth={3.6} strokeOpacity={0.28} className="text-chart-2" style={{ strokeDasharray: `${start0.toFixed(4)} 1` }} />
            <path d={SQUARE_PATH} pathLength={1} stroke="currentColor" strokeWidth={1.2} className="text-primary" style={{ strokeDasharray: `${start0.toFixed(4)} 1` }} />
          </g>
        </svg>

        {/* The bead: its carrier is the square's size, so its % translate is in viewBox units and
            the move is a compositor-only transform. */}
        <div
          ref={beadRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{ transform: beadTransform(seedPoint) }}
        >
          <div className="absolute left-0 top-0 size-[16%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={LOOK.halo} />
          <div className="absolute left-0 top-0 size-[5.2%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.9cqw] border-background bg-primary" />
        </div>
      </>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [start0, depth]
  )

  return (
    <div ref={cellRef} className="relative flex w-full flex-col items-center gap-3 lg:h-[38rem] lg:w-[30rem]">
      {/* The light the well casts on the footer, behind every column. It mirrors the well's box
          and grows with it, so the light stays centred on the form through the cooldown. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto aspect-square w-full max-w-[22rem] lg:max-w-[30rem]"
        style={{ transformOrigin: "50% 0%" }}
        initial={false}
        animate={{ scale: cooling && !reduced ? grow : 1 }}
        transition={GROW}
      >
        <div
          ref={fieldRef}
          className="absolute -inset-x-[85%] -inset-y-[45%] will-change-[transform,opacity]"
          style={{ transform: fieldTransform(seedBreath), opacity: fieldOpacity(seedBreath, false) }}
        >
          <div className="size-full" style={LOOK.field} />
        </div>
      </motion.div>

      <motion.div
        ref={squareRef}
        className="@container relative z-10 aspect-square w-full max-w-[22rem] lg:max-w-[30rem]"
        style={{ transformOrigin: "50% 0%" }}
        initial={false}
        animate={{ scale: cooling && !reduced ? grow : 1 }}
        transition={GROW}
      >
        <span id={descriptionId} className="sr-only">
          {fill(copy.description, values)}
        </span>

        {art}

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">
          <div className={cn("flex flex-col items-center gap-[1.5cqw] transition-opacity duration-200 ease-out", (stillAtRest || mode === "done") && "opacity-0")}>
            <Swap ref={wordSwap} initial={copy.phases[seedPhase.side]} reduced={reduced} className="font-mono text-[4.6cqw] font-medium uppercase tracking-[0.2em] text-foreground" />
            <Swap
              ref={countSwap}
              initial={String(seedPhase.count)}
              reduced={reduced}
              className={cn("text-[22cqw] font-semibold leading-none tracking-tight tabular-nums text-foreground", !showCount && "hidden")}
            />
          </div>
          {/* The round counter sits low in the well, clear of the bloom: words, then one pip a round. */}
          {cooling && (
            <span className="absolute inset-x-0 bottom-[10%] flex flex-col items-center gap-[1.8cqw]">
              <span className="font-mono text-[3.2cqw] uppercase tracking-[0.2em] text-foreground/70">{fill(copy.round, values)}</span>
              {rounds <= 8 && (
                <span className="flex gap-[1.4cqw]">
                  {Array.from({ length: rounds }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        "size-[1.8cqw] rounded-[30%] transition-colors duration-300 ease-out",
                        index < round - 1 ? "bg-foreground/60" : index === round - 1 ? "bg-primary" : "bg-foreground/15"
                      )}
                    />
                  ))}
                </span>
              )}
            </span>
          )}
          <p className={cn("absolute max-w-[70%] text-balance text-[6cqw] font-semibold leading-tight tracking-tight text-foreground transition-opacity duration-200 ease-out", stillAtRest ? "opacity-100" : "opacity-0")}>
            {fill(copy.stillInstruction, values)}
          </p>
          <p className={cn("absolute text-[9cqw] font-semibold tracking-tight text-foreground transition-opacity duration-200 ease-out", mode === "done" ? "opacity-100" : "opacity-0")}>
            {copy.done}
          </p>
        </div>

        {/* The whole well is the button: a large, obvious target, and the recording's click. It
            sits over the art, so its hover and focus ring show on top. */}
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          data-slot="cooldown-trigger"
          aria-label={fill(copy.trigger, values)}
          aria-describedby={descriptionId}
          aria-disabled={cooling || undefined}
          tabIndex={cooling ? -1 : 0}
          onClick={cooling ? undefined : start}
          className="absolute inset-[5%] cursor-pointer rounded-[17.8%] outline-none transition-colors duration-150 ease-out hover:bg-foreground/[0.03] focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-disabled:cursor-default aria-disabled:hover:bg-transparent"
        />

        {/* Stop sits on the bottom edge of the track, like a tab, so it never covers the count. */}
        {cooling && (
          <div className="absolute inset-x-0 bottom-[5%] flex translate-y-1/2 justify-center">
            <button
              ref={stopRef}
              type="button"
              data-slot="cooldown-stop"
              onClick={stop}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground outline-none transition-colors duration-150 ease-out hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] lg:h-8"
            >
              {copy.stop}
              <kbd className="rounded-sm bg-muted px-1 font-sans text-xs text-muted-foreground">Esc</kbd>
            </button>
          </div>
        )}
      </motion.div>

      <div ref={captionRef} className={cn("flex flex-col items-center gap-1 text-center transition-opacity duration-200 ease-out", cooling && "pointer-events-none opacity-0")}>
        <div className="flex min-h-11 items-center gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{mode === "done" ? copy.doneLine : fill(copy.caption, values)}</p>
          {!reduced && mode !== "done" && (
            <button
              type="button"
              aria-label={copy.pause}
              aria-pressed={paused}
              onClick={togglePause}
              className="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:size-8 [&_svg]:size-4"
            >
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>
          )}
        </div>
        <p className="max-w-xs text-pretty text-sm text-muted-foreground">{fill(copy.invite, values)}</p>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Link columns: out sideways in 320 ms, back in 450 ms with a 40 ms stagger from the square. */
/* ------------------------------------------------------------------------------------------ */

function LinkPair({ pair, side, away, className }: { pair: FooterColumn[]; side: "start" | "end"; away: boolean; className?: string }) {
  const reduced = useReducedMotion() ?? false
  const direction = side === "start" ? -1 : 1
  const ref = useRef<HTMLDivElement>(null)
  useInert(ref, away)
  return (
    // While away the columns keep their space (transparent and inert), so they return exactly where they were.
    <div ref={ref} className={cn("grid grid-cols-2 gap-x-6 gap-y-10", className)}>
      {pair.map((column, index) => {
        const order = side === "start" ? pair.length - 1 - index : index
        return (
          <motion.div
            key={column.id}
            initial={false}
            animate={away ? { x: reduced ? 0 : 40 * direction, opacity: 0 } : { x: 0, opacity: 1 }}
            transition={reduced ? { duration: 0.2, ease: EASE_OUT } : away ? { duration: 0.32, ease: EASE_OUT } : { duration: 0.45, ease: EASE_OUT, delay: order * 0.04 }}
            className="flex min-w-0 flex-col gap-4"
          >
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{column.title}</h3>
            <ul className="flex flex-col lg:gap-2.5">
              {column.links.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 max-w-full flex-col justify-center text-pretty break-words rounded-sm text-sm text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:min-h-0"
                  >
                    <span>{link.label}</span>
                    {link.detail && <span className="text-xs tabular-nums text-muted-foreground">{link.detail}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )
      })}
    </div>
  )
}

function Logo() {
  return (
    <a href="#home" className="flex min-h-11 items-center gap-2 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-7 text-primary" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M26 24.75C26.4142 24.75 26.75 24.4142 26.75 24C26.75 23.5858 26.4142 23.25 26 23.25V24.75ZM26 23.25H11V24.75H26V23.25ZM8.75 21V15H7.25V21H8.75ZM11 23.25C9.75736 23.25 8.75 22.2426 8.75 21H7.25C7.25 23.0711 8.92893 24.75 11 24.75V23.25Z" fill="currentColor" />
        <path d="M1.5 3.25C1.08579 3.25 0.75 3.58579 0.75 4C0.75 4.41421 1.08579 4.75 1.5 4.75V3.25ZM1.5 4.75H6V3.25H1.5V4.75ZM7.25 6V21H8.75V6H7.25ZM6 4.75C6.69036 4.75 7.25 5.30964 7.25 6H8.75C8.75 4.48122 7.51878 3.25 6 3.25V4.75Z" fill="currentColor" />
        <path d="M22 21.75C22.4142 21.75 22.75 21.4142 22.75 21C22.75 20.5858 22.4142 20.25 22 20.25V21.75ZM22 20.25H11V21.75H22V20.25ZM8.75 18V12H7.25V18H8.75ZM11 20.25C9.75736 20.25 8.75 19.2426 8.75 18H7.25C7.25 20.0711 8.92893 21.75 11 21.75V20.25Z" fill="currentColor" />
        <path d="M27.2057 19.754C27.0654 20.1438 26.6357 20.346 26.246 20.2057C25.8562 20.0654 25.654 19.6357 25.7943 19.246L27.2057 19.754ZM30.0361 9.67744L29.3305 9.4234L29.3305 9.4234L30.0361 9.67744ZM25.7943 19.246L29.3305 9.4234L30.7418 9.93148L27.2057 19.754L25.7943 19.246ZM28.1543 7.75L8 7.75V6.25L28.1543 6.25V7.75ZM29.3305 9.4234C29.6237 8.60882 29.0201 7.75 28.1543 7.75V6.25C30.059 6.25 31.3869 8.13941 30.7418 9.93148L29.3305 9.4234Z" fill="currentColor" />
        <path d="M13.5 21.75C13.0858 21.75 12.75 21.4142 12.75 21C12.75 20.5858 13.0858 20.25 13.5 20.25V21.75ZM26.7111 19.009L27.4174 19.2613L27.4174 19.2613L26.7111 19.009ZM13.5 20.25H23.8858V21.75H13.5V20.25ZM26.0048 18.7568L27.7937 13.7477L29.2063 14.2523L27.4174 19.2613L26.0048 18.7568ZM23.8858 20.25C24.8367 20.25 25.6849 19.6522 26.0048 18.7568L27.4174 19.2613C26.8843 20.7537 25.4706 21.75 23.8858 21.75V20.25Z" fill="currentColor" />
        <path d="M21.1694 10.5806L14.5651 17.1849" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M22.1694 14.5806L18.5632 18.1868" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="13.1" cy="26.1" r="1.7" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="22.1" cy="26.1" r="1.7" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <span className="text-base font-semibold tracking-tight text-foreground">ShadcnStore</span>
    </a>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The footer                                                                                  */
/* ------------------------------------------------------------------------------------------ */

export type BoxBreathFooterProps = {
  /** Seconds for one lap of the square (4 sides); rounded to a multiple of 4. */
  lapSeconds?: number
  /**
   * Where in the lap the first frame sits, 0 to 1. 0.3125 opens on "Hold 3" with the bead just
   * past the top right corner and the form in full bloom, which it keeps until 2.9 s in.
   */
  startAt?: number
  /** Laps in the cooldown; 4 laps of 16 s is the one-minute cooldown. The labels follow. */
  cooldownRounds?: number
  /** How far the shells shrink on the exhale: 0.28 takes them to 72%. They fold shut at any depth. */
  fillDepth?: number
  showCount?: boolean
  showColumns?: boolean
  headline?: string
  ctaLabel?: string
  /** Render the root as `<footer>` when this is your page's footer; a `<div>` by default. */
  as?: "div" | "footer"
  /** The square's id, the stable click target. Keep it unique on the page. */
  triggerId?: string
  className?: string
}

export default function BoxBreathFooter({
  lapSeconds = 16,
  startAt = 0.3125,
  cooldownRounds = 4,
  fillDepth = 0.28,
  showCount = true,
  showColumns = true,
  headline = "Cool down.",
  ctaLabel = "Book a first class",
  as: Root = "div",
  triggerId = "cooldown-start",
  className,
}: BoxBreathFooterProps) {
  const [mode, setMode] = useState<Mode>("idle")
  const headingId = useId()
  const reduced = useReducedMotion() ?? false
  const away = mode === "cooldown"
  const washRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const signOffRef = useRef<HTMLDivElement>(null)
  useInert(headerRef, away)
  useInert(signOffRef, away)
  const half = Math.ceil(columns.length / 2)

  /* Everything that is not the square dims while it runs, so the cooldown takes over at every
     width; Stop and Escape are the ways out. Out in 320 ms, back in 450 ms, like the columns. */
  const dim = {
    initial: false,
    animate: { opacity: away ? 0.25 : 1 },
    transition: reduced ? { duration: 0.2, ease: EASE_OUT } : { duration: away ? 0.32 : 0.45, ease: EASE_OUT },
  } as const

  return (
    <MotionConfig reducedMotion="user">
      {/* Clipped on both axes: the bead's carrier and the cast light move past the footer's box, and without the clip they would stretch the page while they breathe. */}
      <Root aria-labelledby={Root === "footer" ? headingId : undefined} className={cn("relative isolate w-full overflow-clip border-t border-border bg-background pb-10 pt-24 text-foreground", className)}>
        {/* The cooldown tints the whole footer: in over 600 ms, out in 320 ms. */}
        <motion.div
          aria-hidden="true"
          className={cn("pointer-events-none absolute inset-0 -z-10", away && "will-change-[opacity]")}
          initial={false}
          animate={{ opacity: away ? 1 : 0 }}
          transition={{ duration: away ? 0.6 : 0.32, ease: EASE_OUT }}
        >
          <div ref={washRef} className="size-full bg-chart-2/15" />
        </motion.div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div ref={headerRef} {...dim} className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="flex flex-col items-start gap-3 lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{copy.eyebrow}</p>
              <h2 id={headingId} className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
                {headline}
              </h2>
            </div>
            <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:col-start-8">
              <p className="max-w-xl text-pretty text-base text-muted-foreground">{copy.lede}</p>
              <a
                href={copy.ctaHref}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-colors duration-150 ease-out hover:bg-primary/85 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97]"
              >
                {ctaLabel}
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </motion.div>

          {/* The columns flank the square only from 1280 px; at 1024 the flanks were too narrow and labels wrapped, so below that the square leads and the columns pair up beneath it. */}
          <div data-slot="breath-row" className="mt-10 grid gap-12 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-10">
            {showColumns && <LinkPair pair={columns.slice(0, half)} side="start" away={away} className="xl:col-start-1 xl:row-start-1" />}
            <div className="order-first flex justify-center md:col-span-2 xl:order-none xl:col-span-1 xl:col-start-2 xl:row-start-1">
              <BreathSquare
                lapSeconds={lapSeconds}
                startAt={startAt}
                cooldownRounds={cooldownRounds}
                fillDepth={fillDepth}
                showCount={showCount}
                triggerId={triggerId}
                onModeChange={setMode}
                washRef={washRef}
              />
            </div>
            {showColumns && <LinkPair pair={columns.slice(half)} side="end" away={away} className="xl:col-start-3 xl:row-start-1" />}
          </div>

          <motion.div ref={signOffRef} {...dim} className="mt-8 flex flex-col gap-4 border-t border-border pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <Logo />
              <p className="text-xs text-muted-foreground">{copy.copyright}</p>
            </div>
            {/* Contact and legal are two groups, so on a phone each wraps as a line of its own. */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-6">
              {[[{ label: contact.email, href: `mailto:${contact.email}` }, { label: contact.phone, href: contact.phoneHref }], copy.legal].map((group, groupIndex) => (
                <ul key={groupIndex} className="flex flex-wrap gap-x-6 gap-y-1">
                  {group.map(link => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="inline-flex min-h-11 items-center rounded-sm text-xs text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:min-h-0"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </motion.div>
        </div>
      </Root>
    </MotionConfig>
  )
}
