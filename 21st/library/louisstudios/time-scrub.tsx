"use client"


// Time Scrub by Louis Studios.
// 260 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react"

// Time Scrub · Louis Studios. A world clock whose rows are little skies. Drag any row sideways (or use the
// arrow keys) and time moves for every city at once: each row's sun or moon slides along its arc, the sky
// turns from night through twilight to day, and the digits roll. The offset shows in the bar below, and the
// round button springs everything back to now. Real time zone maths through Intl, cities as IANA zones.

export interface TimeScrubCity {
  /** Name shown in the row. */
  name: string
  /** IANA time zone, for example "Europe/Oslo". */
  zone: string
}

export interface TimeScrubProps {
  /** Cities as rows, top first. The first one is home: it gets the location arrow, the date chip and the gold arc, and the others show their difference to it. */
  cities?: TimeScrubCity[]
  /** Scrub offset in minutes from now (controlled). Leave it out to let the component keep its own. */
  offset?: number
  /** Starting offset in minutes when `offset` is not set. Defaults to 0. */
  defaultOffset?: number
  /** Called with the new offset in whole minutes whenever a drag, key or reset changes it. */
  onChange?: (minutes: number) => void
  /** Fixed "now" (Date, epoch ms or ISO string) instead of the live clock. Handy for demos and tests. */
  baseTime?: Date | number | string
  /** Night sky colour of a row. */
  nightColor?: string
  /** Twilight sky colour, seen just before sunrise and after sunset. */
  twilightColor?: string
  /** Daytime sky colour of a row. */
  dayColor?: string
  /** Soft light around the sun in daytime rows. */
  glowColor?: string
  /** Warm horizon glow at dawn and dusk. */
  horizonColor?: string
  /** Sun disc colour. */
  sunColor?: string
  /** Moon disc colour. */
  moonColor?: string
  /** Accent for the home arc, the offset readout, the reset button and the focus ring. */
  accent?: string
  /** Text colour on the rows. */
  textColor?: string
  /** Fill of the bar under the list. */
  barColor?: string
  /** Stage background behind everything. */
  background?: string
  /** Font stack for all text. */
  font?: string
  /** Hint shown in the bar while the offset is zero. */
  hint?: string
  /** Accessible name of the scrub control. */
  ariaLabel?: string
  /** Widest the list may grow, in px. */
  maxWidth?: number
  /** Extra class names for the root element. */
  className?: string
  /** Inline styles for the root element. */
  style?: React.CSSProperties
}

const DEFAULT_CITIES: TimeScrubCity[] = [
  { name: "Colombo", zone: "Asia/Colombo" },
  { name: "Denver", zone: "America/Denver" },
  { name: "Halifax", zone: "America/Halifax" },
  { name: "Lagos", zone: "Africa/Lagos" },
  { name: "Singapore", zone: "Asia/Singapore" },
  { name: "Brisbane", zone: "Australia/Brisbane" },
]

const ROW = 71.5 / 332 // row height as a share of the list width, measured from the reference
const BAR = 50 / 332
const GAP = 16 / 332
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

type Parts = { y: number; mo: number; d: number; h: number; mi: number; wd: number }
const fmtCache = new Map<string, Intl.DateTimeFormat>()
function partsIn(zone: string, ms: number): Parts {
  let f = fmtCache.get(zone)
  if (!f) {
    try {
      f = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", weekday: "short" })
    } catch {
      f = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", weekday: "short" })
    }
    fmtCache.set(zone, f)
  }
  const o: Record<string, string> = {}
  for (const p of f.formatToParts(ms)) o[p.type] = p.value
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, wd: Math.max(0, DAYS.indexOf(o.weekday)) }
}
// Minutes the zone is ahead of UTC at that instant.
function zoneOffset(p: Parts, ms: number) {
  const asUtc = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi)
  return Math.round((asUtc - Math.floor(ms / 60000) * 60000) / 60000)
}

