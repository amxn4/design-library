import * as React from "react"
import { GitBranch, Lock, Radar, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { animate, useInView, useReducedMotion, type Transition, type Variants } from "motion/react"

// ---- inlined from registry/ballmac/components/kbd.tsx ----
// Ballmac UI: Kbd. https://ui.ballmac.com/components/kbd

const kbdVariants = cva(
  "pointer-events-none inline-flex w-fit shrink-0 select-none items-center justify-center gap-1 rounded-[5px] border border-border bg-muted font-sans font-medium text-muted-foreground shadow-[inset_0_-1px_0_0_var(--color-border)] [&_svg:not([class*='size-'])]:size-3 [[data-slot=tooltip-content]_&]:border-background/20 [[data-slot=tooltip-content]_&]:bg-background/15 [[data-slot=tooltip-content]_&]:text-background [[data-slot=tooltip-content]_&]:shadow-none",
  {
    variants: {
      size: {
        sm: "h-4 min-w-4 px-1 text-[10px]",
        default: "h-5 min-w-5 px-1 text-[11px]",
        lg: "h-6 min-w-6 px-1.5 text-xs",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type KbdProps = React.ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>

function Kbd({ className, size = "default", ...props }: KbdProps) {
  return <kbd data-slot="kbd" dir="ltr" className={cn(kbdVariants({ size }), className)} {...props} />
}

type KbdGroupProps = React.ComponentProps<"kbd">

/**
 * Groups keys that are pressed together. Renders a nested <kbd>, the HTML pattern for a key combination.
 */
function KbdGroup({ className, ...props }: KbdGroupProps) {
  return <kbd data-slot="kbd-group" dir="ltr" className={cn("inline-flex items-center gap-1 font-sans", className)} {...props} />
}

export { Kbd, KbdGroup, kbdVariants, type KbdGroupProps, type KbdProps }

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

// ---- inlined from registry/ballmac/lib/i18n.tsx ----
// Ballmac UI: i18n utilities. https://ui.ballmac.com/docs/i18n
"use client"

/** A flat dictionary: message key to translated text. Keys and English defaults are listed at /i18n/en.json. */
export type Messages = Record<string, string>

type Values = Record<string, string | number>
type I18nContextValue = { messages: Messages; locale: string | undefined }

const I18nContext = React.createContext<I18nContextValue>({ messages: {}, locale: undefined })

const subscribeI18N = () => () => {}

/**
 * Translates every built-in string (aria-labels, placeholders, hidden text, default button labels) and sets the locale that
 * dates, numbers and sorting use. Put it once near the root. Anything you leave out stays in English.
 *
 *   <I18nProvider locale="ar" messages={{ "pagination.nextPage": "الصفحة التالية" }}>
 */
export function I18nProvider({ messages = {}, locale, children }: { messages?: Messages; locale?: string; children: React.ReactNode }) {
  const value = React.useMemo(() => ({ messages, locale }), [messages, locale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

/**
 * The locale for Intl formatting: the provider's, else `<html lang>`, else `fallback`.
 * Server render and the first client render use the provider or the fallback, so markup matches.
 */
export function useLocale(fallback = "en-US"): string {
  const { locale } = React.useContext(I18nContext)
  const documentLang = React.useSyncExternalStore(subscribeI18N, () => document.documentElement.lang, () => "")
  return locale ?? (documentLang || fallback)
}

function fill(template: string, values?: Values) {
  return values ? template.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all)) : template
}

/** English text, or its plural forms keyed by CLDR category (`other` is required). */
export type Fallback = string | ({ [K in Intl.LDMLPluralRule]?: string } & { other: string })

/** A string declared at module level (a status label in a lookup table); render it with `msg.of(message)`. */
export type Message = { key: string; text: string }
export const defineMessage = (key: string, text: string): Message => ({ key, text })

export type Msg = {
  (key: string, fallback: Fallback, values?: Values): string
  /** Translate a message declared with defineMessage. */
  of: (message: Message, values?: Values) => string
  /** Like `msg`, but `{name}` placeholders are filled with React nodes: msg.rich("k", "Press {key} to open", { key: <Kbd>K</Kbd> }). */
  rich: (key: string, fallback: string, nodes: Record<string, React.ReactNode>) => React.ReactNode
}

/**
 * Returns `msg(key, english, values?)`. The text comes from the provider's messages, else the English default.
 * `{name}` placeholders are filled from `values`. With a numeric `count`, a plural form is used: the dictionary's
 * `key_one`, `key_few`, `key_many` or `key_other` (the CLDR categories of the locale), else the English forms you pass as
 * `{ one: "{count} item", other: "{count} items" }`.
 */
export function useMessages(): Msg {
  const { messages } = React.useContext(I18nContext)
  const locale = useLocale()
  return React.useMemo(() => {
    const msg = ((key: string, fallback: Fallback, values?: Values) => {
      let template: string | undefined
      if (values && typeof values.count === "number") {
        try {
          const category = new Intl.PluralRules(locale).select(values.count)
          template = messages[`${key}_${category}`] ?? (typeof fallback === "object" && !(key in messages) ? (fallback[category] ?? fallback.other) : undefined)
        } catch {
          // An invalid locale tag falls back to the plain key.
        }
      }
      template ??= messages[key] ?? (typeof fallback === "string" ? fallback : fallback.other)
      return fill(template, values)
    }) as Msg
    msg.of = (message, values) => msg(message.key, message.text, values)
    msg.rich = (key, fallback, nodes) => {
      const template = messages[key] ?? fallback
      return React.createElement(
        React.Fragment,
        null,
        ...template.split(/(\{\w+\})/).map((part, i) => {
          const name = /^\{(\w+)\}$/.exec(part)?.[1]
          return name && name in nodes ? React.createElement(React.Fragment, { key: i }, nodes[name]) : part
        })
      )
    }
    return msg
  }, [messages, locale])
}

// ---- inlined from registry/ballmac/components/number-ticker.tsx ----
// Ballmac UI: Number Ticker. https://ui.ballmac.com/components/number-ticker
"use client"


type NumberTickerProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The number to count to. */
  value: number
  /** Where the count starts. Defaults to 0. */
  from?: number
  /** Seconds. Defaults to 1.4. */
  duration?: number
  /** Seconds to wait after the number scrolls into view. */
  delay?: number
  /** Intl.NumberFormat options, for example { style: "currency", currency: "USD" }. */
  format?: Intl.NumberFormatOptions
  /** BCP 47 locale. Fixed (not the browser's) so server and client render the same text. */
  locale?: string
}

function NumberTicker({
  value,
  from = 0,
  duration = 1.4,
  delay = 0,
  format,
  locale,
  className,
  ...props
}: NumberTickerProps) {
  const defaultLocale = useLocale()
  locale ??= defaultLocale
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduceMotion = useReducedMotionSafe()
  const formatter = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, format])

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    if (reduceMotion) {
      node.textContent = formatter.format(value)
      return
    }
    node.textContent = formatter.format(from)
    if (!inView) return
    const controls = animate(from, value, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const decimals = format?.maximumFractionDigits ?? (Number.isInteger(value) ? 0 : 2)
        node.textContent = formatter.format(Number(latest.toFixed(decimals)))
      },
    })
    return () => controls.stop()
  }, [inView, reduceMotion, value, from, duration, delay, formatter, format?.maximumFractionDigits])

  return (
    <span
      ref={ref}
      data-slot="number-ticker"
      className={cn("inline-block tabular-nums tracking-tight", className)}
      {...props}
    >
      {formatter.format(reduceMotion ? value : from)}
    </span>
  )
}

