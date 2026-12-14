"use client"

/**
 * Glass Membership Pricing: the membership prices of Limber, a boutique fitness and wellness
 * studio network. Say how often you train and four frosted plan cards reshuffle in depth: the best
 * value at that pace slides to the front, the rest recede a step each, and every card re-prices
 * itself per class (prices roll, the bar against a drop-in moves, the front card's sheen sweeps
 * once). Click a back card, or Tab into it, to bring it forward to read.
 *
 * The glass has something to blur: four large colour fields from the chart tokens drift slowly
 * behind the row, across the card edges, each one Web Animations `transform` (compositor only,
 * no per-frame JavaScript), paused off screen, by the pause button and under reduced motion,
 * where it holds a composed frame.
 *
 * Money is integer cents in AUD through one formatter, and every figure comes from one quote
 * function: classes a month are 4, 9, 13, 17 and 22; extras on 8 a month cost a drop-in; division
 * rounds half up in integers, so nothing drifts. Nothing reads the date, the time or randomness.
 *
 * Depth is drawn with 2D transforms at the scale a 1100 px perspective gives a card pushed back
 * `depthStep` px per rank; real `translateZ` re-rasterised the text soft and cost more to
 * composite under a moving backdrop. Each card tucks 12 px under the one in front, less than its
 * padding, so no line of text is ever covered. In the row, DOM order never changes (least
 * commitment first), so Tab and a screen reader follow the plans' own order and focus is never
 * moved; on a touch screen a back card's button takes two taps (forward, then follow). One polite
 * announcement per change of pace names the winner and its price. Below `lg` the row becomes a
 * list (one column on a phone, two on a tablet) in ranked DOM order, reordered by the same springs. Reduced motion: drift
 * stops, cards swap by a 0.2 s cross-fade, digits jump.
 *
 * Every colour is a shadcn token or a `color-mix()` of tokens, so themes and dark mode apply live.
 * `idPrefix` (default "freq") gives the options their ids, `freq-1` to `freq-5`: keep it unique
 * on the page. CTAs are in-page anchors named after a studio site's sections (`#timetable`,
 * `#start`): point them at your own routes. Works on React 18 and 19.
 */

