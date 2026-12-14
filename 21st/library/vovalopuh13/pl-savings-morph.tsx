"use client"
import * as React from "react"
import { AnimatePresence, animate, motion, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { Moon, Sparkles, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export interface CostModel { id: string; label: string; /** Monthly cost for a usage amount. */ cost: (usage: number) => number }
export interface PlanSavingsMorphProps {
  /** Monthly cost of your plan for a usage amount. */
  planCost: (usage: number, annual: boolean) => number
  planName: string
  alternatives: CostModel[]
  maxUsage?: number
  defaultUsage?: number
  usageLabel?: string
  currency?: string
  /** "light" | "dark" forces a theme; omit to follow prefers-color-scheme. */
  theme?: "light" | "dark"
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
  const mv = useSpring(value, { stiffness: 120, damping: 20 })
  React.useEffect(() => { mv.set(value) }, [value, mv])
  const text = useTransform(mv, (v) => format(v))
  if (reduce) return <span className={cn("tabular-nums", className)}>{format(value)}</span>
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>
}

const W = 600, H = 260, PAD = { l: 8, r: 8, t: 14, b: 22 }, N = 48
const lerp = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t)

export function PlanSavingsMorph({ planCost, planName, alternatives, maxUsage = 500, defaultUsage = 260, usageLabel = "k requests", currency = "$", theme, className }: PlanSavingsMorphProps) {
  const [dark, setDark] = useTheme(theme)
  const reduce = useReducedMotion()
  const [altId, setAltId] = React.useState(alternatives[0].id)
  const [annual, setAnnual] = React.useState(false)
  const [usage, setUsage] = React.useState(defaultUsage)
  const alt = alternatives.find((a) => a.id === altId)!
  const yMax = React.useMemo(() => Math.max(...alternatives.map((a) => a.cost(maxUsage)), planCost(maxUsage, false)) * 1.08, [alternatives, planCost, maxUsage])
  const sample = React.useCallback((f: (u: number) => number) => Array.from({ length: N + 1 }, (_, i) => f((i / N) * maxUsage)), [maxUsage])
  const target = React.useMemo(() => ({ other: sample(alt.cost), plan: sample((u) => planCost(u, annual)) }), [alt, annual, planCost, sample])
  const [shown, setShown] = React.useState(target)
  const cur = React.useRef(target)
  React.useEffect(() => {
    const from = cur.current
    const c = animate(0, 1, { duration: reduce ? 0 : 0.8, ease: [0.3, 1.3, 0.5, 1], onUpdate: (t) => { const n = { other: lerp(from.other, target.other, t), plan: lerp(from.plan, target.plan, t) }; cur.current = n; setShown(n) }, onComplete: () => { cur.current = target; setShown(target) } })
    return () => c.stop()
  }, [target, reduce])
  const X = (i: number) => PAD.l + (i / N) * (W - PAD.l - PAD.r)
  const Y = (v: number) => H - PAD.b - (v / yMax) * (H - PAD.t - PAD.b)
  const line = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ")
  const top = shown.other.map((o, i) => Math.max(o, shown.plan[i]))
  const gap = `${line(shown.plan)} ${top.map((v, i) => `L${X(N - i).toFixed(1)} ${Y(top[N - i]).toFixed(1)}`).join(" ")} Z`
  const monthly = alt.cost(usage) - planCost(usage, annual)
  const yearly = monthly * 12
  let breakEven: number | null = null
  for (let i = 1; i <= N; i++) { const d0 = target.other[i - 1] - target.plan[i - 1], d1 = target.other[i] - target.plan[i]; if (d0 < 0 && d1 >= 0) { breakEven = ((i - 1 + -d0 / (d1 - d0)) / N) * maxUsage; break } }
  const mx = PAD.l + (usage / maxUsage) * (W - PAD.l - PAD.r)
  const box = React.useRef<HTMLDivElement>(null)
  const setFromX = (cx: number) => { const r = box.current!.getBoundingClientRect(); setUsage(Math.round(Math.min(1, Math.max(0, (cx - r.left) / r.width)) * maxUsage)) }
  const positive = yearly >= 0
  const prevPos = React.useRef(positive)
  const [burst, setBurst] = React.useState(0)
  React.useEffect(() => { if (positive && !prevPos.current && !reduce) setBurst((b) => b + 1); prevPos.current = positive }, [positive, reduce])
  const money = (n: number) => `${n < 0 ? "-" : ""}${currency}${Math.abs(Math.round(n)).toLocaleString("en-US")}`

  return (
    <div className={cn("w-full max-w-[680px]", dark && "dark", className)}>
      <section className="rounded-3xl border border-border bg-background p-4 text-foreground shadow-xl sm:p-6" aria-label="Savings calculator">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Compare against" className="flex gap-1 rounded-full bg-muted p-1">
            {alternatives.map((a) => (
              <button key={a.id} type="button" role="radio" aria-checked={a.id === altId} onClick={() => setAltId(a.id)} className={cn("relative min-h-11 rounded-full px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring", a.id === altId ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                {a.id === altId && <motion.span layoutId="pl-sm-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span className="relative">{a.label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" role="switch" aria-checked={annual} onClick={() => setAnnual(!annual)} className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring">
              <span className={cn("relative h-6 w-11 rounded-full transition-colors", annual ? "bg-primary" : "bg-muted")}><motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("absolute top-0.5 size-5 rounded-full bg-card shadow", annual ? "right-0.5" : "left-0.5")} /></span>
              Annual
            </button>
            <button type="button" aria-pressed={dark} aria-label="Toggle dark theme" onClick={() => setDark(!dark)} className="grid size-11 place-items-center rounded-full border border-border bg-card focus-visible:outline-2 focus-visible:outline-ring">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button>
          </div>
        </header>

        <div className="relative mt-5 overflow-hidden rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{positive ? "You keep" : "You pay"} per year</p>
          <p className={cn("flex items-center gap-2 text-5xl font-black tracking-tight", positive ? "text-primary" : "text-foreground")} aria-live="polite">
            <Num value={Math.abs(yearly)} format={(n) => money(n)} />
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">{positive ? "saved" : "extra"} on {planName}</span>
          </p>
          <div ref={box} className="relative mt-3 touch-none select-none" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setFromX(e.clientX) }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromX(e.clientX) }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Monthly cost of ${planName} against ${alt.label}`}>
              {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={PAD.l} x2={W - PAD.r} y1={Y(yMax * f)} y2={Y(yMax * f)} stroke="var(--border)" strokeDasharray="3 5" />)}
              <path d={gap} fill="var(--accent)" fillOpacity={dark ? 0.85 : 0.6} />
              <path d={line(shown.other)} fill="none" stroke="var(--muted-foreground)" strokeWidth={2.5} strokeDasharray="7 6" strokeLinecap="round" />
              <path d={line(shown.plan)} fill="none" stroke="var(--primary)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 6px color-mix(in srgb, var(--primary) 55%, transparent))" }} />
              {breakEven !== null && <g><line x1={PAD.l + (breakEven / maxUsage) * (W - PAD.l - PAD.r)} x2={PAD.l + (breakEven / maxUsage) * (W - PAD.l - PAD.r)} y1={PAD.t} y2={H - PAD.b} stroke="var(--foreground)" strokeOpacity={0.35} strokeDasharray="2 4" /><text x={PAD.l + (breakEven / maxUsage) * (W - PAD.l - PAD.r) + 6} y={PAD.t + 10} fontSize={12} fontWeight={700} fill="var(--foreground)">break-even {Math.round(breakEven)}</text></g>}
              <motion.line animate={{ x1: mx, x2: mx }} transition={{ type: "spring", stiffness: 260, damping: 26 }} y1={PAD.t} y2={H - PAD.b} stroke="var(--primary)" strokeWidth={2} />
              <motion.circle animate={{ cx: mx, cy: Y(planCost(usage, annual)) }} transition={{ type: "spring", stiffness: 260, damping: 26 }} r={7} fill="var(--primary)" stroke="var(--card)" strokeWidth={3} />
              <motion.circle animate={{ cx: mx, cy: Y(alt.cost(usage)) }} transition={{ type: "spring", stiffness: 260, damping: 26 }} r={6} fill="var(--card)" stroke="var(--muted-foreground)" strokeWidth={3} />
              <text x={PAD.l} y={H - 4} fontSize={11} fill="var(--muted-foreground)">0</text>
              <text x={W - PAD.r} y={H - 4} fontSize={11} fill="var(--muted-foreground)" textAnchor="end">{maxUsage} {usageLabel}</text>
            </svg>
            <div role="slider" tabIndex={0} aria-label={`Monthly usage in ${usageLabel}`} aria-valuemin={0} aria-valuemax={maxUsage} aria-valuenow={usage} aria-valuetext={`${usage} ${usageLabel}`} className="absolute inset-0 cursor-ew-resize rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
              onKeyDown={(e) => { const st = e.shiftKey ? 50 : 10; if (e.key === "ArrowLeft" || e.key === "ArrowDown") setUsage((u) => Math.max(0, u - st)); if (e.key === "ArrowRight" || e.key === "ArrowUp") setUsage((u) => Math.min(maxUsage, u + st)) }} />
            <AnimatePresence>{burst > 0 && <Burst key={burst} left={`${(mx / W) * 100}%`} top={`${(Y(planCost(usage, annual)) / H) * 100}%`} />}</AnimatePresence>
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[["Usage", `${usage} ${usageLabel}`], [planName, `${currency}${Math.round(planCost(usage, annual))}/mo`], [alt.label, `${currency}${Math.round(alt.cost(usage))}/mo`]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted px-2 py-2"><dt className="truncate text-xs font-semibold text-muted-foreground">{k}</dt><dd className="text-sm font-bold tabular-nums">{v}</dd></div>
            ))}
          </dl>
          {alternatives.length > 1 && (
            <div className="mt-3" role="group" aria-label="Compare all alternatives at this usage">
              <p className="mb-1.5 text-xs font-semibold text-muted-foreground">All alternatives at this usage</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {alternatives.map((a) => {
                  const y = (a.cost(usage) - planCost(usage, annual)) * 12
                  const pos = y >= 0
                  const selected = a.id === altId
                  return (
                    <button key={a.id} type="button" onClick={() => setAltId(a.id)} aria-pressed={selected}
                      className={cn("flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", selected ? "border-primary bg-primary/10" : "border-border bg-muted hover:border-primary/50")}>
                      <span className="text-sm font-semibold">{a.label}</span>
                      <span className={cn("text-sm font-bold tabular-nums", pos ? "text-primary" : "text-foreground")}>{pos ? "saves" : "costs"} {money(Math.abs(y))}/yr</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" />Drag the chart or use arrow keys. The yellow area is where {planName} is cheaper.</p>
      </section>
    </div>
  )
}

function Burst({ left, top }: { left: string; top: string }) {
  const dots = React.useMemo(() => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const r = 40 + (i % 3) * 22; return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: 5 + (i % 4) * 2 } }), [])
  return (
    <div className="pointer-events-none absolute" style={{ left, top }} aria-hidden>
      {dots.map((d, i) => <motion.span key={i} className="absolute rounded-full bg-accent" style={{ width: d.s, height: d.s, marginLeft: -d.s / 2, marginTop: -d.s / 2 }} initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: d.x, y: d.y, opacity: 0, scale: 0.3 }} transition={{ duration: 0.9, ease: "easeOut" }} />)}
    </div>
  )
}