export { NumberTicker, type NumberTickerProps }

// ---- inlined from registry/ballmac/components/spotlight-card.tsx ----
// Ballmac UI: Spotlight Card. https://ui.ballmac.com/components/spotlight-card
"use client"


type SpotlightCardProps = React.ComponentProps<"div"> & {
  /** Radius of the glow in pixels. */
  size?: number
}

// Shows only the element's border box ring: the padding box is cut out of the full box.
const borderOnlyMask: React.CSSProperties = {
  WebkitMask: "linear-gradient(black, black) padding-box, linear-gradient(black, black)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(black, black) padding-box exclude, linear-gradient(black, black)",
}

function isFocusVisible(element: Element) {
  try {
    return element.matches(":focus-visible")
  } catch {
    return false
  }
}

function SpotlightCard({
  size = 320,
  className,
  style,
  children,
  onPointerMove,
  onFocus,
  ...props
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  // Written straight to CSS variables: no React render per pointer move.
  const moveTo = (x: string, y: string) => {
    ref.current?.style.setProperty("--spotlight-x", x)
    ref.current?.style.setProperty("--spotlight-y", y)
  }

  return (
    <div
      ref={ref}
      data-slot="spotlight-card"
      className={cn(
        "group/spotlight relative isolate rounded-xl border bg-card p-6 text-card-foreground shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className
      )}
      style={
        {
          "--spotlight-size": `${size}px`,
          "--spotlight-x": "50%",
          "--spotlight-y": "0%",
          ...style,
        } as React.CSSProperties
      }
      onPointerMove={(event) => {
        if (!reduceMotion && event.pointerType !== "touch") {
          const rect = event.currentTarget.getBoundingClientRect()
          moveTo(`${event.clientX - rect.left}px`, `${event.clientY - rect.top}px`)
        }
        onPointerMove?.(event)
      }}
      onFocus={(event) => {
        // Keyboard focus gets a steady glow from the top edge.
        if (isFocusVisible(event.target)) moveTo("50%", "0%")
        onFocus?.(event)
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="spotlight-card-surface"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-200 group-hover/spotlight:opacity-100 group-focus-visible/spotlight:opacity-100 group-has-[:focus-visible]/spotlight:opacity-100"
        style={{
          background:
            "radial-gradient(var(--spotlight-size) circle at var(--spotlight-x) var(--spotlight-y), color-mix(in oklch, var(--ring) 11%, transparent), transparent 70%)",
        }}
      />
      <span
        aria-hidden="true"
        data-slot="spotlight-card-border"
        className="pointer-events-none absolute -inset-px rounded-[inherit] border border-transparent opacity-0 transition-opacity duration-200 group-hover/spotlight:opacity-100 group-focus-visible/spotlight:opacity-100 group-has-[:focus-visible]/spotlight:opacity-100"
        style={{
          ...borderOnlyMask,
          background:
            "radial-gradient(calc(var(--spotlight-size) * 0.75) circle at var(--spotlight-x) var(--spotlight-y), color-mix(in oklch, var(--ring) 75%, transparent), transparent 70%) border-box",
        }}
      />
      {children}
    </div>
  )
}

export { SpotlightCard, type SpotlightCardProps }

// Ballmac UI: Features 1. https://ui.ballmac.com/blocks/features-1

type Features1Props = Omit<React.ComponentProps<"section">, "title"> & {
  /** Mono label above the heading. */
  eyebrow?: string
  /** Section heading. */
  title?: string
  /** One sentence under the heading. */
  description?: string
}

function Features1({
  eyebrow = "Features",
  title = "Everything a release needs, in one place.",
  description = "From the first commit to the rollback you never had to use.",
  className,
  ...props
}: Features1Props) {
  return (
    <section data-slot="features-1" className={cn("mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28", className)} {...props}>
      <div className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">{eyebrow}</p>
        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
        <p className="mt-4 text-lg text-muted-foreground">{description}</p>
      </div>
      <div className="mt-12 grid auto-rows-[minmax(200px,auto)] gap-4 md:grid-cols-3">
        <SpotlightCard className="md:col-span-2">
          <Cell icon={Zap} title="Previews on every push" body="A live URL for each branch, torn down when the branch merges.">
            <div className="mt-6 flex items-end gap-3">
              <span className="text-5xl font-semibold tracking-tight">
                <NumberTicker value={42} />s
              </span>
              <span className="pb-2 text-sm text-muted-foreground">median build time</span>
            </div>
          </Cell>
        </SpotlightCard>
        <SpotlightCard>
          <Cell icon={Lock} title="Secrets stay secret" body="Environment variables are encrypted at rest and never shown in logs." />
        </SpotlightCard>
        <SpotlightCard>
          <Cell icon={Radar} title="Performance budgets" body="Fail a check when a change makes the page slower than you allow." />
        </SpotlightCard>
        <SpotlightCard className="md:col-span-2">
          <Cell icon={GitBranch} title="Keyboard-first reviews" body="Jump between previews, comments and diffs without touching the mouse.">
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <KbdGroup>
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </KbdGroup>
                Search
              </span>
              <span className="flex items-center gap-2">
                <Kbd>J</Kbd>/<Kbd>K</Kbd> Next and previous
              </span>
              <span className="flex items-center gap-2">
                <Kbd>R</Kbd> Roll back
              </span>
            </div>
          </Cell>
        </SpotlightCard>
      </div>
    </section>
  )
}

function Cell({ icon: Icon, title, body, children }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col p-6">
      <span className="flex size-9 items-center justify-center rounded-lg border bg-background">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <h3 className="mt-5 font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
      {children}
    </div>
  )
}

export { Features1, type Features1Props }

export default Features1
