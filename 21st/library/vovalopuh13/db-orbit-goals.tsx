"use client"
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Minus, Moon, Plus, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Goal { id: string; label: string; unit: string; goal: number; value: number; step: number; /** CSS var index 0-2 */ hue: 0 | 1 | 2; /** Past days' values, oldest first, not including today. Powers the trend sparkline and streak badge. */ history?: number[] }
export interface OrbitGoalsProps {
  goals?: Goal[]
  title?: string
  defaultTheme?: "light" | "dark" | "system"
  onChange?: (goals: Goal[]) => void
  className?: string
}

/* Decorative ring hues only — chrome (background/foreground/card/border/primary/muted/ring) comes from the
   ambient shadcn tokens so the component inherits the host's light/dark theme instead of a private palette. */
const CSS = `
.orb{--h0:#0092b8;--h1:#6a45e8;--h2:#c77a00}
.orb.dark{--h0:#22e1ff;--h1:#a78bff;--h2:#ffb830}
`
const G0: Goal[] = [
  { id: "move", label: "Move", unit: "min", goal: 45, value: 22, step: 5, hue: 0 },
  { id: "focus", label: "Deep focus", unit: "h", goal: 4, value: 2.5, step: 0.5, hue: 1 },
  { id: "learn", label: "Learn", unit: "pages", goal: 30, value: 12, step: 2, hue: 2 },
]
const SIZE = 320, C = SIZE / 2, SW = 24, RADII = [128, 98, 68]
const fmtN = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

