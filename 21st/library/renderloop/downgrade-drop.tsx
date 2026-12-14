"use client"

import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react"
import * as React from "react"

/**
 * full: the higher plan, every plate sits in its slot. dropping: plates come loose and fall.
 * dropped: the lower plan, the plates lie in a stack under the card. returning: they fly back.
 */
type Phase = "full" | "dropping" | "dropped" | "returning"
type Pose = "seated" | "falling" | "landed" | "rising"

const defaultCopy = {
  group: "Plan",
  full: "Billed monthly. Cancel any time.",
  dropped: "{count} {plan} features left behind. Pick any one to stay on {plan}.",
  choose: "Choose {plan}",
  keep: "Keep {feature}, switch back to {plan}",
}

export interface DowngradeDropPlan {
  /** Name on the switch, such as "Pro". */
  name: string
  /** Price as it is shown, such as "$24". */
  price: string
  /** One short line under the price. */
  note?: string
  /** Words on the button while this plan is picked. */
  action?: string
}

export interface DowngradeDropFeature {
  /** The feature as the higher plan has it. */
  label: string
  /** What the lower plan gets instead. Leave it out when both plans have the feature. */
  instead?: string
}

export interface DowngradeDropProps {
  /** The lower plan first, then the higher plan. */
  plans: [DowngradeDropPlan, DowngradeDropPlan]
  /** Every line on the card. Lines with `instead` fall off on the lower plan. */
  features: DowngradeDropFeature[]
  /** The picked plan: 0 is the lower plan, 1 the higher. */
  value?: 0 | 1
  /** The plan picked at the start, when `value` is not set. */
  defaultValue?: 0 | 1
  onValueChange?: (value: 0 | 1) => void
  /** Called when the button on the card is pressed. */
  onAction?: (value: 0 | 1) => void
  /** Words after the price. */
  period?: string
  /** Color of the plates that fall. Any CSS color. */
  plate?: string
  /** Color of the words on a plate. */
  plateText?: string
  /** How fast things fall. 1 is normal. */
  gravity?: number
  /** Replace any of the words. {count}, {plan} and {feature} are filled in. */
  copy?: Partial<typeof defaultCopy>
  className?: string
}

const GRAVITY = 2700
const GAP = 3
/** Where each plate comes to rest on the stack: sideways shift in px and tilt in degrees. The first lies flat. */
const REST = [
  [0, 0],
  [-7, -0.9],
  [6, 0.8],
  [-3, -0.6],
]
const TILT = [4, -3.4, 3, -4.2]
const SETTLE = [0.16, 1, 0.3, 1] as const
const fall = (t: number) => t * t
const good = "var(--success, var(--chart-2, var(--color-primary)))"
const ink = (alpha: number) => `oklch(0 0 0 / ${alpha})`
/** The lit top edge and the darker side of a plate, so it reads as a slab with some thickness. */
const slab = "inset 0 1px 0 oklch(1 0 0 / 0.55), 0 2px 0 color-mix(in oklab, var(--plate) 70%, oklch(0 0 0))"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function Check({ plus }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        initial={false}
        animate={{ d: plus ? "M8 3.5l0 9M3.5 8l9 0" : "M3.5 8.5l3 3M6.5 11.5l6 -7" }}
        transition={{ duration: 0.18 }}
      />
    </svg>
  )
}

