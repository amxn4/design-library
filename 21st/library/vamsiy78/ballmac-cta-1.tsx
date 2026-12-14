import * as React from "react"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, useReducedMotion, type Transition, type Variants } from "motion/react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

// ---- inlined from registry/ballmac/lib/motion.ts ----
// Ballmac UI: Motion presets. https://ui.ballmac.com/components/motion-presets
// One set of easings, durations and springs shared by every animated Ballmac component, driven by the theme's motion tokens.

/**
 * How the theme says things should move. These are the `--bm-*` variables from the Ballmac theme (or any motion theme),
 * read from the page. Without a motion theme every value is the default, so nothing changes.
 */
export type MotionState = {
  /** Playback speed. 2 halves every duration. */
  speed: number
  /** Springiness, 0 (no overshoot) to 1. */
  bounce: number
  /** Enter distance multiplier. */
  travel: number
  /** Hover lift and press depth multiplier. */
  hover: number
  /** Stagger step multiplier. */
  stagger: number
  /** Whether decorative loops should run. */
  ambient: boolean
}

export const defaultMotion: MotionState = { speed: 1, bounce: 0.25, travel: 1, hover: 1, stagger: 1, ambient: true }

const VARS = { speed: "--bm-speed", bounce: "--bm-bounce", travel: "--bm-travel", hover: "--bm-hover", stagger: "--bm-stagger", ambient: "--bm-ambient" } as const

const same = (a: MotionState, b: MotionState) => (Object.keys(a) as (keyof MotionState)[]).every((k) => a[k] === b[k])

function read(el: Element): MotionState {
  const css = getComputedStyle(el)
  const num = (name: string, fallback: number) => {
    const v = Number.parseFloat(css.getPropertyValue(name))
    return Number.isFinite(v) ? v : fallback
  }
  return {
    speed: Math.max(0.1, num(VARS.speed, defaultMotion.speed)),
    bounce: num(VARS.bounce, defaultMotion.bounce),
    travel: num(VARS.travel, defaultMotion.travel),
    hover: num(VARS.hover, defaultMotion.hover),
    stagger: num(VARS.stagger, defaultMotion.stagger),
    ambient: num(VARS.ambient, 1) !== 0,
  }
}

// A page has one motion theme, so it is read once and cached; the cache is dropped when the theme could have changed.
let cached: MotionState | null = null
let override: MotionState | null = null
let watching = false
const listeners = new Set<() => void>()

function refresh() {
  if (typeof document === "undefined") return
  const next = read(document.documentElement)
  if (cached && same(cached, next)) return
  cached = next
  listeners.forEach((l) => l())
}

function watch() {
  if (watching || typeof document === "undefined") return
  watching = true
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
  window.matchMedia?.("(prefers-reduced-motion: reduce)").addEventListener("change", refresh)
}

/** Reads the theme again. Call it after you change `--bm-*` variables yourself. */
export function refreshMotion() {
  cached = null
  refresh()
}

/** The motion the page is set to right now. Safe on the server, where it returns the defaults. */
export function getMotion(): MotionState {
  if (override) return override
  if (typeof document === "undefined") return defaultMotion
  watch()
  return (cached ??= read(document.documentElement))
}

function subscribe(listener: () => void) {
  watch()
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

// ---------- values derived from the state ----------

/** Cubic-bezier easings (match --bm-ease-* in the theme). */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  in: [0.55, 0, 1, 0.45],
} as const

const BASE_DURATION = { fast: 0.14, base: 0.22, slow: 0.32, reveal: 0.6 } as const
const secs = (s: number, m: MotionState) => Number((s / m.speed).toFixed(4))

/** Durations in seconds (match --bm-duration-*), already divided by the theme's speed. */
export const duration = {
  get fast() { return secs(BASE_DURATION.fast, getMotion()) },
  get base() { return secs(BASE_DURATION.base, getMotion()) },
  get slow() { return secs(BASE_DURATION.slow, getMotion()) },
  get reveal() { return secs(BASE_DURATION.reveal, getMotion()) },
}

type SpringBase = { stiffness: number; damping: number; mass?: number }

/**
 * A spring tuned by the theme. Speed scales the frequency (stiffness by speed squared, damping by speed) so the character
 * of the spring stays the same; bounce moves the damping ratio, with 0.25 leaving the base spring as designed.
 */
