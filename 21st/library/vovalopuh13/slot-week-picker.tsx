"use client"
import * as React from "react"
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { Ban, CalendarCheck, ChevronLeft, ChevronRight, Globe2, Hourglass, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Slot {
  /** ISO timestamp, any offset. */
  start: string
  /** Set this and the slot is shown as taken, with the reason on hover and focus. */
  unavailableReason?: string
}

export interface SlotWeekPickerProps {
  slots: Slot[]
  /** IANA zone used to display everything, e.g. "Europe/Berlin". Default: the visitor's zone. */
  timeZone?: string
  /** Length of one slot in minutes. Default 30. */
  slotMinutes?: number
  /** Slots that begin sooner than this are blocked with a reason. Default 2. */
  minNoticeHours?: number
  /** Override "now" (handy for tests and demos). */
  now?: Date | string
  title?: string
  onChange?: (slot: Slot | null) => void
  onConfirm?: (slot: Slot) => Promise<void> | void
  className?: string
}

const COLS = 3
const DAY = 86_400_000

const keyOf = (d: Date, tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d)
const addDays = (key: string, n: number) => keyOf(new Date(new Date(key + "T12:00:00Z").getTime() + n * DAY), "UTC")
const fmt = (d: Date, tz: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o }).format(d)
const timeLabel = (d: Date, tz: string) => fmt(d, tz, { hour: "numeric", minute: "2-digit" })

function until(ms: number) {
  const m = Math.max(0, Math.round(ms / 60000))
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return m % 60 ? `${h} h ${m % 60} min` : `${h} h`
  const d = Math.floor(h / 24)
  return h % 24 ? `${d} ${d === 1 ? "day" : "days"} ${h % 24} h` : `${d} ${d === 1 ? "day" : "days"}`
}

const GRADIENT = "linear-gradient(120deg,#5a49f0,#7c5cff 55%,#ff6b6b)"
const BURST = ["#6c5cff", "#8b7bff", "#22d3ee", "#ff6b6b", "#ffb4b4"]
const ACCENT_TEXT = "text-primary dark:text-[color-mix(in_oklab,var(--primary),white_45%)]"

/** Two blobs of the same colour that follow a target with different springs; the goo filter fuses them into liquid. */
function Liquid({ x, y, w, h, show, gid, radius = 12 }: { x: number; y: number; w: number; h: number; show: boolean; gid: string; radius?: number }) {
  const reduce = useReducedMotion()
  const fast = { stiffness: 420, damping: 24 }, slow = { stiffness: 110, damping: 15 }
  const ax = useSpring(x, reduce ? { duration: 0 } as never : fast), ay = useSpring(y, reduce ? { duration: 0 } as never : fast)
  const bx = useSpring(x, reduce ? { duration: 0 } as never : slow), by = useSpring(y, reduce ? { duration: 0 } as never : slow)
  React.useEffect(() => { ax.set(x); ay.set(y); bx.set(x); by.set(y) }, [x, y, ax, ay, bx, by])
  return (
    <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0" initial={false} animate={{ opacity: show ? 1 : 0 }} style={{ filter: reduce ? undefined : `url(#${gid})`, width: 0, height: 0 }}>
      {[[ax, ay, 1], [bx, by, 0.92]].map(([px, py, sc], i) => (
        <motion.span key={i} className="absolute block shadow-[0_8px_24px_-6px_rgba(108,92,255,0.8)]" style={{ x: px as never, y: py as never, width: w, height: h, borderRadius: radius, background: GRADIENT, scale: sc as number }} />
      ))}
    </motion.div>
  )
}