export function DowngradeDrop({
  plans,
  features,
  value: given,
  defaultValue = 1,
  onValueChange,
  onAction,
  period = "/month",
  plate = "var(--color-primary)",
  plateText = "var(--color-primary-foreground)",
  gravity = 1,
  copy: words,
  className = "",
}: DowngradeDropProps) {
  const copy = { ...defaultCopy, ...words }
  const reduced = useReducedMotion()
  const [inner, setInner] = React.useState<0 | 1>(defaultValue)
  const value = given ?? inner
  const loose = features.map((f, i) => (f.instead ? i : -1)).filter((i) => i >= 0)
  const count = loose.length

  const [poses, setPoses] = React.useState<Pose[]>(() => loose.map(() => (value === 1 ? "seated" : "landed")))
  const [geom, setGeom] = React.useState<{ base: number[]; h: number; top: number } | null>(null)
  const [seats, setSeats] = React.useState<number[]>(() => loose.map(() => 0))
  /** Distance from one plate of the stack to the next. Less than a full step when the screen is too short for the whole stack. */
  const [tight, setTight] = React.useState<number | null>(null)
  if (poses.length !== count) {
    setPoses(loose.map(() => (value === 1 ? "seated" : "landed")))
    setSeats(loose.map(() => 0))
  }
  const root = React.useRef<HTMLDivElement>(null)
  const [card, shake] = useAnimate<HTMLDivElement>()
  const zone = React.useRef<HTMLDivElement>(null)
  const probe = React.useRef<HTMLSpanElement>(null)
  const slots = React.useRef<(HTMLLIElement | null)[]>([])
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const first = React.useRef<number | undefined>(undefined)
  const last = React.useRef(value)
  const live = React.useRef(poses)
  live.current = poses
  const id = React.useId()

  const pose = (k: number, to: Pose) => setPoses((p) => p.map((was, i) => (i === k ? to : was)))
  const later = (seconds: number, run: () => void) => timers.current.push(setTimeout(run, seconds * 1000))
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  React.useEffect(() => stop, [])

  const measure = React.useCallback(() => {
    const z = zone.current
    const c = card.current
    if (!z || !c) return
    // Offsets, not screen rectangles, so a zoomed or scaled page still gives the right distances.
    const top = z.offsetTop
    const base = slots.current.slice(0, count).map((el) => (el ? top - (c.offsetTop + c.clientTop + el.offsetTop) : 0))
    const h = slots.current[0]?.offsetHeight ?? 40
    setGeom((g) => (g && g.h === h && g.top === top && g.base.join() === base.join() ? g : { base, h, top }))
  }, [count])
  React.useLayoutEffect(() => {
    measure()
    const watch = new ResizeObserver(measure)
    if (root.current) watch.observe(root.current)
    return () => watch.disconnect()
  }, [measure])

  const h = geom?.h ?? 40
  const step = Math.min(h + GAP, tight ?? h + GAP)
  const landed = poses.filter((p) => p === "landed").length
  /** The plate on top of the stack. It is the one stop for the Tab key, because every plate does the same thing. */
  const top = poses.lastIndexOf("landed")
  const room = landed ? (landed - 1) * step + h : 0
  const phase: Phase =
    value === 1 ? (poses.every((p) => p === "seated") ? "full" : "returning") : poses.every((p) => p === "landed") ? "dropped" : "dropping"

  /** Seconds a plate needs to fall from its slot to the top of the stack. */
  const air = (k: number) => Math.sqrt((2 * Math.max(40, (geom?.base[k] ?? 200) - step)) / (GRAVITY * gravity)) + 0.07

  /**
   * Make room for the stack without losing the plan switch: scroll only as far as the switch allows,
   * and if the screen is still too short, let the plates overlap so the whole stack stays in view.
   * Returns the distance from one plate of the stack to the next.
   */
  const fit = () => {
    const z = zone.current
    const group = card.current?.firstElementChild
    if (!z || !group || !geom) return h + GAP
    const full = (count - 1) * (h + GAP) + h
    // The page must be long enough to scroll before the stack has made it longer.
    if (probe.current) probe.current.style.top = `${geom.top + full + 10}px`
    let box: HTMLElement | null = z.parentElement
    while (box && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement
    const frame = box?.getBoundingClientRect()
    const screen = window.visualViewport?.height ?? window.innerHeight
    const viewTop = Math.max(0, frame?.top ?? 0)
    const viewBottom = Math.min(screen, frame?.bottom ?? screen)
    // On a zoomed or scaled page, screen pixels and layout pixels differ.
    const scale = z.getBoundingClientRect().width / z.offsetWidth || 1
    const start = z.getBoundingClientRect().top
    const need = start + (full + 10) * scale - viewBottom
    const spare = group.getBoundingClientRect().top - viewTop - 10
    const by = Math.max(0, Math.min(need, spare))
    // If the scroller still cannot go that far, push the probe down until it can.
    const el = box ?? document.documentElement
    const short = (box ? box.scrollTop : window.scrollY) + by + (box ? box.clientHeight : window.innerHeight) - el.scrollHeight
    if (by > 0 && short > 0 && probe.current) probe.current.style.top = `${geom.top + full + 10 + short / scale + 1}px`
    // An exact place, not a distance: a second tap must not add to a scroll that is still running.
    if (by > 0) (box ?? window).scrollTo({ top: (box ? box.scrollTop : window.scrollY) + by, behavior: reduced ? "auto" : "smooth" })
    const space = (viewBottom - 10 - (start - by)) / scale
    return count > 1 && space < full ? Math.max(16, (space - h) / (count - 1)) : h + GAP
  }

  const drop = () => {
    stop()
    const order = live.current.map((p, k) => (p === "seated" || p === "rising" ? k : -1)).filter((k) => k >= 0)
    const pitch = fit()
    setTight(pitch)
    if (reduced) return setPoses((p) => p.map(() => "landed"))
    shake(card.current, { x: [0, -7, 6, -4, 2, 0] }, { duration: 0.32, ease: "easeOut" })
    const time = (k: number) => Math.sqrt((2 * Math.max(40, (geom?.base[k] ?? 200) - pitch)) / (GRAVITY * gravity)) + 0.07
    let release = 0.3
    let land = 0
    order.forEach((k, i) => {
      if (i) release = Math.max(release + 0.07, land + 0.15 - time(k))
      land = release + time(k)
      later(release, () => pose(k, "falling"))
    })
  }

  const lift = () => {
    stop()
    if (probe.current) probe.current.style.top = "0px"
    const order = live.current.map((p, k) => (p === "landed" || p === "falling" ? k : -1)).filter((k) => k >= 0).reverse()
    if (reduced) return setPoses((p) => p.map(() => "seated"))
    const lead = first.current
    if (lead !== undefined && order.includes(lead)) order.unshift(...order.splice(order.indexOf(lead), 1))
    order.forEach((k, i) => later(i * 0.085, () => pose(k, "rising")))
  }

  React.useEffect(() => {
    if (last.current === value) return
    last.current = value
    if (value === 0) drop()
    else lift()
    first.current = undefined
  })

  const pick = (next: 0 | 1, lead?: number) => {
    if (next === value) return
    first.current = lead
    setInner(next)
    onValueChange?.(next)
  }

  const done = (k: number) => {
    const now = live.current[k]
    if (now === "falling") pose(k, "landed")
    if (now === "rising") {
      pose(k, "seated")
      setSeats((s) => s.map((n, i) => (i === k ? n + 1 : n)))
    }
  }

  const fill = (text: string, feature = "") =>
    text.replace("{count}", String(count)).replaceAll("{plan}", plans[1].name).replace("{feature}", feature)
  const plan = plans[value]
  const off = reduced ? { duration: 0 } : undefined

  return (
    <div
      ref={root}
      data-phase={phase}
      className={`relative isolate w-full max-w-[25rem] text-left [overflow-anchor:none] ${className}`}
      style={{ "--plate": plate, "--plate-text": plateText } as React.CSSProperties}
    >
      <motion.div
        ref={card}
        className="@container relative rounded-3xl border border-border bg-card bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--color-foreground)_5%,transparent),transparent_42%)] p-4 text-card-foreground shadow-[0_1px_0_0_color-mix(in_oklab,var(--color-foreground)_9%,transparent)_inset,0_24px_48px_-24px_oklch(0_0_0/0.45)]"
      >
        <div role="radiogroup" aria-label={copy.group} className="relative grid grid-cols-2 rounded-2xl bg-background/70 p-1 shadow-[inset_0_1px_3px_oklch(0_0_0/0.35),inset_0_0_0_1px_var(--color-border)]">
          {plans.map((p, i) => (
            <button
              key={p.name}
              type="button"
              role="radio"
              aria-checked={value === i}
              tabIndex={value === i ? 0 : -1}
              onClick={() => pick(i as 0 | 1)}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return
                e.preventDefault()
                pick(value === 0 ? 1 : 0)
                const group = e.currentTarget.parentElement
                requestAnimationFrame(() => group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
              }}
              className={`relative z-10 h-11 rounded-xl text-sm font-medium transition-colors duration-200 ${focus} ${
                value === i ? "text-secondary-foreground" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              {value === i && (
                <motion.span
                  layoutId={`${id}thumb`}
                  className="absolute inset-0 -z-10 rounded-xl bg-secondary shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-foreground)_12%,transparent),0_0_0_1px_var(--color-border),0_2px_4px_oklch(0_0_0/0.35)]"
                  transition={off ?? { type: "spring", stiffness: 520, damping: 38 }}
                />
              )}
              {p.name}
            </button>
          ))}
        </div>

        <div className="mt-4 px-1.5 [@media(max-height:700px)]:mt-3">
          <p className="flex items-end gap-1.5" aria-live="polite">
            <span className="grid h-12 overflow-y-clip text-5xl leading-none font-semibold tracking-[-0.035em] tabular-nums">
              <AnimatePresence initial={false} custom={value}>
                <motion.span
                  key={plan.price}
                  className="[grid-area:1/1] h-12 leading-[3rem]"
                  custom={value}
                  variants={{
                    enter: (to: number) => ({ y: to === 0 ? "-105%" : "105%" }),
                    rest: { y: 0 },
                    exit: (to: number) => ({ y: to === 0 ? "105%" : "-105%" }),
                  }}
                  initial="enter"
                  animate="rest"
                  exit="exit"
                  transition={off ?? { duration: 0.4, ease: SETTLE }}
                >
                  {plan.price}
                </motion.span>
              </AnimatePresence>
            </span>
            <motion.span layout="position" transition={off ?? { duration: 0.3, ease: SETTLE }} className="pb-1.5 text-sm text-muted-foreground">
              {period}
            </motion.span>
          </p>
          {plan.note && <p className="mt-2 text-sm text-muted-foreground [@media(max-height:700px)]:hidden">{plan.note}</p>}
        </div>

        <ul className="mt-4 grid gap-1.5 [@media(max-height:700px)]:mt-3">
          {features.map((f) => {
            const k = f.instead ? loose.indexOf(features.indexOf(f)) : -1
            if (k < 0)
              return (
                <li key={f.label} className="flex h-10 items-center gap-3 px-3 text-sm [@media(max-height:700px)]:h-9">
                  <svg viewBox="0 0 16 16" className="size-[1.125rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: good }} aria-hidden="true">
                    <circle cx="8" cy="8" r="6.25" />
                    <path d="M5.4 8.3l1.8 1.8 3.5-4" />
                  </svg>
                  {f.label}
                </li>
              )
            const now = poses[k]
            const above = poses.filter((p, i) => p === "landed" && i > k).length
            const [dx, rest] = REST[k % REST.length]
            const y = (geom?.base[k] ?? 0) + above * step
            const away = now !== "seated"
            return (
              <li
                key={f.label}
                ref={(el) => {
                  slots.current[k] = el
                }}
                className="relative h-10 rounded-xl bg-background/70 shadow-[inset_0_1px_3px_oklch(0_0_0/0.35),inset_0_0_0_1px_var(--color-border)] [@media(max-height:700px)]:h-9"
              >
                <motion.span
                  aria-hidden={!away}
                  className="flex h-full items-center gap-3 px-3 text-sm text-muted-foreground"
                  initial={false}
                  animate={{ opacity: away ? 1 : 0 }}
                  transition={off ?? { duration: 0.25, delay: away ? 0.1 : 0 }}
                >
                  <svg viewBox="0 0 16 16" className="size-[1.125rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.25" />
                    <path d="M5.5 8h5" />
                  </svg>
                  <span className="truncate">{f.instead}</span>
                </motion.span>
                <motion.div
                  data-plate={now}
                  role={now === "landed" ? "button" : undefined}
                  aria-label={now === "landed" ? fill(copy.keep, f.label) : undefined}
                  tabIndex={now === "landed" && k === top ? 0 : undefined}
                  onClick={() => now === "landed" && pick(1, k)}
                  onKeyDown={(e) => {
                    if (now !== "landed" || (e.key !== "Enter" && e.key !== " ")) return
                    e.preventDefault()
                    pick(1, k)
                  }}
                  className={`absolute inset-0 flex items-center gap-3 rounded-xl bg-(--plate) px-3 text-sm font-medium text-(--plate-text) select-none before:absolute before:inset-x-0 before:-inset-y-1 ${focus} ${
                    now === "landed" ? "cursor-pointer active:brightness-95" : ""
                  } ${geom || now === "seated" ? "" : "invisible"}`}
                  style={{ zIndex: now === "seated" ? 1 : now === "falling" ? 40 - k : now === "landed" ? 20 + k : 50 }}
                  initial={false}
                  animate={
                    now === "seated"
                      ? { x: 0, y: 0, rotate: 0, scale: 1, boxShadow: `${slab}, 0 3px 2px ${ink(0.3)}, 0 6px 10px -4px ${ink(0.45)}` }
                      : now === "falling"
                        ? {
                            x: [null, 0, dx],
                            y: [null, -3, y - step],
                            rotate: [null, TILT[k % TILT.length] * 0.2, TILT[k % TILT.length]],
                            scale: [null, 1.025, 1],
                            boxShadow: `${slab}, 0 4px 4px ${ink(0.3)}, 0 24px 30px -12px ${ink(0.6)}`,
                          }
                        : now === "landed"
                          ? { x: dx, y, rotate: rest, scale: 1, boxShadow: `${slab}, 0 3px 2px ${ink(0.35)}, 0 10px 14px -8px ${ink(0.55)}` }
                          : {
                              x: [null, dx + (k % 2 ? -18 : 18), 0],
                              y: 0,
                              rotate: [null, k % 2 ? -3 : 3, 0],
                              scale: [null, 1.03, 1],
                              boxShadow: `${slab}, 0 4px 4px ${ink(0.3)}, 0 24px 30px -12px ${ink(0.6)}`,
                            }
                  }
                  transition={
                    reduced || !geom
                      ? { duration: 0 }
                      : now === "falling"
                        ? { duration: air(k), times: [0, 0.07 / air(k), 1], ease: ["easeOut", fall] }
                        : now === "landed"
                          ? { duration: 0.36, ease: SETTLE }
                          : now === "rising"
                            ? { duration: 0.46, ease: [0.3, 0, 0.12, 1] }
                            : { duration: 0.2 }
                  }
                  whileHover={now === "landed" ? { scale: 1.015 } : undefined}
                  onAnimationComplete={() => done(k)}
                >
                  <motion.span
                    key={seats[k]}
                    className="grid size-[1.125rem] shrink-0 place-items-center rounded-full bg-(--plate-text)"
                    style={{ color: now === "landed" || now === "falling" ? "var(--plate)" : good }}
                    initial={seats[k] ? { scale: 1.5, boxShadow: `0 0 0 0px ${good}` } : false}
                    animate={{ scale: 1, boxShadow: `0 0 0 5px color-mix(in oklab, ${good} 0%, transparent)` }}
                    transition={{ duration: 0.45, ease: SETTLE }}
                  >
                    <Check plus={now === "landed"} />
                  </motion.span>
                  <span className="min-w-0 flex-1 truncate">{f.label}</span>
                  <span className="rounded-md border border-current/25 px-1.5 py-0.5 text-[0.6875rem] leading-none font-semibold opacity-75 @max-[19.5rem]:hidden">{plans[1].name}</span>
                </motion.div>
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          onClick={() => onAction?.(value)}
          className={`mt-4 h-11 w-full [@media(max-height:700px)]:mt-3 rounded-xl border border-input bg-secondary text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent/70 ${focus}`}
        >
          {plan.action ?? copy.choose.replace("{plan}", plan.name)}
        </button>
      </motion.div>

      <motion.div ref={zone} aria-hidden="true" className="mt-3" initial={false} animate={{ height: room }} transition={reduced || !geom ? { duration: 0 } : { duration: 0.36, ease: SETTLE }} />
      <p data-slot="floor" aria-live="polite" className="border-t border-border pt-3 text-center text-[0.8125rem] text-pretty text-foreground/70">
        {value === 0 && landed ? fill(copy.dropped) : copy.full}
      </p>
      <span ref={probe} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 size-px" />
    </div>
  )
}

export default DowngradeDrop