import { memo, useCallback, useDeferredValue, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react"
import { animate, AnimatePresence, motion, MotionConfig, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from "motion/react"
import { ArrowRight, Check, Minus, Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------ */
/* Content and maths                                                                          */
/* ------------------------------------------------------------------------------------------ */

type Money = { cents: number; currency: "AUD" }

/** The one formatter. `auto` drops whole cents (A$34); `always` keeps them (A$34.00). */
function formatMoney({ cents }: Money, decimals: "auto" | "always" = "auto") {
  const dollars = Math.floor(cents / 100)
  const rest = cents % 100
  if (rest === 0 && decimals === "auto") return `A$${dollars}`
  return `A$${dollars}.${String(rest).padStart(2, "0")}`
}

/** a / b rounded half up, in integers only. */
const roundDivide = (numerator: number, denominator: number) => Math.floor((2 * numerator + denominator) / (2 * denominator))

type Frequency = { value: number; label: string; short: string; classesPerMonth: number }

/** Classes in an average month at each pace: 52 weeks over 12 months, rounded. */
const frequencies: Frequency[] = [
  { value: 1, label: "1 a week", short: "1", classesPerMonth: 4 },
  { value: 2, label: "2 a week", short: "2", classesPerMonth: 9 },
  { value: 3, label: "3 a week", short: "3", classesPerMonth: 13 },
  { value: 4, label: "4 a week", short: "4", classesPerMonth: 17 },
  { value: 5, label: "5+ a week", short: "5+", classesPerMonth: 22 },
]

type Pricing =
  | { kind: "per-class"; price: Money }
  | { kind: "pack"; price: Money; classes: number }
  | { kind: "monthly"; price: Money; included: number | null; extra: Money | null }

type Plan = {
  id: string
  name: string
  terms: string
  pricing: Pricing
  priceUnit: string
  monthlyLine: string
  inclusions: [string, string, string]
  limit: string
  cta: { label: string; href: string }
}

const dropIn: Money = { cents: 3400, currency: "AUD" }

const plans: Plan[] = [
  {
    id: "drop-in",
    name: "Drop-in",
    terms: "Pay per class, no commitment",
    pricing: { kind: "per-class", price: dropIn },
    priceUnit: "a class",
    monthlyLine: "a month",
    inclusions: ["Any format at any of 34 studios", "Book 7 days ahead", "Mat and towel at every class"],
    limit: "Members book a week before you do",
    cta: { label: "Book a class", href: "#timetable" },
  },
  {
    id: "pack",
    name: "10-class pack",
    terms: "10 classes, use within 90 days",
    pricing: { kind: "pack", price: { cents: 28900, currency: "AUD" }, classes: 10 },
    priceUnit: "for 10",
    monthlyLine: "a month in packs",
    inclusions: ["Any format at any studio", "Book 14 days ahead", "Share a class with a friend"],
    limit: "Unused classes expire after 90 days",
    cta: { label: "Buy the pack", href: "#start" },
  },
  {
    id: "eight",
    name: "8 a month",
    terms: "8 classes every month, extras A$34",
    pricing: { kind: "monthly", price: { cents: 19900, currency: "AUD" }, included: 8, extra: dropIn },
    priceUnit: "a month",
    monthlyLine: "a month with extras",
    inclusions: ["8 classes, any format", "Book 14 days ahead", "One guest pass a month"],
    limit: "Classes 9 and up at drop-in price",
    cta: { label: "Join 8 a month", href: "#start" },
  },
  {
    id: "unlimited",
    name: "Unlimited",
    terms: "Every class, every studio",
    pricing: { kind: "monthly", price: { cents: 24900, currency: "AUD" }, included: null, extra: null },
    priceUnit: "a month",
    monthlyLine: "a month, flat",
    inclusions: ["Every class at all 34 studios", "Book 21 days ahead", "Two guest passes a month"],
    limit: "Late cancel fee A$15 still applies",
    cta: { label: "Join Unlimited", href: "#start" },
  },
]

type Quote = { monthly: Money; perClass: Money; versusDropIn: number }

/** The price of one plan at one pace. A pack is priced pro rata (packs bought as needed). */
function quote(plan: Plan, frequency: Frequency): Quote {
  const classes = frequency.classesPerMonth
  const { pricing } = plan
  let monthly: number
  if (pricing.kind === "per-class") monthly = pricing.price.cents * classes
  else if (pricing.kind === "pack") monthly = roundDivide(pricing.price.cents * classes, pricing.classes)
  else if (pricing.included === null) monthly = pricing.price.cents
  else monthly = pricing.price.cents + Math.max(0, classes - pricing.included) * (pricing.extra?.cents ?? 0)
  const perClass = pricing.kind === "pack" ? roundDivide(pricing.price.cents, pricing.classes) : roundDivide(monthly, classes)
  const difference = perClass - dropIn.cents
  return {
    monthly: { cents: monthly, currency: "AUD" },
    perClass: { cents: perClass, currency: "AUD" },
    versusDropIn: Math.sign(difference) * roundDivide(Math.abs(difference) * 100, dropIn.cents),
  }
}

/** Plan ids from best value to worst at this pace; a tie keeps the plans' own order. */
const rank = (frequency: Frequency) =>
  plans
    .map((plan, index) => ({ id: plan.id, index, cents: quote(plan, frequency).perClass.cents }))
    .sort((a, b) => a.cents - b.cents || a.index - b.index)
    .map(entry => entry.id)

const copy = {
  eyebrow: "Limber membership · 34 studios, 6 cities",
  lede: "Tell us your usual week. Every plan shows what a class really costs you.",
  switchLabel: "Classes a week",
  ribbon: "Best for {frequency}",
  cheaper: "{percent}% less than a drop-in",
  dearer: "{percent}% more than a drop-in",
  same: "Same as a drop-in",
  rank: "Number {rank} of {total} for {frequency}",
  announce: "{frequency}, {classes} classes a month: {plan} is the best value at {price} a class.",
  note: "Cancel with 30 days notice. Pause up to 8 weeks a year. Prices in AUD, including GST.",
  pause: "Pause the moving background",
  perClassAt: "a class at {frequency}",
}

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))

/* ------------------------------------------------------------------------------------------ */
/* Rolling figure                                                                              */
/* ------------------------------------------------------------------------------------------ */

/**
 * A spring as a CSS easing: the step response of stiffness / damping / mass sampled into a
 * `linear()` curve, plus its settling time. A change of pace turns up to forty digit columns and
 * four bars at once; as JavaScript springs they made the click's frame long on a throttled CPU, as
 * CSS transitions on the same curve they run on the compositor. Computed from the numbers only.
 */
function springEasing(stiffness: number, damping: number, mass = 1) {
  const step = 1 / 1000
  let position = 0
  let velocity = 0
  const samples: number[] = []
  let settledAt = 0
  for (let index = 0; index <= 3000; index++) {
    samples.push(position)
    if (Math.abs(1 - position) > 0.001 || Math.abs(velocity) > 0.01) settledAt = index
    velocity += ((-stiffness * (position - 1) - damping * velocity) / mass) * step
    position += velocity * step
  }
  const duration = Math.max(1, settledAt + 1)
  const stops = Array.from({ length: 25 }, (_, index) => Number((samples[Math.round((index / 24) * duration)] ?? 1).toFixed(4)))
  stops[24] = 1
  return { duration, easing: `linear(${stops.join(", ")})` }
}

/** Digits roll on 280 / 18, mass 0.3; bars on 280 / 30. */
const rollEasing = springEasing(280, 18, 0.3)
const barEasing = springEasing(280, 30)

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]