function tuned(base: SpringBase, m: MotionState): Transition {
  const b = Math.min(1, Math.max(0, m.bounce))
  const damp = b <= 0.25 ? 1 + ((0.25 - b) / 0.25) * 0.4 : 1 - ((b - 0.25) / 0.75) * 0.55
  return {
    type: "spring",
    stiffness: Math.round(base.stiffness * m.speed ** 2),
    damping: Number((base.damping * m.speed * damp).toFixed(1)),
    ...(base.mass ? { mass: base.mass } : {}),
  }
}

/** Springs for spatial movement. */
export const spring = {
  /** UI controls: quick, no visible overshoot. */
  get snappy() { return tuned({ stiffness: 420, damping: 34, mass: 0.8 }, getMotion()) },
  /** Cards and panels: soft settle. */
  get gentle() { return tuned({ stiffness: 180, damping: 24 }, getMotion()) },
  /** Playful accents: a little bounce. */
  get bouncy() { return tuned({ stiffness: 300, damping: 16 }, getMotion()) },
}

/** Common enter/exit variants. Pair with `initial="hidden" animate="visible"`. */
export const variants = {
  fadeUp: {
    get hidden() { return { opacity: 0, y: 10 * getMotion().travel, filter: "blur(4px)" } },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", get transition() { return { duration: duration.reveal, ease: ease.out } } },
  },
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, get transition() { return { duration: duration.base, ease: ease.out } } },
  },
  scaleIn: {
    get hidden() { return { opacity: 0, scale: 1 - 0.04 * getMotion().travel } },
    visible: { opacity: 1, scale: 1, get transition() { return spring.gentle } },
  },
} satisfies Record<string, Variants>

/** Stagger children by `step` seconds. The theme's stagger and speed scale the step. */
export function stagger(step = 0.06, delayChildren = 0): Transition {
  const m = getMotion()
  return { staggerChildren: Number(((step * m.stagger) / m.speed).toFixed(4)), delayChildren: Number((delayChildren / m.speed).toFixed(4)) }
}

// ---------- React ----------

const noopSubscribe = () => () => {}

/**
 * Motion's `useReducedMotion`, made safe for server rendering. Motion reads the media query on the first
 * client render, so a component that renders different markup for reduced motion would not match the
 * server HTML. This returns `false` until hydration has finished, then the visitor's real preference.
 */
export function useReducedMotionSafe(): boolean {
  const reduce = useReducedMotion()
  const hydrated = React.useSyncExternalStore(noopSubscribe, () => true, () => false)
  return hydrated && !!reduce
}

/**
 * True when decorative loops (glows, shimmers, drifting backgrounds) should hold still: the visitor asked for reduced motion,
 * or the theme turned loops off. Use it where you would use `useReducedMotion` for a purely decorative loop. Status
 * indicators (spinners, "thinking" dots) carry meaning and should keep running either way.
 */
export function useLoopsPaused(): boolean {
  const reduced = useReducedMotionSafe()
  const ambient = React.useSyncExternalStore(subscribe, () => getMotion().ambient, () => true)
  return reduced || !ambient
}

export type Motion = MotionState & {
  /** True when the visitor asked for reduced motion. Travel, hover and loops are already 0 then. */
  reduced: boolean
  duration: { fast: number; base: number; slow: number; reveal: number }
  spring: { snappy: Transition; gentle: Transition; bouncy: Transition }
  /** Enter distance in px. */
  distance: number
  /** Hover lift in px (negative is up) and press scale. */
  lift: number
  press: number
  /** Gap between staggered items, in seconds. */
  step: number
  /** `repeat` value for a decorative loop: Infinity, or 0 when the theme turns loops off. */
  loop: number
}

const derive = (m: MotionState, reduced: boolean): Motion => ({
  ...m,
  reduced,
  duration: { fast: secs(BASE_DURATION.fast, m), base: secs(BASE_DURATION.base, m), slow: secs(BASE_DURATION.slow, m), reveal: secs(BASE_DURATION.reveal, m) },
  spring: { snappy: tuned({ stiffness: 420, damping: 34, mass: 0.8 }, m), gentle: tuned({ stiffness: 180, damping: 24 }, m), bouncy: tuned({ stiffness: 300, damping: 16 }, m) },
  distance: Number((10 * m.travel).toFixed(2)),
  lift: Number((-2 * m.hover).toFixed(2)),
  press: Number((1 - 0.03 * m.hover).toFixed(3)),
  step: Number(((0.05 * m.stagger) / m.speed).toFixed(4)),
  loop: m.ambient && !reduced ? Infinity : 0,
})