function hexToRgb(c: string): [number, number, number] {
  const m = c.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (m) {
    const h = m[1].length === 3 ? m[1].split("").map((x) => x + x).join("") : m[1]
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
  }
  const r = c.match(/rgba?\(([^)]+)\)/i)
  if (r) { const v = r[1].split(/[ ,/]+/).map(Number); return [v[0] || 0, v[1] || 0, v[2] || 0] }
  return [0, 0, 0]
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t)
const rgba = (c: number[], a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// The sun and moon share one arc per row: 6 to 18 (or 18 to 6) runs left to right.
const arcX = (u: number) => 0.105 + 0.795 * u
const arcY = (u: number) => 0.55 + 0.45 * (1 - Math.sin(Math.PI * u))

function sky(h: number) {
  // e places the sun or moon on the arc; the sky itself runs a little late, as in the reference:
  // still dark at 6:00, blue by about 7:00, twilight from about 17:45.
  const e = Math.sin((Math.PI * (h - 6)) / 12)
  const s = Math.sin((Math.PI * (h - 6.6)) / 11.4)
  return {
    e,
    day: smooth(-0.02, 0.16, s),
    twi: smooth(-0.24, -0.06, s),
    warm: smooth(-0.26, -0.1, s) * (1 - smooth(-0.02, 0.1, s)),
  }
}

function formatOffset(min: number) {
  const m = Math.round(Math.abs(min))
  if (!m) return "Now"
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60
  const sign = min < 0 ? "−" : "+"
  return d ? `${sign}${d}d ${String(h).padStart(2, "0")}h ${String(mm).padStart(2, "0")}m` : `${sign}${h}h ${String(mm).padStart(2, "0")}m`
}
function relLabel(diff: number) {
  if (!diff) return "+0h"
  const v = Math.abs(diff) / 60
  return `${diff < 0 ? "−" : "+"}${Number.isInteger(v) ? v : v.toFixed(1).replace(/\.0$/, "")}h`
}

function RollText({ text, dir, still }: { text: string; dir: number; still: boolean }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <span key={`${text.length - i}-${ch}`} className={still ? undefined : dir < 0 ? "ts-roll-dn" : "ts-roll-up"} style={{ display: "inline-block" }}>
          {ch}
        </span>
      ))}
    </>
  )
}