export function SlotWeekPicker({
  slots, timeZone, slotMinutes = 30, minNoticeHours = 2, now, title = "Pick a time", onChange, onConfirm, className,
}: SlotWeekPickerProps) {
  const reduce = useReducedMotion()
  const gid = React.useId().replace(/:/g, "")
  const tz = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  const base = React.useRef(now ? new Date(now).getTime() : Date.now())
  const [clock, setClock] = React.useState(base.current)
  React.useEffect(() => {
    const t0 = Date.now()
    const id = setInterval(() => setClock(base.current + (Date.now() - t0)), 20_000)
    return () => clearInterval(id)
  }, [])

  const todayKey = keyOf(new Date(clock), tz)
  const [week, setWeek] = React.useState(0)
  const [dayKey, setDayKey] = React.useState<string>(() => {
    const firstFree = slots.map((s) => s.start).sort().find((s) => new Date(s).getTime() > base.current + minNoticeHours * 3600_000 && !slots.find((x) => x.start === s)?.unavailableReason)
    return firstFree ? keyOf(new Date(firstFree), tz) : keyOf(new Date(base.current), tz)
  })
  const [picked, setPicked] = React.useState<string | null>(null)
  const [focusIdx, setFocusIdx] = React.useState(0)
  const [peek, setPeek] = React.useState<number | null>(null)
  const [status, setStatus] = React.useState<"idle" | "busy" | "done">("idle")
  const [bursts, setBursts] = React.useState<{ id: number; x: number; y: number }[]>([])
  const cells = React.useRef<(HTMLButtonElement | null)[]>([])
  const stripRef = React.useRef<HTMLDivElement>(null)
  const gridRef = React.useRef<HTMLDivElement>(null)
  const [stripW, setStripW] = React.useState(380)
  const [gridW, setGridW] = React.useState(380)
  React.useEffect(() => {
    const ro = new ResizeObserver(() => { setStripW(stripRef.current?.offsetWidth ?? 380); setGridW(gridRef.current?.offsetWidth ?? 380) })
    if (stripRef.current) ro.observe(stripRef.current); if (gridRef.current) ro.observe(gridRef.current)
    return () => ro.disconnect()
  })

  // card depth
  const mx = useMotionValue(0.5), my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [4, -4]), { stiffness: 120, damping: 18 }), ry = useSpring(useTransform(mx, [0, 1], [-5, 5]), { stiffness: 120, damping: 18 })
  const px = useMotionValue(-300), py = useMotionValue(-300)
  const glow = useMotionTemplate`radial-gradient(260px circle at ${px}px ${py}px, color-mix(in oklab, var(--primary) 18%, transparent), transparent 70%)`

  const all = React.useMemo(
    () => slots.map((s) => {
      const t = new Date(s.start), ms = t.getTime()
      const reason = ms <= clock ? "This time has already passed" : s.unavailableReason ?? (ms - clock < minNoticeHours * 3600_000 ? `Needs ${minNoticeHours} h notice` : undefined)
      return { ...s, date: t, key: keyOf(t, tz), reason }
    }).sort((a, b) => a.date.getTime() - b.date.getTime()),
    [slots, tz, clock, minNoticeHours],
  )

  const start = addDays(todayKey, week * 7)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const daySlots = all.filter((s) => s.key === dayKey)
  const sel = all.find((s) => s.start === picked && !s.reason)
  const selIdx = daySlots.findIndex((s) => s.start === picked && !s.reason)
  const dayIdx = days.indexOf(dayKey)

  const stripX = useMotionValue(0)
  const goWeek = (n: number) => {
    const w = Math.max(0, week + n)
    if (w === week) { animate(stripX, 0, { type: "spring", stiffness: 300, damping: 25 }); return }
    setWeek(w); setDayKey(addDays(todayKey, w * 7)); setFocusIdx(0)
    if (!reduce) { stripX.set(n * 90); animate(stripX, 0, { type: "spring", stiffness: 170, damping: 14 }) }
  }
  const choose = (i: number) => {
    const s = daySlots[i]
    if (!s || s.reason) return
    setPicked(s.start); setStatus("idle")
    onChange?.({ start: s.start, unavailableReason: s.unavailableReason })
    if (!reduce) {
      const cw = (gridW - 16) / 3, id = Date.now()
      setBursts((b) => [...b, { id, x: (i % 3) * (cw + 8) + cw / 2, y: Math.floor(i / 3) * 52 + 22 }])
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1100)
    }
  }
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = daySlots.length
    const move: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + 3, ArrowUp: i - 3, Home: 0, End: n - 1 }
    if (e.key in move) {
      e.preventDefault()
      const next = Math.min(n - 1, Math.max(0, move[e.key]))
      setFocusIdx(next); setPeek(next); cells.current[next]?.focus()
    } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); choose(i) }
  }
  const confirm = async () => {
    if (!sel || status === "busy") return
    setStatus("busy")
    try { await onConfirm?.({ start: sel.start, unavailableReason: sel.unavailableReason }); setStatus("done") } catch { setStatus("idle") }
  }

  const offset = fmt(new Date(clock), tz, { timeZoneName: "shortOffset" }).split(", ").pop()?.replace("GMT", "UTC")
  const range = `${fmt(new Date(days[0] + "T12:00:00Z"), "UTC", { month: "short", day: "numeric" })} to ${fmt(new Date(days[6] + "T12:00:00Z"), "UTC", { month: "short", day: "numeric" })}`
  const peeked = peek !== null ? daySlots[peek] : undefined
  const cellW = (gridW - 16) / 3
  const dayW = stripW / 7

  return (
    <div className={cn("relative w-full max-w-md", className)} style={{ perspective: 1100 }}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs><filter id={gid}><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" /></filter></defs>
      </svg>
      <motion.div aria-hidden className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-[conic-gradient(from_90deg,#6c5cff,#22d3ee,#ff6b6b,#6c5cff)] blur-2xl"
        animate={reduce ? { opacity: 0.25 } : { opacity: [0.2, 0.45, 0.2], rotate: [0, 6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
      <motion.section aria-label={title}
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - b.left) / b.width); my.set((e.clientY - b.top) / b.height); px.set(e.clientX - b.left); py.set(e.clientY - b.top) }}
        onPointerLeave={() => { mx.set(0.5); my.set(0.5) }}
        style={{ rotateX: reduce ? 0 : rx, rotateY: reduce ? 0 : ry, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, y: reduce ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 140, damping: 18 }}
        className="relative rounded-2xl border border-border bg-card p-5 text-foreground shadow-[0_40px_70px_-35px_rgba(50,35,150,0.5)]">
        {!reduce && <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl" style={{ background: glow }} />}
        <header className="relative mb-4 flex items-start justify-between gap-3" style={{ transform: "translateZ(20px)" }}>
          <div>
            <h2 className="text-lg font-semibold leading-tight">{title}</h2>
            <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">{range}</p>
          </div>
          <div className="flex gap-1.5">
            {[-1, 1].map((n) => (
              <motion.button key={n} type="button" onClick={() => goWeek(n)} disabled={n < 0 && week === 0} whileTap={reduce ? undefined : { scale: 0.88 }} whileHover={reduce ? undefined : { y: -2 }}
                aria-label={n < 0 ? "Previous week" : "Next week"}
                className="grid size-11 place-items-center rounded-xl border border-border bg-background outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-40">
                {n < 0 ? <ChevronLeft className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />}
              </motion.button>
            ))}
          </div>
        </header>

        {/* week strip: drag with momentum; the liquid pill follows the chosen day */}
        <div ref={stripRef} className="relative" style={{ transform: "translateZ(24px)" }}>
          <motion.div role="tablist" aria-label="Days" className="relative touch-pan-y" style={{ x: stripX }}
            drag={reduce ? false : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.5} dragTransition={{ bounceStiffness: 260, bounceDamping: 16 }}
            onDragEnd={(_, i) => { if (i.offset.x + i.velocity.x * 0.2 < -60) goWeek(1); else if (i.offset.x + i.velocity.x * 0.2 > 60) goWeek(-1); else animate(stripX, 0, { type: "spring", stiffness: 300, damping: 22 }) }}>
            <Liquid gid={gid} x={Math.max(0, dayIdx) * dayW + 2} y={0} w={dayW - 4} h={64} show={dayIdx >= 0} radius={14} />
            <div className="relative grid grid-cols-7">
              {days.map((k) => {
                const free = all.filter((s) => s.key === k && !s.reason).length
                const on = k === dayKey
                const d = new Date(k + "T12:00:00Z")
                return (
                  <button key={k} type="button" role="tab" aria-selected={on} onClick={() => { setDayKey(k); setFocusIdx(0); setPeek(null) }}
                    aria-label={`${fmt(d, "UTC", { weekday: "long", month: "long", day: "numeric" })}, ${free ? `${free} free` : "nothing free"}`}
                    className="relative flex h-16 min-w-11 flex-col items-center justify-center rounded-xl text-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    <span className={cn("uppercase tracking-wide transition-colors", on ? "text-white/85" : "text-muted-foreground")}>{fmt(d, "UTC", { weekday: "short" }).slice(0, 3)}</span>
                    <span className={cn("text-base font-semibold tabular-nums transition-colors", on ? "text-white" : free ? "" : "text-muted-foreground")}>{fmt(d, "UTC", { day: "numeric" })}</span>
                    <span aria-hidden className="mt-0.5 flex h-1.5 gap-0.5">
                      {Array.from({ length: Math.min(free, 4) }).map((_, i) => <span key={i} className={cn("size-1 rounded-full", on ? "bg-white/80" : "bg-primary/60")} />)}
                    </span>
                  </button>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* slot grid with liquid selection */}
        <div className="relative mt-4 min-h-[13rem]" style={{ transform: "translateZ(16px)" }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={dayKey} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.01 : 0.12 }}>
              {daySlots.length === 0 ? (
                <p className="grid h-52 place-items-center text-sm text-muted-foreground">Nothing scheduled this day.</p>
              ) : (
                <div ref={gridRef} role="radiogroup" aria-label={`Times on ${fmt(new Date(dayKey + "T12:00:00Z"), "UTC", { weekday: "long", month: "long", day: "numeric" })}`} className="relative grid grid-cols-3 gap-2" onMouseLeave={() => setPeek(null)}>
                  <Liquid gid={gid} x={Math.max(0, selIdx % 3) * (cellW + 8)} y={Math.max(0, Math.floor(selIdx / 3)) * 52} w={cellW} h={44} show={selIdx >= 0} />
                  {daySlots.map((s, i) => {
                    const on = i === selIdx
                    return (
                      <motion.button key={s.start} ref={(el) => { cells.current[i] = el }} type="button" role="radio" aria-checked={on} aria-disabled={!!s.reason || undefined}
                        tabIndex={i === Math.min(focusIdx, daySlots.length - 1) ? 0 : -1}
                        onClick={() => choose(i)} onKeyDown={(e) => onKey(e, i)} onFocus={() => { setFocusIdx(i); setPeek(i) }} onMouseEnter={() => setPeek(i)} onBlur={() => setPeek(null)}
                        initial={{ opacity: 0, y: reduce ? 0 : 16, scale: reduce ? 1 : 0.9, rotate: reduce ? 0 : (i % 2 ? 3 : -3) }} animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 16, delay: reduce ? 0 : i * 0.03 }}
                        whileHover={reduce || s.reason ? undefined : { scale: 1.06, y: -2 }} whileTap={reduce || s.reason ? undefined : { scale: 0.9, scaleY: 0.85 }}
                        className={cn("relative flex h-11 items-center justify-center gap-1 rounded-xl border text-sm font-medium tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                          s.reason ? "cursor-not-allowed border-dashed border-border text-muted-foreground line-through decoration-muted-foreground/40"
                            : on ? "border-transparent text-white" : "border-border bg-background hover:border-primary/60")}>
                        {s.reason && <Ban className="size-3 shrink-0" aria-hidden />}
                        <span className="relative">{timeLabel(s.date, tz)}</span>
                      </motion.button>
                    )
                  })}
                  {/* soft particle burst from the chosen tile */}
                  {bursts.map((b) => (
                    <span key={b.id} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10" style={{ transform: `translate(${b.x}px, ${b.y}px)` }}>
                      {Array.from({ length: 18 }).map((_, i) => {
                        const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.2, r = 40 + ((i * 37) % 50)
                        return <motion.span key={i} className="absolute -ml-1 -mt-1 size-2 rounded-full blur-[1px]" style={{ background: BURST[i % BURST.length], boxShadow: `0 0 12px ${BURST[i % BURST.length]}` }}
                          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8 + 14, opacity: 0, scale: 0.2 }} transition={{ duration: 0.9, ease: [0.1, 0.8, 0.3, 1] }} />
                      })}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p aria-live="polite" className="relative mt-2 h-5 text-xs text-muted-foreground">
          <AnimatePresence mode="wait" initial={false}>
            {peeked?.reason && (
              <motion.span key={peeked.start} initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }} className="inline-flex items-center gap-1.5">
                <Ban className="size-3.5" aria-hidden /> {timeLabel(peeked.date, tz)} is not available: {peeked.reason.toLowerCase()}.
              </motion.span>
            )}
          </AnimatePresence>
        </p>

        <footer className="relative mt-3 border-t border-border pt-4" style={{ transform: "translateZ(18px)" }}>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Globe2 className="size-3.5" aria-hidden /> Times shown in {tz.replace(/_/g, " ")} ({offset})</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0 text-sm" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {sel ? (
                  <motion.div key={sel.start} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
                    <p className="truncate font-medium">{fmt(sel.date, tz, { weekday: "short", month: "short", day: "numeric" })}, {timeLabel(sel.date, tz)} to {timeLabel(new Date(sel.date.getTime() + slotMinutes * 60000), tz)}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><Hourglass className="size-3" aria-hidden /> Starts in {until(sel.date.getTime() - clock)}</p>
                  </motion.div>
                ) : (
                  <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-muted-foreground">No time picked yet.</motion.p>
                )}
              </AnimatePresence>
            </div>
            <motion.button type="button" onClick={confirm} disabled={!sel || status === "busy"} whileTap={reduce || !sel ? undefined : { scale: 0.94 }} whileHover={reduce || !sel ? undefined : { y: -2 }}
              animate={sel && !reduce && status === "idle" ? { boxShadow: ["0 8px 20px -8px rgba(108,92,255,0.5)", "0 8px 30px -4px rgba(255,107,107,0.7)", "0 8px 20px -8px rgba(108,92,255,0.5)"] } : { boxShadow: "0 0 0 rgba(0,0,0,0)" }} transition={{ duration: 2.4, repeat: Infinity }}
              style={{ background: GRADIENT }}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45">
              {status === "busy" ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <CalendarCheck className="size-4" aria-hidden />}
              {status === "done" ? "Held for you" : "Confirm"}
            </motion.button>
          </div>
        </footer>
      </motion.section>
    </div>
  )
}