// Created on first use, not at import, so a server component can still import the constants above (`React.createContext` does not exist there).
let motionContext: React.Context<Motion | null> | undefined
const getContext = () => (motionContext ??= React.createContext<Motion | null>(null))

/**
 * Live motion for a component: durations, springs, distances and the loop switch, always matching the theme. Re-renders when
 * the theme changes. Use it where you need the numbers in JavaScript; for CSS use `duration-150`, `ease-out`, `ease-spring`
 * and the `--bm-*` variables, which the theme already rescales.
 */
export function useMotion(): Motion {
  const scoped = React.useContext(getContext())
  const state = React.useSyncExternalStore(subscribe, getMotion, () => defaultMotion)
  const reduced = useReducedMotionSafe()
  return React.useMemo(() => scoped ?? derive(state, reduced), [scoped, state, reduced])
}

/**
 * Applies a motion setting to one part of the page, for previews and demos. Motion's JavaScript springs cannot see CSS
 * variables set on a subtree, so this also hands the values to everything below it, and to the shared `spring`, `duration`
 * and `stagger` while it is mounted. For a real app, set the `--bm-*` variables on the root instead and skip this.
 */
export function MotionProvider({ value, children }: { value: Partial<MotionState>; children: React.ReactNode }) {
  const merged = React.useMemo<MotionState>(() => ({ ...defaultMotion, ...value }), [value])
  const reduced = useReducedMotionSafe()
  React.useEffect(() => {
    override = merged
    listeners.forEach((l) => l())
    return () => {
      if (override === merged) override = null
      listeners.forEach((l) => l())
    }
  }, [merged])
  const derived = React.useMemo(() => derive(merged, reduced), [merged, reduced])
  return React.createElement(getContext().Provider, { value: derived }, children)
}

// ---- inlined from registry/ballmac/components/animated-grid.tsx ----
// Ballmac UI: Animated Grid. https://ui.ballmac.com/components/animated-grid
"use client"


type AnimatedGridProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Width and height of one cell in pixels. */
  cellSize?: number
  /** How many cells are lit at the same time. */
  count?: number
  /** Milliseconds between one cell fading out and a new one lighting up. */
  interval?: number
  /** Fade the grid out toward the edges with a radial mask. */
  fade?: boolean
}

type Cell = { id: number; col: number; row: number }

