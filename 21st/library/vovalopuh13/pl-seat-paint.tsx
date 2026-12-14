"use client"
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { Moon, Sun, User } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SeatTier { /** First seat count covered by this tier. */ from: number; /** Price per seat per month. */ price: number }
export interface PlanSeatPaintProps {
  tiers: SeatTier[]
  maxSeats?: number
  defaultSeats?: number
  columns?: number
  currency?: string
  /** "light" | "dark" forces a theme; omit to follow prefers-color-scheme. */
  theme?: "light" | "dark"
  onChange?: (seats: number, total: number) => void
  className?: string
}

const TIER_COLORS = ["var(--muted-foreground)", "var(--accent)", "color-mix(in srgb, var(--accent) 50%, var(--primary))", "var(--primary)"]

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
function Num({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion()
  const mv = useSpring(value, { stiffness: 140, damping: 20 })
  React.useEffect(() => { mv.set(value) }, [value, mv])
  const text = useTransform(mv, (v) => format(v))
  if (reduce) return <span className="tabular-nums">{format(value)}</span>
  return <motion.span className="tabular-nums">{text}</motion.span>
}

export function PlanSeatPaint({ tiers, maxSeats = 60, defaultSeats = 8, columns = 10, currency = "$", theme, onChange, className }: PlanSeatPaintProps) {
  const [dark, setDark] = useTheme(theme)
  const reduce = useReducedMotion()
  const sorted = React.useMemo(() => [...tiers].sort((a, b) => a.from - b.from), [tiers])
  const tierIdx = (n: number) => { let k = 0; sorted.forEach((t, i) => { if (n >= t.from) k = i }); return k }
  const priceFor = (n: number) => sorted[tierIdx(n)].price
  const [seats, setSeats] = React.useState(defaultSeats)
  const [focus, setFocus] = React.useState(defaultSeats)
  const [burst, setBurst] = React.useState(0)
  const prevTier = React.useRef(tierIdx(defaultSeats))
  const total = seats * priceFor(seats)
  const k = tierIdx(seats)
  React.useEffect(() => { onChange?.(seats, total); if (k > prevTier.current && !reduce) setBurst((b) => b + 1); prevTier.current = k }, [seats]) // eslint-disable-line react-hooks/exhaustive-deps
  const box = React.useRef<HTMLDivElement>(null)
  const rows = Math.ceil(maxSeats / columns)
  const fromPoint = (cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect()
    const c = Math.min(columns - 1, Math.max(0, Math.floor(((cx - r.left) / r.width) * columns)))
    const rw = Math.min(rows - 1, Math.max(0, Math.floor(((cy - r.top) / r.height) * rows)))
    const n = rw * columns + c + 1
    setFocus(n - 1); setSeats(Math.min(maxSeats, n))
  }
  // a smaller seat count that costs more than a larger one is the sweet spot to point out
  const cheaperAt = (() => { for (let n = seats + 1; n <= Math.min(maxSeats, seats + 30); n++) if (n * priceFor(n) < total) return n; return null })()
  const next = sorted[k + 1]
  return (
    <div className={cn("w-full max-w-[640px]", dark && "dark", className)}>
      <section className="rounded-3xl border border-border bg-background p-4 text-foreground shadow-xl sm:p-6" aria-label="Seat pricing">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Monthly total</p>
            <p className="text-6xl font-black leading-none tracking-tight text-primary" aria-live="polite">{currency}<Num value={total} format={(n) => Math.round(n).toLocaleString("en-US")} /></p>
            <p className="mt-2 text-sm text-muted-foreground"><span className="font-bold text-foreground tabular-nums">{seats}</span> {seats === 1 ? "seat" : "seats"} at <span className="font-bold text-foreground">{currency}{priceFor(seats)}</span> each{k > 0 && <span className="ml-1 text-xs line-through opacity-70">{currency}{sorted[0].price}</span>}</p>
          </div>
          <button type="button" aria-pressed={dark} aria-label="Toggle dark theme" onClick={() => setDark(!dark)} className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-card focus-visible:outline-2 focus-visible:outline-ring">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button>
        </header>

        <div className="relative mt-4 rounded-2xl border border-border bg-card p-3">
          <div ref={box} role="slider" tabIndex={0} aria-label="Number of seats" aria-valuemin={1} aria-valuemax={maxSeats} aria-valuenow={seats} aria-valuetext={`${seats} seats, ${currency}${total} per month`}
            className="relative grid cursor-crosshair touch-none select-none gap-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPoint(e.clientX, e.clientY) }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPoint(e.clientX, e.clientY) }}
            onKeyDown={(e) => { const st = e.shiftKey ? 5 : 1; if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setSeats((s) => Math.min(maxSeats, s + st)) } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setSeats((s) => Math.max(1, s - st)) } }}>
            {Array.from({ length: maxSeats }, (_, i) => {
              const on = i < seats, ti = tierIdx(i + 1), dist = Math.abs(i - focus)
              return (
                <motion.div key={i} aria-hidden className="grid aspect-square place-items-center rounded-xl border" initial={false}
                  animate={{ scale: on ? 1 : 0.82, y: on ? 0 : 2 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 16, delay: Math.min(dist, 14) * 0.012 }}
                  style={{ background: on ? TIER_COLORS[Math.min(ti, 3)] : "var(--muted)", borderColor: on ? "transparent" : "color-mix(in srgb, " + TIER_COLORS[Math.min(ti, 3)] + " 35%, transparent)", color: on ? "var(--background)" : "var(--muted-foreground)", boxShadow: on && i === seats - 1 ? "0 0 22px " + TIER_COLORS[Math.min(ti, 3)] : undefined }}>
                  <User className="size-[52%]" strokeWidth={2.4} />
                </motion.div>
              )
            })}
            <AnimatePresence>{burst > 0 && <Burst key={burst} />}</AnimatePresence>
          </div>
        </div>

        <ol className="mt-3 grid grid-cols-4 gap-1.5" aria-label="Volume tiers — pick one to jump to it">
          {sorted.map((t, i) => {
            const active = i === k
            return (
              <li key={t.from}>
                <button type="button" onClick={() => { const n = Math.min(maxSeats, t.from); setSeats(n); setFocus(n - 1) }} aria-pressed={active} aria-label={`Jump to ${t.from} seats, ${currency}${t.price} each`}
                  className={cn("flex min-h-11 w-full flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", active ? "border-transparent text-[color:var(--background)]" : "border-border bg-card text-muted-foreground hover:border-primary/50")}
                  style={active ? { background: TIER_COLORS[Math.min(i, 3)] } : undefined}>
                  <span className="text-[11px] font-semibold uppercase tracking-wide">{t.from}{sorted[i + 1] ? `-${sorted[i + 1].from - 1}` : "+"} seats</span>
                  <span className="text-base font-black">{currency}{t.price}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="min-h-6 text-sm text-muted-foreground" aria-live="polite">
            {cheaperAt ? <span><span className="font-bold text-primary">Sweet spot:</span> {cheaperAt} seats cost less than {seats}.</span> : next ? <span>{next.from - seats} more seats unlock {currency}{next.price} each.</span> : "Best rate unlocked."}
          </p>
          <button type="button" className="min-h-11 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Continue with {seats}</button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Drag across the seats or use arrow keys (Shift for 5).</p>
      </section>
    </div>
  )
}

function Burst() {
  const dots = React.useMemo(() => Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; const r = 70 + (i % 4) * 30; return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.6, s: 6 + (i % 3) * 3 } }), [])
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden>
      {dots.map((d, i) => <motion.span key={i} className="absolute rounded-full" style={{ width: d.s, height: d.s, background: i % 2 ? "var(--primary)" : "var(--accent)" }} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: d.x, y: d.y, opacity: 0, scale: 0.2 }} transition={{ duration: 1, ease: "easeOut" }} />)}
    </div>
  )
}