export function TimeScrub({
  cities = DEFAULT_CITIES,
  offset,
  defaultOffset = 0,
  onChange,
  baseTime,
  nightColor = "#041322",
  twilightColor = "#193c64",
  dayColor = "#459efe",
  glowColor = "#b4d8ff",
  horizonColor = "#ff9b5e",
  sunColor = "#ffe02e",
  moonColor = "#f5f7ff",
  accent = "#fecc04",
  textColor = "#ffffff",
  barColor = "#1d1a1e",
  background = "#000000",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  hint = "Drag any row to travel",
  ariaLabel = "World clock time offset",
  maxWidth = 400,
  className,
  style,
}: TimeScrubProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [size, setSize] = React.useState({ w: 360, h: 560 })
  const [own, setOwn] = React.useState(defaultOffset)
  const [fine, setFine] = React.useState<number | null>(null) // sub-minute value while dragging
  const cur = offset ?? own
  const shown = fine ?? cur
  const [nowMs, setNowMs] = React.useState(() => Date.now())
  const [reduced, setReduced] = React.useState(false)
  const [focus, setFocus] = React.useState(false)
  const dirRef = React.useRef(1)
  const lastShown = React.useRef(shown)
  if (shown !== lastShown.current) { dirRef.current = shown > lastShown.current ? 1 : -1; lastShown.current = shown }
  const anim = React.useRef(0)
  const live = React.useRef({ cur, onChange, offset })
  live.current = { cur, onChange, offset }

  const base = baseTime != null ? new Date(baseTime).getTime() : nowMs
  const t = Math.floor(base / 60000) * 60000 + Math.round(shown) * 60000

  // Size, reduced motion and the live clock.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const rm = () => setReduced(mq.matches)
    rm()
    mq.addEventListener?.("change", rm)
    return () => { ro.disconnect(); mq.removeEventListener?.("change", rm) }
  }, [])
  React.useEffect(() => {
    if (baseTime != null) return
    const id = window.setInterval(() => { if (!document.hidden) setNowMs(Date.now()) }, 5000)
    return () => window.clearInterval(id)
  }, [baseTime])
  React.useEffect(() => () => cancelAnimationFrame(anim.current), [])

  const n = Math.max(1, cities.length)
  const cw = Math.max(240, Math.min(size.w - 32, maxWidth, (size.h - 40) / (n * ROW + BAR + GAP)))
  const rh = cw * ROW
  const pxPerMin = (0.795 * cw) / 720

  const commit = React.useCallback((v: number, final: boolean) => {
    if (final) setFine(null); else setFine(v)
    const m = Math.round(v)
    if (live.current.offset == null) setOwn(m)
    if (m !== Math.round(live.current.cur) || final) live.current.onChange?.(m)
    live.current.cur = m
  }, [])

  const animateTo = React.useCallback((target: number) => {
    cancelAnimationFrame(anim.current)
    const from = fine ?? live.current.cur
    if (reduced || from === target) { commit(target, true); return }
    const t0 = performance.now(), dur = Math.min(900, 380 + Math.abs(from - target) * 0.12)
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3)
      if (k < 1) { commit(from + (target - from) * e, false); anim.current = requestAnimationFrame(step) } else commit(target, true)
    }
    anim.current = requestAnimationFrame(step)
  }, [commit, fine, reduced])

  // Pointer and touch: horizontal drag scrubs, the sun follows the finger.
  const drag = React.useRef<{ id: number; x: number; y: number; v0: number; on: boolean; vx: number; tl: number; xl: number } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    cancelAnimationFrame(anim.current)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, v0: fine ?? cur, on: false, vx: 0, tl: performance.now(), xl: e.clientX }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.on) {
      if (Math.abs(dx) < 4) return
      if (Math.abs(e.clientY - d.y) > Math.abs(dx)) { drag.current = null; return }
      d.on = true
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    const now = performance.now(), dt = Math.max(1, now - d.tl)
    d.vx = d.vx * 0.6 + ((e.clientX - d.xl) / dt) * 0.4
    d.tl = now; d.xl = e.clientX
    commit(d.v0 + dx / pxPerMin, false)
  }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d || !d.on) return
    let v = (d.vx * 1000) / pxPerMin // minutes per second
    let pos = d.v0 + (e.clientX - d.x) / pxPerMin
    if (reduced || Math.abs(v) < 60) { commit(pos, true); return }
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000; last = now
      pos += v * dt; v *= Math.pow(0.04, dt)
      if (Math.abs(v) > 20) { commit(pos, false); anim.current = requestAnimationFrame(step) } else commit(pos, true)
    }
    anim.current = requestAnimationFrame(step)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const big = e.shiftKey ? 4 : 1
    const steps: Record<string, number> = { ArrowRight: 5 * big, ArrowLeft: -5 * big, ArrowUp: 60 * big, ArrowDown: -60 * big, PageUp: 1440, PageDown: -1440 }
    if (e.key in steps) { e.preventDefault(); cancelAnimationFrame(anim.current); commit(Math.round(live.current.cur) + steps[e.key], true) }
    else if (e.key === "Home" || e.key === "Escape") { e.preventDefault(); animateTo(0) }
  }

  // Per row data.
  const home = partsIn(cities[0]?.zone ?? "UTC", t)
  const homeOff = zoneOffset(home, t)
  const rows = cities.map((c, i) => {
    const p = i === 0 ? home : partsIn(c.zone, t)
    const h = p.h + p.mi / 60
    const h12 = p.h % 12 === 0 ? 12 : p.h % 12
    return {
      ...c, p, h,
      time: `${h12}:${String(p.mi).padStart(2, "0")}`,
      ampm: p.h < 12 ? "am" : "pm",
      date: `${DAYS[p.wd]}, ${MONTHS[p.mo - 1]} ${p.d}`,
      rel: relLabel(zoneOffset(p, t) - homeOff),
      s: sky(h),
    }
  })

  // Paint the skies.
  React.useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    const W = Math.round(cw * dpr), H = Math.round(rh * n * dpr)
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    const g = cv.getContext("2d")
    if (!g) return
    const night = hexToRgb(nightColor), twi = hexToRgb(twilightColor), day = hexToRgb(dayColor)
    const glow = hexToRgb(glowColor), warm = hexToRgb(horizonColor), sun = hexToRgb(sunColor)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, cw, rh * n)
    rows.forEach((r, i) => {
      const y0 = i * rh
      g.save()
      g.beginPath(); g.rect(0, y0, cw, rh); g.clip()
      const { day: D, twi: T, warm: Wm, e } = r.s
      const col = mix(mix(night, twi, T), day, D)
      g.fillStyle = rgba(col); g.fillRect(0, y0, cw, rh)
      const u = (((r.h - 6) % 12) + 12) % 12 / 12
      const sx = arcX(u) * cw, sy = y0 + arcY(u) * rh
      if (Wm > 0.01) {
        const hx = e < 0 ? (r.h < 12 ? arcX(1) * cw : arcX(0) * cw) : sx
        const rg = g.createRadialGradient(hx, y0 + rh * 1.05, 0, hx, y0 + rh * 1.05, rh * 1.25)
        rg.addColorStop(0, rgba(warm, 0.5 * Wm)); rg.addColorStop(0.45, rgba(warm, 0.2 * Wm)); rg.addColorStop(1, rgba(warm, 0))
        g.fillStyle = rg; g.fillRect(0, y0, cw, rh)
      }
      if (D > 0.01) {
        const rg = g.createRadialGradient(sx, sy, 0, sx, sy, rh * 1.05)
        rg.addColorStop(0, rgba(glow, 0.62 * D)); rg.addColorStop(0.35, rgba(glow, 0.26 * D)); rg.addColorStop(1, rgba(glow, 0))
        g.fillStyle = rg; g.fillRect(0, y0, cw, rh)
      }
      // Dotted path.
      g.fillStyle = rgba([255, 255, 255], 0.2 + 0.1 * D)
      const steps = Math.round(cw / 4.2)
      for (let k = -8; k <= steps + 8; k++) {
        const uu = k / steps
        const px = arcX(uu) * cw, py = y0 + arcY(uu) * rh
        g.beginPath(); g.arc(px, py, 0.65, 0, Math.PI * 2); g.fill()
      }
      // Home row: the gold arc runs from the marker to the end of its path.
      if (i === 0) {
        g.strokeStyle = accent; g.lineWidth = Math.max(1.2, cw / 230); g.lineCap = "round"
        g.beginPath()
        for (let k = 0; k <= 60; k++) { const uu = u + ((1.12 - u) * k) / 60; const px = arcX(uu) * cw, py = y0 + arcY(uu) * rh; if (k) g.lineTo(px, py); else g.moveTo(px, py) }
        g.stroke()
      }
      const isSun = e >= 0
      const rad = rh * 0.072
      if (isSun) {
        const hg = g.createRadialGradient(sx, sy, rad * 0.6, sx, sy, rad * 2.6)
        hg.addColorStop(0, rgba(sun, 0.42)); hg.addColorStop(1, rgba(sun, 0))
        g.fillStyle = hg; g.beginPath(); g.arc(sx, sy, rad * 2.6, 0, Math.PI * 2); g.fill()
        g.fillStyle = sunColor
      } else g.fillStyle = moonColor
      g.beginPath(); g.arc(sx, sy, rad, 0, Math.PI * 2); g.fill()
      g.restore()
      if (i > 0) { g.fillStyle = rgba([255, 255, 255], 0.05 * (1 - D * 0.4)); g.fillRect(0, y0, cw, Math.max(0.5, 1 / dpr)) }
    })
  })

  const scrubbed = Math.round(shown) !== 0
  const fs = (v: number) => `${(v / 332) * cw}px`
  const homeDate = rows[0]?.date ?? ""

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 560, background, overflow: "hidden", fontFamily: font, WebkitFontSmoothing: "antialiased", ...style }}
    >
      <style>{`
@keyframes ts-up{from{transform:translateY(38%);opacity:0;filter:blur(1px)}to{transform:none;opacity:1;filter:none}}
@keyframes ts-dn{from{transform:translateY(-38%);opacity:0;filter:blur(1px)}to{transform:none;opacity:1;filter:none}}
.ts-roll-up{animation:ts-up .14s cubic-bezier(.2,.8,.2,1)}
.ts-roll-dn{animation:ts-dn .14s cubic-bezier(.2,.8,.2,1)}
.ts-reset:focus-visible{outline:2px solid ${accent};outline-offset:3px}
`}</style>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: cw, transform: "translate(-50%,-50%)" }}>
        <div
          role="slider"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-valuemin={-10080}
          aria-valuemax={10080}
          aria-valuenow={Math.round(shown)}
          aria-valuetext={`${formatOffset(shown)}, ${rows[0]?.name ?? ""} ${rows[0]?.time ?? ""} ${rows[0]?.ampm ?? ""}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={{
            position: "relative", width: cw, height: rh * n, borderRadius: (14 / 332) * cw, overflow: "hidden",
            touchAction: "pan-y", cursor: "ew-resize", userSelect: "none", WebkitUserSelect: "none", outline: "none",
            boxShadow: focus ? `0 0 0 2px ${background}, 0 0 0 4px ${accent}` : "none", background: nightColor,
          }}
        >
          <canvas ref={canvasRef} aria-hidden style={{ position: "absolute", inset: 0, width: cw, height: rh * n, display: "block" }} />
          {rows.map((r, i) => {
            const chipOnDay = r.s.day
            return (
              <div key={r.zone + i} style={{ position: "absolute", left: 0, top: i * rh, width: cw, height: rh, color: textColor, pointerEvents: "none" }}>
                <div style={{ position: "absolute", left: fs(17), top: rh * 0.35, transform: "translateY(-50%)", fontSize: fs(17), lineHeight: 1, letterSpacing: "-0.01em", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: fs(5) }}>
                  {r.name}
                  {i === 0 && (
                    <svg width={fs(13)} height={fs(13)} viewBox="0 0 16 16" aria-hidden>
                      <path d="M14.6 1.4 1.8 7.1c-.6.3-.5 1.2.2 1.3l5.4.9.9 5.4c.1.7 1 .8 1.3.2l5.7-12.8c.2-.5-.3-1-.7-.7Z" fill={textColor} />
                    </svg>
                  )}
                </div>
                {i === 0 ? (
                  <div style={{ position: "absolute", left: fs(10), top: rh * 0.7, transform: "translateY(-50%)", height: fs(18), padding: `0 ${fs(6)} 0 ${fs(7)}`, borderRadius: 999, display: "flex", alignItems: "center", gap: fs(3), fontSize: fs(10.5), fontWeight: 600, whiteSpace: "nowrap", background: `rgba(255,255,255,${0.88 - 0.33 * chipOnDay})`, color: chipOnDay > 0.5 ? dayColor : nightColor }}>
                    {homeDate}
                    <svg width={fs(9)} height={fs(9)} viewBox="0 0 10 10" aria-hidden><path d="M2 3.6 5 6.6 8 3.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                ) : (
                  <div style={{ position: "absolute", left: fs(10), top: rh * 0.7, transform: "translateY(-50%)", height: fs(18), padding: `0 ${fs(7)}`, borderRadius: 999, display: "flex", alignItems: "center", gap: fs(5), fontSize: fs(10.5), fontWeight: 600, whiteSpace: "nowrap", background: `rgba(125,135,150,${0.15 + 0.12 * chipOnDay})`, color: textColor }}>
                    <span>{r.date}</span><span>{r.rel}</span>
                  </div>
                )}
                <div style={{ position: "absolute", right: fs(14), top: rh * 0.43, transform: "translateY(-50%)", display: "flex", alignItems: "baseline", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ fontSize: fs(31), fontWeight: 400, letterSpacing: "-0.01em", lineHeight: 1 }}><RollText text={r.time} dir={dirRef.current} still={reduced} /></span>
                  <span style={{ fontSize: fs(13), marginLeft: fs(2), lineHeight: 1 }}>{r.ampm}</span>
                </div>
              </div>
            )
          })}
        </div>
        <div style={{ marginTop: (GAP) * cw, height: BAR * cw, borderRadius: 999, background: barColor, display: "flex", alignItems: "center", padding: `0 ${fs(6)} 0 ${fs(18)}`, boxSizing: "border-box" }}>
          <div style={{ flex: 1, fontSize: fs(12), color: textColor, opacity: scrubbed ? 0 : 0.55, transition: reduced ? "none" : "opacity .25s", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{hint}</div>
          <div aria-live="polite" style={{ textAlign: "right", color: accent, marginRight: fs(8), opacity: scrubbed ? 1 : 0, transform: scrubbed ? "none" : `translateX(${fs(10)})`, transition: reduced ? "none" : "opacity .25s, transform .35s cubic-bezier(.2,.9,.3,1.2)" }}>
            <div style={{ fontSize: fs(16), fontWeight: 600, lineHeight: 1.1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{formatOffset(shown)}</div>
            <div style={{ fontSize: fs(10), fontWeight: 500, lineHeight: 1.2, whiteSpace: "nowrap" }}>{homeDate}</div>
          </div>
          <button
            type="button"
            className="ts-reset"
            aria-label="Back to now"
            disabled={!scrubbed}
            onClick={() => animateTo(0)}
            style={{
              width: fs(38), height: fs(38), minWidth: 30, minHeight: 30, borderRadius: 999, border: "none", padding: 0, cursor: scrubbed ? "pointer" : "default",
              background: accent, display: "grid", placeItems: "center", transform: scrubbed ? "scale(1)" : "scale(0.2)", opacity: scrubbed ? 1 : 0,
              transition: reduced ? "none" : "transform .4s cubic-bezier(.3,1.5,.5,1), opacity .2s",
            }}
          >
            <svg width="58%" height="58%" viewBox="0 0 24 24" aria-hidden>
              <path d="M6.2 8.6A7 7 0 1 1 5 12.4" fill="none" stroke={barColor} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M5.2 4.2v4.9h4.9" fill="none" stroke={barColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default TimeScrub
