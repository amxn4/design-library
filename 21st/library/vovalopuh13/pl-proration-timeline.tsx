"use client"
import * as React from "react"
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { ArrowRight, Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BillingPlan { id: string; name: string; /** Price for a full cycle. */ price: number }
export interface PlanProrationTimelineProps {
  current: BillingPlan
  targets: BillingPlan[]
  /** Days in the billing cycle. */
  cycleDays?: number
  defaultDay?: number
  currency?: string
  /** "light" | "dark" forces a theme; omit to follow prefers-color-scheme. */
  theme?: "light" | "dark"
  onConfirm?: (targetId: string, day: number, dueToday: number) => void
  className?: string
}

function useTheme(forced?: "light" | "dark") {
  const [dark, setDark] = React.useState(forced === "dark")
  React.useEffect(() => {
    if (forced) { setDark(forced === "dark"); return }
    const m = window.matchMedia("(prefers-color-scheme: dark)")
    setDark(m.matches)
    const h = (e: MediaQueryListEvent) => setDark(e.matches)
    m.addEventListener("change", h)
    return () => m.removeEventListener("change", h)
  }, [forced])
  return [dark, setDark] as const
}
function Num({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const reduce = useReducedMotion()
  const mv = useSpring(value, { stiffness: 150, damping: 20 })
  React.useEffect(() => { mv.set(value) }, [value, mv])
  const text = useTransform(mv, (v) => format(v))
  if (reduce) return <span className={cn("tabular-nums", className)}>{format(value)}</span>
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>
}

export function PlanProrationTimeline({ current, targets, cycleDays = 30, defaultDay = 12, currency = "$", theme, onConfirm, className }: PlanProrationTimelineProps) {
  const [dark, setDark] = useTheme(theme)
  const reduce = useReducedMotion()
  const [day, setDay] = React.useState(defaultDay)
  const [tid, setTid] = React.useState(targets[0].id)
  const target = targets.find((t) => t.id === tid)!
  const left = cycleDays - day
  const credit = (current.price * left) / cycleDays
  const charge = (target.price * left) / cycleDays
  const due = charge - credit
  const maxP = Math.max(current.price, ...targets.map((t) => t.price))
  const sd = useSpring(day, { stiffness: reduce ? 1000 : 220, damping: reduce ? 100 : 26 })
  React.useEffect(() => { sd.set(day) }, [day, sd])
  const pct = useTransform(sd, (v) => (v / cycleDays) * 100)
  const usedW = useMotionTemplate`${pct}%`
  const restW = useTransform(pct, (p) => `${100 - p}%`)
  const markL = useMotionTemplate`${pct}%`
  const hA = 30 + (current.price / maxP) * 40, hB = 30 + (target.price / maxP) * 40
  const box = React.useRef<HTMLDivElement>(null)
  const fromX = (cx: number) => { const r = box.current!.getBoundingClientRect(); setDay(Math.round(Math.min(1, Math.max(0, (cx - r.left) / r.width)) * (cycleDays - 1))) }
  const m = (n: number) => `${currency}${n.toFixed(2)}`
  return (
    <div className={cn("w-full max-w-[680px]", dark && "dark", className)}>
      <section className="rounded-3xl border border-border bg-background p-4 text-foreground shadow-xl sm:p-6" aria-label="Upgrade proration preview">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-muted px-3 py-2 text-sm font-bold">{current.name}</span>
            <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
            <div role="radiogroup" aria-label="Upgrade to" className="flex gap-1 rounded-full bg-muted p-1">
              {targets.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={t.id === tid} onClick={() => setTid(t.id)} className={cn("relative min-h-11 rounded-full px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring", t.id === tid ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {t.id === tid && <motion.span layoutId="pl-pt-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                  <span className="relative">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
          <button type="button" aria-pressed={dark} aria-label="Toggle dark theme" onClick={() => setDark(!dark)} className="grid size-11 place-items-center rounded-full border border-border bg-card focus-visible:outline-2 focus-visible:outline-ring">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button>
        </header>

        <div className="mt-5 rounded-2xl border border-border bg-card p-4">
          <div ref={box} className="relative touch-none select-none" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromX(e.clientX) }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromX(e.clientX) }}>
            {/* current plan lane */}
            <div className="relative overflow-hidden rounded-xl bg-muted" style={{ height: hA, transition: "height .5s cubic-bezier(.3,1.4,.5,1)" }}>
              <motion.div className="absolute inset-y-0 left-0 bg-primary" style={{ width: usedW }} />
              <motion.div className="absolute inset-y-0 right-0" style={{ width: restW, backgroundImage: "repeating-linear-gradient(135deg, var(--accent) 0 6px, transparent 6px 14px)", opacity: 0.6, animation: reduce ? undefined : "plstripe 1.4s linear infinite" }} />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-primary-foreground">{current.name} · used</span>
            </div>
            <div className="relative mt-2 overflow-hidden rounded-xl" style={{ height: hB, transition: "height .5s cubic-bezier(.3,1.4,.5,1)" }}>
              <div className="absolute inset-0 rounded-xl border border-dashed border-border" />
              <motion.div className="absolute inset-y-0 right-0 flex items-center justify-end overflow-hidden rounded-xl bg-accent px-3" style={{ width: restW }}>
                <span className="whitespace-nowrap text-xs font-bold text-accent-foreground">{target.name} · {left}d left</span>
              </motion.div>
            </div>
            <div className="mt-1 flex justify-between text-[11px] font-semibold text-muted-foreground">{[1, 8, 15, 22, cycleDays].map((d) => <span key={d}>Day {d}</span>)}</div>
            <motion.div className="pointer-events-none absolute -top-1 bottom-4 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: markL }} />
            <motion.div role="slider" tabIndex={0} aria-label="Upgrade day" aria-valuemin={0} aria-valuemax={cycleDays - 1} aria-valuenow={day} aria-valuetext={`Day ${day + 1} of ${cycleDays}`} style={{ left: markL, top: -16 }}
              onKeyDown={(e) => { if (e.key === "ArrowRight") setDay((d) => Math.min(cycleDays - 1, d + 1)); if (e.key === "ArrowLeft") setDay((d) => Math.max(0, d - 1)) }}
              className="absolute grid h-11 min-w-11 -translate-x-1/2 cursor-ew-resize place-items-center rounded-full bg-foreground px-3 text-xs font-black text-background shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Day {day + 1}</motion.div>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1.2fr] items-center gap-2 text-center">
          <div className="rounded-xl bg-muted p-3"><dt className="text-xs font-semibold text-muted-foreground">Unused credit</dt><dd className="text-lg font-black tabular-nums"><Num value={credit} format={(n) => "-" + m(n)} /></dd></div>
          <span className="text-xl font-black text-muted-foreground" aria-hidden>+</span>
          <div className="rounded-xl bg-muted p-3"><dt className="text-xs font-semibold text-muted-foreground">{target.name}, {left} days</dt><dd className="text-lg font-black tabular-nums"><Num value={charge} format={m} /></dd></div>
          <span className="text-xl font-black text-muted-foreground" aria-hidden>=</span>
          <div className="rounded-xl bg-primary p-3 text-primary-foreground"><dt className="text-xs font-semibold opacity-80">Due today</dt><dd className="text-2xl font-black tabular-nums" aria-live="polite"><Num value={due} format={m} /></dd></div>
        </dl>
        {targets.length > 1 && (
          <div className="mt-3" role="group" aria-label="Compare upgrade options">
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Compare upgrade options</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {targets.map((t) => {
                const tDue = (t.price * left) / cycleDays - credit
                const selected = t.id === tid
                return (
                  <button key={t.id} type="button" onClick={() => setTid(t.id)} aria-pressed={selected}
                    className={cn("min-h-11 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", selected ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/50")}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{t.name}</span>
                      {selected && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">Selected</span>}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{m(t.price)}/cycle</span>
                    <span className="mt-1 block text-sm font-black tabular-nums">{tDue >= 0 ? `Due ${m(tDue)}` : `Refund ${m(Math.abs(tDue))}`}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Next invoice on Day {cycleDays + 1}: <span className="font-bold text-foreground">{m(target.price)}</span></p>
          <button type="button" onClick={() => onConfirm?.(target.id, day + 1, due)} className="min-h-11 rounded-full bg-foreground px-6 text-sm font-bold text-background transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Upgrade to {target.name}</button>
        </div>
        <style>{`@keyframes plstripe{to{background-position:28px 0}}`}</style>
      </section>
    </div>
  )
}