function Spark({ values, goal, color }: { values: number[]; goal: number; color: string }) {
  if (values.length < 2) return null
  const w = 60, h = 20, max = Math.max(goal, ...values) * 1.05
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / max) * h}`).join(" ")
  const goalY = h - (goal / max) * h
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="shrink-0 overflow-visible">
      <line x1={0} y1={goalY} x2={w} y2={goalY} stroke="var(--border)" strokeWidth={1} strokeDasharray="2 2" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={w} cy={h - (values[values.length - 1] / max) * h} r={2.2} fill={color} />
    </svg>
  )
}

/** Consecutive trailing days (ending yesterday) where the goal was met. */
function streakOf(g: Goal) {
  const h = g.history ?? []
  let s = 0
  for (let i = h.length - 1; i >= 0; i--) { if (h[i] >= g.goal) s++; else break }
  return s
}

function Burst({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        return <motion.circle key={i} cx={x} cy={y} r={2.5} fill={color} initial={{ opacity: 1, cx: x, cy: y }} animate={{ opacity: 0, cx: x + Math.cos(a) * 26, cy: y + Math.sin(a) * 26 }} transition={{ duration: 0.7, ease: "easeOut" }} />
      })}
    </g>
  )
}

export function OrbitGoals({ goals: gp = G0, title = "Today's goals", defaultTheme = "system", onChange, className }: OrbitGoalsProps) {
  const reduce = useReducedMotion()
  const [theme, setTheme] = React.useState<"light" | "dark">(defaultTheme === "dark" ? "dark" : "light")
  React.useEffect(() => { if (defaultTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark") }, [defaultTheme])
  const [goals, setGoals] = React.useState(gp)
  const [active, setActive] = React.useState<string | null>(null)
  const [bursts, setBursts] = React.useState<{ id: string; k: number }[]>([])
  const [live, setLive] = React.useState("")
  const svgRef = React.useRef<SVGSVGElement>(null)
  const ref = React.useRef(goals); ref.current = goals

  const setVal = React.useCallback((id: string, raw: number) => {
    const g = ref.current.find((x) => x.id === id)!
    const v = Math.max(0, Math.min(g.goal * 2, Math.round(raw / g.step) * g.step))
    if (v === g.value) return
    if (g.value < g.goal && v >= g.goal) { setBursts((b) => [...b, { id, k: Date.now() }]); setTimeout(() => setBursts((b) => b.slice(1)), 800); setLive(`${g.label} goal reached`) }
    const next = ref.current.map((x) => (x.id === id ? { ...x, value: v } : x))
    setGoals(next); onChange?.(next)
  }, [onChange])

  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current!, rect = svg.getBoundingClientRect(), k = SIZE / rect.width
    const pt = (ev: { clientX: number; clientY: number }) => ({ x: (ev.clientX - rect.left) * k - C, y: (ev.clientY - rect.top) * k - C })
    const p = pt(e), r = Math.hypot(p.x, p.y)
    let idx = -1, best = 1e9
    RADII.forEach((rr, i) => { const d = Math.abs(rr - r); if (d < best) { best = d; idx = i } })
    if (best > SW * 0.8 || idx >= goals.length) return
    const id = goals[idx].id
    setActive(id)
    svg.setPointerCapture(e.pointerId)
    let prev = ref.current[idx].value / ref.current[idx].goal
    const apply = (ev: { clientX: number; clientY: number }) => {
      const q = pt(ev)
      const th = (Math.atan2(q.x, -q.y) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2)
      const f = Math.max(0, Math.min(2, th + Math.round(prev - th)))
      prev = f; setVal(id, f * ref.current[idx].goal)
    }
    apply(e)
    const move = (m: PointerEvent) => apply(m)
    const up = () => { svg.removeEventListener("pointermove", move); svg.removeEventListener("pointerup", up); setActive(null) }
    svg.addEventListener("pointermove", move); svg.addEventListener("pointerup", up)
  }

  const onKey = (e: React.KeyboardEvent, g: Goal) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0
    if (d) { e.preventDefault(); setVal(g.id, g.value + d * g.step); return }
    if (e.key === "Home") { e.preventDefault(); setVal(g.id, 0) } else if (e.key === "End") { e.preventDefault(); setVal(g.id, g.goal) }
  }
  const total = goals.reduce((s, g) => s + Math.min(1, g.value / g.goal), 0) / goals.length
  const closed = goals.filter((g) => g.value >= g.goal).length
  const bestStreak = Math.max(0, ...goals.map(streakOf))

  return (
    <div className={cn("orb relative w-full max-w-[820px] overflow-hidden rounded-3xl border border-border bg-background p-6 text-foreground shadow-xl", theme === "dark" && "dark", className)}>
      <style>{CSS}</style>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {bestStreak >= 2 && <p className="mt-0.5 text-xs text-muted-foreground">🔥 Best streak: {bestStreak} days in a row</p>}
        </div>
        <button aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="grid h-11 w-11 place-items-center rounded-full border border-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
      </div>
      <div className="flex flex-col items-center gap-8 md:flex-row">
        <div className="relative shrink-0" style={{ width: SIZE, height: SIZE, maxWidth: "100%" }}>
          <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full touch-none select-none" onPointerDown={down} role="group" aria-label="Goal rings. Drag around a ring to set its value.">
            <defs>{[0, 1, 2].map((h) => <filter key={h} id={`orb-glow-${h}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" /></filter>)}</defs>
            {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; return <line key={i} x1={C + Math.sin(a) * 152} y1={C - Math.cos(a) * 152} x2={C + Math.sin(a) * (i % 5 ? 155 : 158)} y2={C - Math.cos(a) * (i % 5 ? 155 : 158)} stroke="var(--border)" strokeWidth={1.2} /> })}
            {goals.map((g, i) => {
              const r = RADII[i], circ = 2 * Math.PI * r, f = g.value / g.goal, lap1 = Math.min(1, f), lap2 = Math.max(0, Math.min(1, f - 1))
              const a = lap1 * Math.PI * 2 + (lap2 > 0 ? lap2 * Math.PI * 2 : 0)
              const cx = C + Math.sin(a) * r, cy = C - Math.cos(a) * r
              const col = `var(--h${g.hue})`
              const ang = f * Math.PI * 2
              return (
                <g key={g.id} role="slider" tabIndex={0} aria-label={`${g.label} goal`} aria-valuemin={0} aria-valuemax={g.goal * 2} aria-valuenow={g.value} aria-valuetext={`${fmtN(g.value)} of ${fmtN(g.goal)} ${g.unit}`} onKeyDown={(e) => onKey(e, g)} className="outline-none [&:focus-visible_.track]:stroke-[var(--ring)]">
                  <circle className="track" cx={C} cy={C} r={r} fill="none" stroke="var(--muted)" strokeWidth={SW} />
                  <motion.circle cx={C} cy={C} r={r} fill="none" stroke={col} strokeWidth={SW} strokeLinecap="round" strokeDasharray={circ} initial={false} animate={{ strokeDashoffset: circ * (1 - lap1) }} transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 140, damping: 22 }} transform={`rotate(-90 ${C} ${C})`} style={{ filter: active === g.id || f >= 1 ? `drop-shadow(0 0 6px ${col})` : "none" }} />
                  {lap2 > 0 && <motion.circle cx={C} cy={C} r={r} fill="none" stroke="var(--background)" strokeOpacity={0.55} strokeWidth={SW * 0.38} strokeLinecap="round" strokeDasharray={circ} initial={false} animate={{ strokeDashoffset: circ * (1 - lap2) }} transition={{ type: "spring", stiffness: 140, damping: 22 }} transform={`rotate(-90 ${C} ${C})`} />}
                  {g.value > 0 && <motion.circle r={SW / 2 - 4} fill="var(--background)" stroke={col} strokeWidth={3} initial={false} animate={{ cx, cy, scale: active === g.id ? 1.25 : 1 }} transition={{ type: "spring", stiffness: 260, damping: 26 }} />}
                  <AnimatePresence>{bursts.filter((b) => b.id === g.id).map((b) => <Burst key={b.k} x={C} y={C - r} color={col} />)}</AnimatePresence>
                  <title>{g.label}</title>
                </g>
              )
            })}
            <text x={C} y={C - 6} textAnchor="middle" className="fill-foreground text-[34px] font-semibold tabular-nums">{Math.round(total * 100)}%</text>
            <text x={C} y={C + 16} textAnchor="middle" className="fill-muted-foreground text-[11px] uppercase tracking-[0.14em]">{closed} of {goals.length} closed</text>
          </svg>
        </div>
        <ul className="m-0 w-full flex-1 space-y-3 p-0">
          {goals.map((g) => (
            <li key={g.id} className={cn("flex list-none items-center gap-3 rounded-2xl border bg-card p-3 transition-colors", active === g.id ? "border-[var(--ring)]" : "border-border")}>
              <span className="h-10 w-1.5 rounded-full" style={{ background: `var(--h${g.hue})`, boxShadow: g.value >= g.goal ? `0 0 10px var(--h${g.hue})` : "none" }} />
              <div className="flex-1">
                <p className="text-sm font-medium">{g.label}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  <AnimatePresence mode="popLayout" initial={false}><motion.span key={g.value} className="inline-block" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.15 }}>{fmtN(g.value)}</motion.span></AnimatePresence> / {fmtN(g.goal)} {g.unit}
                  {g.value > g.goal && <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground">+{Math.round((g.value / g.goal - 1) * 100)}% extra</span>}
                </p>
                {(g.history?.length ?? 0) > 0 && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <Spark values={[...(g.history ?? []), g.value]} goal={g.goal} color={`var(--h${g.hue})`} />
                    {streakOf(g) >= 2 && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">🔥 {streakOf(g)}d streak</span>}
                  </div>
                )}
              </div>
              <button aria-label={`Decrease ${g.label}`} onClick={() => setVal(g.id, g.value - g.step)} className="grid h-11 w-11 place-items-center rounded-full bg-muted outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring"><Minus size={16} /></button>
              <button aria-label={`Increase ${g.label}`} onClick={() => setVal(g.id, g.value + g.step)} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring"><Plus size={16} /></button>
            </li>
          ))}
        </ul>
      </div>
      <div className="sr-only" role="status" aria-live="polite">{live}</div>
    </div>
  )
}
