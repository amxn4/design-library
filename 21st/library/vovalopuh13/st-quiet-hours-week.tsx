"use client"
import * as React from "react"
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion"
import { BellOff, Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

/** 7 rows (Mon..Sun) of 24 booleans. true = quiet. */
export type Week = boolean[][]
export interface QuietHoursWeekProps {
  value?: Week; defaultValue?: Week; onChange?: (w: Week) => void
  /** Mark this cell as "now" (day 0 = Monday, hour 0..23). Defaults to the current time. */
  now?: { day: number; hour: number }
  theme?: "light" | "dark"; title?: string; className?: string
}
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const empty = (): Week => Array.from({ length: 7 }, () => Array(24).fill(false))
const range = (w: Week, f: (d: number, h: number) => boolean) => w.map((row, d) => row.map((_, h) => f(d, h)))
const PRESETS: { id: string; label: string; make: () => Week }[] = [
  { id: "nights", label: "Nights", make: () => range(empty(), (_, h) => h >= 22 || h < 7) },
  { id: "weekends", label: "Weekends", make: () => range(empty(), (d) => d >= 5) },
  { id: "focus", label: "Work focus", make: () => range(empty(), (d, h) => d < 5 && ((h >= 9 && h < 12) || (h >= 14 && h < 16))) },
  { id: "clear", label: "Clear", make: empty },
]

function useScheme(forced?: "light" | "dark") {
  const [s, set] = React.useState<"light" | "dark">(forced ?? "light")
  React.useEffect(() => {
    if (forced) { set(forced); return }
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const f = () => set(mq.matches ? "dark" : "light"); f()
    mq.addEventListener("change", f); return () => mq.removeEventListener("change", f)
  }, [forced])
  return [s, () => set((x) => (x === "dark" ? "light" : "dark"))] as const
}
function ThemeToggle({ scheme, onToggle }: { scheme: string; onToggle: () => void }) {
  const dark = scheme === "dark"
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark theme" onClick={onToggle}
      className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={scheme} initial={{ rotate: -80, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 80, opacity: 0, scale: 0.6 }} transition={{ duration: 0.2 }}>
          {dark ? <Moon className="size-5" aria-hidden /> : <Sun className="size-5" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
function Count({ n }: { n: number }) {
  const mv = useMotionValue(n); const [t, setT] = React.useState(n)
  useMotionValueEvent(mv, "change", (v) => setT(Math.round(v)))
  React.useEffect(() => { const c = animate(mv, n, { duration: 0.4 }); return () => c.stop() }, [n, mv])
  return <span className="tabular-nums">{t}</span>
}

export function QuietHoursWeek({ value, defaultValue, onChange, now, theme, title = "Quiet hours", className }: QuietHoursWeekProps) {
  const reduce = useReducedMotion()
  const [scheme, toggle] = useScheme(theme)
  const [inner, setInner] = React.useState<Week>(defaultValue ?? PRESETS[0].make())
  const week = value ?? inner
  const [focus, setFocus] = React.useState<[number, number]>([0, 0])
  const drag = React.useRef<{ on: boolean; val: boolean; anchor: [number, number]; base: Week } | null>(null)
  const [wave, setWave] = React.useState(0)
  const nowC = React.useMemo(() => now ?? (() => { const d = new Date(); return { day: (d.getDay() + 6) % 7, hour: d.getHours() } })(), [now])
  const push = (w: Week) => { if (!value) setInner(w); onChange?.(w) }
  const total = week.reduce((s, r) => s + r.filter(Boolean).length, 0)

  const cellAt = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-d]") as HTMLElement | null
    return el ? ([Number(el.dataset.d), Number(el.dataset.h)] as [number, number]) : null
  }
  const paint = (a: [number, number], b: [number, number]) => {
    const st = drag.current!, w = st.base.map((r) => r.slice())
    for (let d = Math.min(a[0], b[0]); d <= Math.max(a[0], b[0]); d++) for (let h = Math.min(a[1], b[1]); h <= Math.max(a[1], b[1]); h++) w[d][h] = st.val
    push(w)
  }
  const down = (e: React.PointerEvent) => {
    const c = cellAt(e); if (!c) return
    e.currentTarget.setPointerCapture(e.pointerId); setFocus(c)
    drag.current = { on: true, val: !week[c[0]][c[1]], anchor: c, base: week }; paint(c, c)
  }
  const move = (e: React.PointerEvent) => { if (!drag.current?.on) return; const c = cellAt(e); if (c) { setFocus(c); paint(drag.current.anchor, c) } }
  const up = () => { if (drag.current) drag.current.on = false }
  const key = (e: React.KeyboardEvent) => {
    const [d, h] = focus
    const mv: Record<string, [number, number]> = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }
    if (mv[e.key]) { e.preventDefault(); const n: [number, number] = [Math.max(0, Math.min(6, d + mv[e.key][0])), Math.max(0, Math.min(23, h + mv[e.key][1]))]; setFocus(n); requestAnimationFrame(() => document.getElementById(`qh-${n[0]}-${n[1]}`)?.focus()) }
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); const w = week.map((r) => r.slice()); w[d][h] = !w[d][h]; push(w) }
  }
  const toggleDay = (d: number) => { const all = week[d].every(Boolean); push(week.map((r, i) => (i === d ? Array(24).fill(!all) : r))) }
  const preset = (p: (typeof PRESETS)[number]) => { setWave((x) => x + 1); push(p.make()) }
  const mirror = () => { const w = week.map((r, i) => (i < 5 ? week[0].slice() : r)); setWave((x) => x + 1); push(w) }
  const status = React.useMemo(() => {
    const cur = week[nowC.day][nowC.hour]
    for (let i = 1; i <= 168; i++) {
      const idx = (nowC.day * 24 + nowC.hour + i) % 168
      const d = Math.floor(idx / 24), h = idx % 24
      if (week[d][h] !== cur) return { quiet: cur, until: `${FULL[d]} ${String(h).padStart(2, "0")}:00` }
    }
    return { quiet: cur, until: null }
  }, [week, nowC])

  return (
    <section data-theme="st-quiet-hours-week" className={cn(scheme === "dark" && "dark", "grid min-h-[100dvh] w-full place-items-center bg-background p-4 text-foreground transition-colors duration-500", className)}>
      <div className="w-full max-w-[680px] rounded-3xl border border-border bg-card p-5 shadow-[0_24px_60px_-30px_rgba(162,28,175,0.5)] sm:p-6">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div><h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><BellOff className="size-5 text-primary" aria-hidden />{title}</h2>
            <p className="text-sm text-muted-foreground">Drag across the week to paint quiet hours. Start on a painted cell to erase.</p></div>
          {!theme && <ThemeToggle scheme={scheme} onToggle={toggle} />}
        </header>
        <div className={cn("mb-3 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium", status.quiet ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")} aria-live="polite">
          <BellOff className="size-4 shrink-0" aria-hidden />
          <span>{status.quiet ? "Quiet right now" : "Active right now"}{status.until ? ` — ${status.quiet ? "ends" : "quiet starts"} ${status.until}` : status.quiet ? ", quiet all week" : ", never quiet this week"}</span>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => <button key={p.id} type="button" onClick={() => preset(p)} className="min-h-11 rounded-full border border-border px-4 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">{p.label}</button>)}
          <button type="button" onClick={mirror} className="min-h-11 rounded-full border border-border px-4 text-sm font-medium text-primary outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">Copy Monday to weekdays</button>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "44px 1fr 44px" }}>
          <span />
          <div className="grid grid-cols-24 text-[10px] text-muted-foreground" style={{ gridTemplateColumns: "repeat(24,minmax(0,1fr))" }} aria-hidden>
            {Array.from({ length: 24 }, (_, h) => <span key={h} className="text-center">{h % 6 === 0 ? String(h).padStart(2, "0") : ""}</span>)}
          </div>
          <span />
          <div className="flex flex-col gap-1">{DAYS.map((d, i) => <button key={d} type="button" onClick={() => toggleDay(i)} aria-label={`Toggle all of ${FULL[i]}`} className="h-11 rounded-lg text-left text-xs font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">{d}</button>)}</div>
          <div role="grid" aria-label="Quiet hours by day and hour" aria-multiselectable className="flex touch-none select-none flex-col gap-1" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
            {week.map((row, d) => (
              <div role="row" key={d} className="grid gap-[3px]" style={{ gridTemplateColumns: "repeat(24,minmax(0,1fr))" }}>
                {row.map((on, h) => {
                  const isNow = nowC.day === d && nowC.hour === h
                  return (
                    <motion.div key={h} id={`qh-${d}-${h}`} role="gridcell" aria-selected={on} aria-label={`${FULL[d]} ${String(h).padStart(2, "0")}:00 ${on ? "quiet" : "active"}`}
                      tabIndex={focus[0] === d && focus[1] === h ? 0 : -1} data-d={d} data-h={h}
                      animate={reduce ? undefined : { scale: on ? [1.35, 1] : 1 }} transition={{ type: "spring", stiffness: 600, damping: 18, delay: reduce ? 0 : ((wave > 0 ? 0 : 0) + (h * 0.006)) }}
                      className={cn("relative h-11 cursor-pointer rounded-[5px] outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring", on ? "bg-primary" : "bg-muted hover:bg-border", isNow && "ring-2 ring-foreground ring-offset-1 ring-offset-card")}
                      style={on ? { boxShadow: "0 0 12px -3px var(--primary)" } : undefined} />)
                })}
              </div>))}
          </div>
          <div className="flex flex-col gap-1">{week.map((r, d) => <span key={d} className="grid h-11 place-items-center text-xs tabular-nums text-muted-foreground">{r.filter(Boolean).length}h</span>)}</div>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-muted px-4 py-3" aria-live="polite">
          <span className="text-sm text-muted-foreground">Quiet time per week</span>
          <span className="text-lg font-semibold"><Count n={total} /> <span className="text-sm font-normal text-muted-foreground">of 168 h ({Math.round((total / 168) * 100)}%)</span></span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Keyboard: arrow keys move, Space toggles an hour. Ringed cell is now.</p>
      </div>
    </section>
  )
}