/** One digit's strip, memoised so an unchanged digit costs nothing when the figure re-renders. */
const DigitColumn = memo(function DigitColumn({ digit, transition }: { digit: number; transition: string }) {
  return (
    <span className="relative inline-block h-[1.1em] overflow-hidden leading-[1.1em]">
      <span className="invisible">0</span>
      <span className="absolute inset-x-0 top-0 flex flex-col" style={{ transform: `translateY(${-digit * 10}%)`, transition }}>
        {DIGITS.map(item => (
          <span key={item} className="h-[1.1em]">
            {item}
          </span>
        ))}
      </span>
    </span>
  )
})

/**
 * A formatted figure whose digits roll on a 0 to 9 strip, keyed from the right so unchanged
 * leading digits stay still. The strips are `aria-hidden`; the true figure is an `sr-only`
 * sibling. Clipped with overflow, not clip-path: inside the frosted card (a backdrop-filter
 * ancestor) Chrome let a clip-path column show its neighbouring digits.
 */
function RollingFigure({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion()
  const characters = text.split("")
  const transition = reduced ? "none" : `transform ${rollEasing.duration}ms ${rollEasing.easing}`
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {characters.map((character, index) => {
          const place = characters.length - index
          const digit = DIGITS.indexOf(character)
          if (digit < 0) {
            return (
              <span key={`${place}-${character}`} className="inline-block h-[1.1em] leading-[1.1em]">
                {character}
              </span>
            )
          }
          return <DigitColumn key={place} digit={digit} transition={transition} />
        })}
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Pace switch: an inline radio group (APG pattern), Arrow keys move and select                */
/* ------------------------------------------------------------------------------------------ */

function PaceSwitch({ value, onChange, idPrefix }: { value: number; onChange: (value: number) => void; idPrefix: string }) {
  const labelId = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = frequencies.findIndex(entry => entry.value === value)
    let next = -1
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % frequencies.length
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + frequencies.length) % frequencies.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = frequencies.length - 1
    if (next < 0) return
    event.preventDefault()
    onChange(frequencies[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <p id={labelId} className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        {copy.switchLabel}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={move}
        className="flex gap-1 rounded-full bg-muted/70 p-1 ring-1 ring-foreground/10"
      >
        {frequencies.map((frequency, index) => {
          const checked = frequency.value === value
          return (
            <button
              key={frequency.value}
              ref={element => {
                refs.current[index] = element
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={frequency.label}
              tabIndex={checked ? 0 : -1}
              id={`${idPrefix}-${frequency.value}`}
              data-slot="frequency-option"
              onClick={() => onChange(frequency.value)}
              // The chosen option fills in place (200 ms) rather than a pill sliding across: a
              // shared-layout slide measured the whole page in the click's frame.
              className={cn(
                "relative h-11 min-w-12 whitespace-nowrap rounded-full px-3.5 text-sm font-medium tabular-nums outline-none transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-4",
                checked ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span aria-hidden="true" className="relative sm:hidden">
                {frequency.short}
              </span>
              <span aria-hidden="true" className="relative hidden sm:inline">
                {frequency.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Plan card content                                                                           */
/* ------------------------------------------------------------------------------------------ */

/*
  Secondary copy sits on glass over a moving, coloured backdrop, where `muted-foreground` drops to
  about 3:1. Foreground mixed 92% towards the background holds 4.5:1 over the busiest part of the
  backdrop in every theme tested, and still reads as the quieter voice.
*/
const quiet = "text-[color-mix(in_oklab,var(--color-foreground)_92%,var(--color-background))]"

function PlanCard({
  plan,
  frequency,
  rank: position,
  headingId,
  showPerClassBar,
}: {
  plan: Plan
  frequency: Frequency
  rank: number
  headingId: string
  showPerClassBar: boolean
}) {
  const reduced = useReducedMotion() ?? false
  const priced = quote(plan, frequency)
  const isBest = position === 0
  const versus =
    priced.versusDropIn === 0
      ? copy.same
      : fill(priced.versusDropIn < 0 ? copy.cheaper : copy.dearer, { percent: Math.abs(priced.versusDropIn) })
  // The bar runs from nothing to twice a drop-in; the tick in the middle is the drop-in.
  const ratio = Math.min(Math.max(priced.perClass.cents / (2 * dropIn.cents), 0.02), 1)

  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex min-h-6 items-start justify-between gap-3">
        <h3 id={headingId} className="text-lg font-semibold leading-6 tracking-tight">
          {plan.name}
        </h3>
        <AnimatePresence initial={false}>
          {isBest && (
            <motion.span
              key="ribbon"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, delay: reduced ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="absolute -top-3 right-5 z-20 inline-flex h-6 shrink-0 items-center rounded-full bg-primary px-2.5 text-xs font-medium text-primary-foreground"
            >
              {fill(copy.ribbon, { frequency: frequency.label })}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <p className={cn("mt-1 text-sm", quiet)}>{plan.terms}</p>
      <p className="sr-only">{fill(copy.rank, { rank: position + 1, total: plans.length, frequency: frequency.label })}</p>

      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="text-4xl font-semibold tabular-nums tracking-tight">{formatMoney(plan.pricing.price)}</span>
        <span className={cn("text-sm", quiet)}>{plan.priceUnit}</span>
      </p>

      <div className="mt-4">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <RollingFigure className="text-xl font-semibold" text={formatMoney(priced.perClass, "always")} />
          <span className={cn("text-sm", quiet)}>{fill(copy.perClassAt, { frequency: frequency.label })}</span>
        </p>
        <p className={cn("mt-0.5 text-sm tabular-nums", quiet)}>
          <RollingFigure text={formatMoney(priced.monthly)} /> {plan.monthlyLine}
        </p>
        {showPerClassBar && (
          <div aria-hidden="true" className="relative mt-3 h-1.5 w-full rounded-full bg-foreground/10">
            <div
              className="absolute inset-y-0 left-0 w-full origin-left rounded-full"
              style={{
                background: "color-mix(in oklab, var(--color-chart-1) 80%, var(--color-foreground))",
                transform: `scaleX(${ratio})`,
                transition: reduced ? "none" : `transform ${barEasing.duration}ms ${barEasing.easing}`,
              }}
            />
            <span className="absolute -inset-y-1 left-1/2 w-px bg-foreground/40" />
          </div>
        )}
        <p className={cn("mt-2 text-xs font-medium", quiet)}>{versus}</p>
      </div>

      <div className="my-5 h-px bg-foreground/10" />

      <ul className="flex flex-col gap-2.5 text-sm">
        {plan.inclusions.map(item => (
          <li key={item} className="flex items-start gap-2.5">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
        <li className={cn("flex items-start gap-2.5", quiet)}>
          <Minus aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {plan.limit}
        </li>
      </ul>

      <div className="mt-auto pt-6">
        <a
          href={plan.cta.href}
          aria-describedby={headingId}
          className={cn(
            "inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/50",
            isBest
              ? "border-transparent bg-primary text-primary-foreground hover:bg-primary/85"
              : "border-border bg-background/70 hover:bg-muted"
          )}
        >
          {plan.cta.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Colour fields behind the glass                                                              */
/* ------------------------------------------------------------------------------------------ */

/*
  Four large fields from the chart tokens drift behind the row, each wider than a card and across
  card edges, so the frost always has colour to soften. A field is one gradient, a solid core and
  a soft rim, with no edge or word to compete with the card text: a first build with hard class
  tiles and a giant timetable line read as clutter in a blind comparison. Colours are written out
  in full because Tailwind keeps a theme variable only when it finds its name in the source.
*/
const fields = [
  { colour: "var(--color-chart-1)", share: 70, x: -660, y: 120, width: 560, height: 420, dx: 90, dy: 40, seconds: 19, seed: 0.35 },
  { colour: "var(--color-chart-2)", share: 64, x: 180, y: 250, width: 560, height: 420, dx: -80, dy: -50, seconds: 23, seed: 0.6 },
  { colour: "var(--color-chart-3)", share: 46, x: -120, y: 2, width: 500, height: 330, dx: 70, dy: 40, seconds: 17, seed: 0.2 },
  { colour: "var(--color-chart-4)", share: 62, x: -330, y: 372, width: 460, height: 300, dx: -60, dy: -30, seconds: 21, seed: 0.8 },
]
/** Height of one band of fields; a tall phone list stacks bands, each mirrored. */
const BAND = 680

/** Each field is one Web Animations `transform` (alternate, ease-in-out), compositor only. */
function ColourFields({ speed, paused, bands, className }: { speed: number; paused: boolean; bands: number; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const run = useRef({ animations: [] as Animation[], onScreen: true })
  const live = useRef({ speed, paused })

  /** Plays, pauses and sets the rate from the latest options; never restarts a leg. */
  const apply = useRef(() => {
    const { animations, onScreen } = run.current
    const { speed: current, paused: stopped } = live.current
    for (const animation of animations) {
      if (stopped || current <= 0 || !onScreen) {
        animation.pause()
      } else {
        animation.updatePlaybackRate(current / 100)
        animation.play()
      }
    }
  }).current

  useLayoutEffect(() => {
    live.current = { speed, paused }
    apply()
  }, [speed, paused, apply])

  // Made once per set of fields, seeded before the first paint, cancelled on unmount: StrictMode's
  // second mount builds them again from the same seed rather than stacking a second set.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const animations = [...root.querySelectorAll<HTMLElement>("[data-field]")].map(element => {
      const field = fields[Number(element.dataset.field)]
      const mirror = element.dataset.mirror === "1" ? -1 : 1
      const duration = field.seconds * 1000
      const animation = element.animate([{ transform: "translate(0, 0)" }, { transform: `translate(${field.dx * mirror}px, ${field.dy}px)` }], {
        duration,
        iterations: Infinity,
        direction: "alternate",
        easing: "ease-in-out",
      })
      animation.currentTime = duration * field.seed
      return animation
    })
    run.current.animations = animations
    apply()
    return () => {
      animations.forEach(animation => animation.cancel())
      run.current.animations = []
    }
  }, [bands, apply])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(entries => {
      run.current.onScreen = entries.some(entry => entry.isIntersecting)
      apply()
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [apply])

  return (
    <div ref={rootRef} aria-hidden="true" className={cn("pointer-events-none absolute overflow-hidden", className)}>
      {Array.from({ length: Math.max(1, bands) }, (_, band) =>
        fields.map((field, index) => {
          const mirror = band % 2 === 1
          return (
            <div
              key={`${band}-${index}`}
              data-field={index}
              data-mirror={mirror ? "1" : "0"}
              className="absolute will-change-transform"
              style={{
                left: `calc(50% + ${mirror ? -field.x - field.width : field.x}px)`,
                top: band * BAND + field.y,
                width: field.width,
                height: field.height,
                background: `radial-gradient(closest-side, color-mix(in oklab, ${field.colour} ${field.share}%, var(--color-background)) 62%, transparent)`,
              }}
            />
          )
        })
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The depth row                                                                               */
/* ------------------------------------------------------------------------------------------ */

const PERSPECTIVE = 1100
const CARD_WIDTH = 264
/** How far a card tucks under the one in front: less than its padding, so no text is covered. */
const OVERLAP = 12
/** How far the deepest cards rise towards the horizon. */
const HORIZON = 250

type Layout = "list" | "wide"

const queries = new Map<string, MediaQueryList>()
function query(media: string) {
  let list = queries.get(media)
  if (!list) {
    list = window.matchMedia(media)
    queries.set(media, list)
  }
  return list
}
const subscribe = (notify: () => void) => {
  const lists = [query("(min-width: 1024px)")]
  lists.forEach(list => list.addEventListener("change", notify))
  return () => lists.forEach(list => list.removeEventListener("change", notify))
}
const readLayout = (): Layout => (query("(min-width: 1024px)").matches ? "wide" : "list")

type Slot = { x: number; y: number; scale: number }

/**
 * Where each rank sits, centred as a group: the front card on the right, each rank a step left
 * and back, tucked under its neighbour by OVERLAP px: only padding is ever covered, so a back card
 * reads as a complete, slightly receded card.
 */
function slotsFor(count: number, depthStep: number): Slot[] {
  const scales = Array.from({ length: count }, (_, index) => PERSPECTIVE / (PERSPECTIVE + depthStep * index))
  const centres: number[] = [0]
  for (let index = 1; index < count; index++) centres.push(centres[index - 1] - ((scales[index - 1] + scales[index]) * CARD_WIDTH) / 2 + OVERLAP)
  const left = centres[count - 1] - (scales[count - 1] * CARD_WIDTH) / 2
  const shift = -(left + CARD_WIDTH / 2) / 2
  return scales.map((scale, index) => ({ x: centres[index] + shift, y: -(1 - scale) * HORIZON, scale }))
}

type Motion = { stiffness: number; damping: number; stagger: number; glassBlur: number; glassOpacity: number }

function DepthCard({
  id,
  labelledBy,
  rank: position,
  slot,
  layout,
  options,
  reduced,
  onBringForward,
  children,
}: {
  id: string
  labelledBy: string
  rank: number
  slot: Slot
  layout: Layout
  options: Motion
  reduced: boolean
  onBringForward: (id: string) => void
  children: ReactNode
}) {
  const x = useMotionValue(slot.x)
  const y = useMotionValue(slot.y)
  const scale = useMotionValue(slot.scale)
  const opacity = useMotionValue(1)
  const sheen = useMotionValue(-1.2)
  const sheenX = useTransform(sheen, value => `${value * 100}%`)
  // Paint order follows depth continuously, so two cards trading places cross mid-flight.
  const zIndex = useTransform(scale, value => Math.round(value * 100))
  const running = useRef<AnimationPlaybackControls[]>([])
  const first = useRef(true)
  const lastRank = useRef(position)
  const pressedWhileBack = useRef(false)
  const isRow = layout !== "list"

  useLayoutEffect(() => {
    running.current.forEach(control => control.stop())
    running.current = []
    const target = isRow ? slot : { x: 0, y: 0, scale: 1 }
    const moved = lastRank.current !== position
    lastRank.current = position
    const jump = () => {
      x.jump(target.x)
      y.jump(target.y)
      scale.jump(target.scale)
    }
    if (first.current) {
      first.current = false
      jump()
      return
    }
    if (!moved && reduced) {
      jump()
      return
    }
    if (reduced) {
      // No travel: the card is already in place and fades in there over 0.2 s.
      jump()
      opacity.jump(0.4)
      running.current.push(animate(opacity, 1, { duration: 0.2, ease: [0.23, 1, 0.32, 1] }))
      return
    }
    opacity.jump(1)
    const spring = { type: "spring" as const, stiffness: options.stiffness, damping: options.damping, delay: moved ? (position * options.stagger) / 1000 : 0 }
    running.current.push(animate(x, target.x, spring), animate(y, target.y, spring), animate(scale, target.scale, spring))
    if (position === 0 && moved) {
      sheen.jump(-1.2)
      running.current.push(animate(sheen, 1.2, { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.12 }))
    }
  }, [isRow, position, slot.x, slot.y, slot.scale, reduced, options.stiffness, options.damping, options.stagger, x, y, scale, opacity, sheen])

  useEffect(() => () => running.current.forEach(control => control.stop()), [])

  return (
    <motion.article
      aria-labelledby={labelledBy}
      data-slot="plan-card"
      data-rank={position}
      layout={isRow ? false : "position"}
      transition={
        reduced
          ? { layout: { duration: 0 } }
          : { layout: { type: "spring", stiffness: options.stiffness, damping: options.damping, delay: (position * options.stagger) / 1000 } }
      }
      style={{
        x,
        y,
        scale,
        opacity,
        zIndex: isRow ? zIndex : undefined,
        background: `color-mix(in oklab, var(--color-background) ${Math.round(options.glassOpacity * 100)}%, transparent)`,
        backdropFilter: `blur(${options.glassBlur}px) saturate(1.8)`,
        WebkitBackdropFilter: `blur(${options.glassBlur}px) saturate(1.8)`,
      }}
      className={cn(
        "relative isolate rounded-2xl border border-border/60",
        isRow ? "col-start-1 row-start-1 w-66 self-stretch justify-self-center" : "w-full max-w-md justify-self-center md:max-w-none"
      )}
      onPointerDown={() => {
        pressedWhileBack.current = isRow && position !== 0
      }}
      onClickCapture={event => {
        // The first click on a back card brings it forward to read; it never fires the button
        // underneath, which the reader could not see properly yet.
        if (pressedWhileBack.current) {
          pressedWhileBack.current = false
          event.preventDefault()
          event.stopPropagation()
          onBringForward(id)
        }
      }}
      onFocus={() => {
        if (isRow && position !== 0) onBringForward(id)
      }}
    >
      {/* Drop shadow in foreground, the dark end only in light mode; in dark it would glow. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 rounded-2xl shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--color-foreground)_45%,transparent)] dark:opacity-0" />
      {/* Glass: a lit top edge and a soft highlight falling from the top left. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-2xl bg-[linear-gradient(160deg,color-mix(in_oklab,var(--color-background)_55%,transparent),transparent_45%)] shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--color-background)_80%,transparent)]" />
      {/* In dark mode the background is the dark end, so the rim is drawn in foreground. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-2xl opacity-0 shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--color-foreground)_22%,transparent)] dark:opacity-100" />
      {/* The sheen: one sweep when this card arrives at the front. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-2xl">
        <motion.div className="absolute inset-y-0 -left-1/2 w-[200%]" style={{ x: sheenX }}>
          <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_38%,color-mix(in_oklab,var(--color-background)_75%,transparent)_50%,transparent_62%)] dark:opacity-0" />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_40%,color-mix(in_oklab,var(--color-foreground)_14%,transparent)_50%,transparent_60%)] opacity-0 dark:opacity-100" />
        </motion.div>
      </div>
      {children}
    </motion.article>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Component                                                                                   */
/* ------------------------------------------------------------------------------------------ */

export type GlassMembershipPricingProps = {
  /** Reorder spring stiffness (damping stays at 30, near critical). */
  stiffness?: number
  /** Delay between cards, front first, in ms. */
  stagger?: number
  /** How far back each rank sits, in px of a 1100 px perspective. */
  depthStep?: number
  /** Timetable line speed in px a second (blocks at about a third). 0 holds it still. */
  driftSpeed?: number
  /** Frost blur in px. */
  glassBlur?: number
  /** Classes a week at first paint, 1 to 5. Three a week puts Unlimited in front. */
  startFrequency?: number
  showPerClassBar?: boolean
  headline?: string
  /** Ids of the pace options are `${idPrefix}-1` to `-5`. Unique per page. */
  idPrefix?: string
  className?: string
}

export default function GlassMembershipPricing({
  stiffness = 280,
  stagger = 40,
  depthStep = 60,
  driftSpeed = 100,
  glassBlur = 22,
  startFrequency = 3,
  showPerClassBar = true,
  headline = "Pay for the weeks you actually train.",
  idPrefix = "freq",
  className,
}: GlassMembershipPricingProps) {
  const layout = useSyncExternalStore(subscribe, readLayout, () => "wide" as Layout)
  const reduced = useReducedMotion() ?? false
  const [value, setValue] = useState(() => Math.min(Math.max(Math.round(startFrequency), 1), frequencies.length))
  const [forward, setForward] = useState<{ id: string; pace: number } | null>(null)
  const [paused, setPaused] = useState(false)
  // Empty until the visitor changes the pace: nothing is announced on load.
  const [announcement, setAnnouncement] = useState("")
  const headingId = useId()
  const cardPrefix = useId()

  // The demo's slider moves the starting pace live.
  const seenStart = useRef(startFrequency)
  useEffect(() => {
    if (seenStart.current === startFrequency) return
    seenStart.current = startFrequency
    setValue(Math.min(Math.max(Math.round(startFrequency), 1), frequencies.length))
  }, [startFrequency])

  // The switch answers at once; the cards and figures render from a deferred copy of the
  // pace, which React renders in small slices, so the click's frame stays short on a slow phone.
  const pace = useDeferredValue(value)
  const frequency = frequencies.find(entry => entry.value === pace) ?? frequencies[2]
  const ranking = rank(frequency)
  const forwardId = forward && forward.pace === pace ? forward.id : null
  const order = forwardId ? [forwardId, ...ranking.filter(id => id !== forwardId)] : ranking
  const slots = slotsFor(plans.length, Math.max(0, depthStep))
  const motionOptions: Motion = { stiffness: Math.max(1, stiffness), damping: 30, stagger: Math.max(0, stagger), glassBlur: Math.max(0, glassBlur), glassOpacity: 0.58 }

  const choose = (next: number) => {
    const chosen = frequencies.find(entry => entry.value === next)
    if (!chosen || next === value) return
    setValue(next)
    const winner = plans.find(plan => plan.id === rank(chosen)[0])
    if (!winner) return
    // One polite announcement per change of pace: the winner and its price per class.
    setAnnouncement(
      fill(copy.announce, {
        frequency: chosen.label,
        classes: chosen.classesPerMonth,
        plan: winner.name,
        price: formatMoney(quote(winner, chosen).perClass, "always"),
      })
    )
  }

  const bringForward = useCallback((id: string) => setForward({ id, pace }), [pace])

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("relative isolate w-full overflow-hidden bg-background py-24 text-foreground md:py-32", className)}>
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{copy.eyebrow}</p>
            <h2 id={headingId} className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              {headline}
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">{copy.lede}</p>
          </div>

          <div className="mt-8">
            <PaceSwitch value={value} onChange={choose} idPrefix={idPrefix} />
          </div>

          <div className="relative mt-10">
            <ColourFields
              speed={driftSpeed}
              paused={paused || reduced}
              bands={layout === "list" ? 4 : 1}
              className={cn("left-1/2 w-screen -translate-x-1/2", layout === "list" ? "inset-y-0" : "-top-24 h-[680px]")}
            />
            {/* When focus leaves the cards the row goes back to the ranking: a card brought forward
                by Tab was brought forward to be read, not chosen. */}
            <div
              className={cn("relative", layout === "list" ? "grid gap-4 md:grid-cols-2" : "grid pt-2")}
              onBlur={event => {
                const next = event.relatedTarget
                if (!(next instanceof Node) || !event.currentTarget.contains(next)) setForward(null)
              }}
            >
              {/* The wide row keeps the plans' own DOM order (only transforms move, so focus never moves);
                  the list renders in ranked order, so Tab and a screen reader read it top to bottom. */}
              {(layout === "list" ? order.flatMap(id => plans.filter(plan => plan.id === id)) : plans).map(plan => {
                const position = order.indexOf(plan.id)
                const cardHeadingId = `${cardPrefix}-${plan.id}`
                return (
                  <DepthCard
                    key={plan.id}
                    id={plan.id}
                    labelledBy={cardHeadingId}
                    rank={position}
                    slot={slots[position]}
                    layout={layout}
                    options={motionOptions}
                    reduced={reduced}
                    onBringForward={bringForward}
                  >
                    <PlanCard plan={plan} frequency={frequency} rank={ranking.indexOf(plan.id)} headingId={cardHeadingId} showPerClassBar={showPerClassBar} />
                  </DepthCard>
                )
              })}
            </div>
          </div>

          <div className="relative mt-6 flex items-center justify-center gap-2">
            <p className="text-pretty text-center text-sm text-muted-foreground">{copy.note}</p>
            {!reduced && driftSpeed > 0 && (
              <button
                type="button"
                aria-label={copy.pause}
                aria-pressed={paused}
                onClick={() => setPaused(state => !state)}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
              </button>
            )}
          </div>
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </MotionConfig>
  )
}