/* ---------------- Demo with invented slots ---------------- */

function offsetMin(ms: number, tz: string) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms))
  const g = (t: string) => Number(p.find((x) => x.type === t)!.value)
  return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) - ms) / 60000
}
function zoned(key: string, h: number, m: number, tz: string) {
  const [y, mo, d] = key.split("-").map(Number)
  const guess = Date.UTC(y, mo - 1, d, h, m)
  return new Date(guess - offsetMin(guess, tz) * 60000)
}

export default function Demo() {
  const tz = "Europe/Berlin"
  const slots = React.useMemo(() => {
    const out: Slot[] = []
    const today = keyOf(new Date(), tz)
    const times: [number, number][] = [[9, 0], [9, 30], [10, 0], [10, 30], [11, 0], [11, 30], [12, 0], [12, 30], [13, 0], [14, 0], [14, 30], [15, 0]]
    for (let i = 0; i < 28; i++) {
      const k = addDays(today, i)
      const wd = new Date(k + "T12:00:00Z").getUTCDay()
      if (wd === 0 || wd === 6) continue
      times.forEach(([h, m], j) => {
        const taken = (i * 7 + j * 5) % 4 === 0
        const lunch = h === 12
        out.push({ start: zoned(k, h, m, tz).toISOString(), unavailableReason: lunch ? "Lunch break" : taken ? "Already booked" : undefined })
      })
    }
    return out
  }, [])
  return <SlotWeekPicker slots={slots} timeZone={tz} onConfirm={() => new Promise((r) => setTimeout(r, 900))} />
}