function AnimatedGrid({
  cellSize = 40,
  count = 8,
  interval = 700,
  fade = true,
  className,
  style,
  ...props
}: AnimatedGridProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const patternId = `bm-grid-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const reduceMotion = useReducedMotion()
  const [grid, setGrid] = React.useState({ cols: 0, rows: 0 })
  // Lit cells are chosen on the client only, after mount, so server and client HTML match.
  const [cells, setCells] = React.useState<Cell[]>([])

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const cols = Math.ceil(root.clientWidth / cellSize)
      const rows = Math.ceil(root.clientHeight / cellSize)
      setGrid((prev) => (prev.cols === cols && prev.rows === rows ? prev : { cols, rows }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [cellSize])

  React.useEffect(() => {
    const { cols, rows } = grid
    if (reduceMotion || cols === 0 || rows === 0 || count <= 0) {
      setCells([])
      return
    }
    let nextId = 0
    const pick = (taken: Cell[]): Cell => {
      for (let attempt = 0; attempt < 12; attempt++) {
        const col = Math.floor(Math.random() * cols)
        const row = Math.floor(Math.random() * rows)
        if (!taken.some((c) => c.col === col && c.row === row)) return { id: nextId++, col, row }
      }
      return { id: nextId++, col: Math.floor(Math.random() * cols), row: Math.floor(Math.random() * rows) }
    }
    // Start empty and add one cell per tick; once full, the oldest makes room for a new one.
    setCells([])
    const timer = window.setInterval(() => {
      setCells((prev) => {
        const kept = prev.length >= count ? prev.slice(prev.length - count + 1) : prev
        return [...kept, pick(kept)]
      })
    }, interval)
    return () => window.clearInterval(timer)
  }, [grid, count, interval, reduceMotion])

  // Each cell lives for count × interval; it has fully faded out just before it is replaced.
  const life = (count * interval * 0.95) / 1000
  const mask = fade ? "radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 85%)" : undefined

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-slot="animated-grid"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden [--grid-light:color-mix(in_oklch,var(--ring)_20%,transparent)] [--grid-line:color-mix(in_oklch,var(--foreground)_8%,transparent)]",
        className
      )}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    >
      <svg className="absolute inset-0 size-full">
        <defs>
          <pattern id={patternId} width={cellSize} height={cellSize} patternUnits="userSpaceOnUse">
            <path
              d={`M ${cellSize} 0.5 H 0.5 V ${cellSize}`}
              fill="none"
              stroke="var(--grid-line)"
              strokeWidth={1}
              shapeRendering="crispEdges"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        {cells.map((cell) => (
          <motion.rect
            key={cell.id}
            data-slot="animated-grid-cell"
            x={cell.col * cellSize + 1}
            y={cell.row * cellSize + 1}
            width={cellSize - 1}
            height={cellSize - 1}
            fill="var(--grid-light)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: life, times: [0, 0.2, 0.7, 1], ease: ease.inOut }}
          />
        ))}
      </svg>
    </div>
  )
}

export { AnimatedGrid, type AnimatedGridProps }

// ---- inlined from registry/ballmac/components/button.tsx ----
// Ballmac UI: Button. https://ui.ballmac.com/components/button
// Based on shadcn/ui's Button (MIT, Copyright (c) 2023 shadcn), restyled and extended.

const buttonVariants = cva(
  "relative inline-flex min-h-[var(--bm-target-min,0px)] min-w-[var(--bm-target-min,0px)] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium outline-none transition-[color,background-color,border-color,box-shadow,transform] duration-150 select-none active:opacity-[var(--bm-press-dim,1)] active:translate-y-[calc(1px*var(--bm-hover,1))] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.12),0_1px_2px_0_rgb(0_0_0/0.12)] hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border border-border bg-background shadow-xs hover:border-foreground/20 hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
        destructive: "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/60 dark:hover:bg-destructive/50 focus-visible:ring-destructive/40",
      },
      size: {
        sm: "h-[var(--bm-control-h-sm,calc(var(--spacing)*8))] gap-1.5 px-3 text-[13px]",
        default: "h-[var(--bm-control-h,calc(var(--spacing)*9))] px-4",
        lg: "h-[var(--bm-control-h-lg,calc(var(--spacing)*11))] px-6 text-[15px]",
        icon: "size-[var(--bm-control-h,calc(var(--spacing)*9))]",
        "icon-sm": "size-[var(--bm-control-h-sm,calc(var(--spacing)*8))]",
      },
      shape: {
        default: "",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (for example a link) with button styles. */
    asChild?: boolean
    /** Shows a spinner, sets aria-busy and blocks clicks. */
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
          {/* opacity, not visibility: the label stays in the accessibility tree, so a busy button still has a name */}
          <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonProps }

// Ballmac UI: CTA 1. https://ui.ballmac.com/blocks/cta-1

type Cta1Props = Omit<React.ComponentProps<"section">, "title"> & {
  /** The heading. */
  title?: string
  /** One sentence under the heading. */
  description?: string
  /** Main call to action. */
  primaryAction?: { label: string; href: string }
  /** Secondary call to action. */
  secondaryAction?: { label: string; href: string }
}

function Cta1({
  title = "Ready when you are.",
  description = "Set up your first project in under a minute. No credit card required.",
  primaryAction = { label: "Get started", href: "#" },
  secondaryAction = { label: "Talk to sales", href: "#" },
  className,
  ...props
}: Cta1Props) {
  return (
    <section data-slot="cta-1" className={cn("mx-auto max-w-6xl px-4 py-20 sm:px-6", className)} {...props}>
      <div className="relative isolate overflow-hidden rounded-3xl border bg-card px-6 py-16 text-center sm:px-12 md:py-24">
        <AnimatedGrid className="absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_50%,#000_20%,transparent_75%)]" />
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">{title}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a className={buttonVariants({ size: "lg", shape: "pill" })} href={primaryAction.href}>
            {primaryAction.label} <ArrowRight  className="rtl:rotate-180"/>
          </a>
          <a className={buttonVariants({ variant: "outline", size: "lg", shape: "pill" })} href={secondaryAction.href}>{secondaryAction.label}</a>
        </div>
      </div>
    </section>
  )
}

export { Cta1, type Cta1Props }

export default Cta1
