"use client"

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDownUp } from 'lucide-react'

/** Crypto/Fiat — the dual-denomination amount field, set in a wallet card. Type
 *  in dollars OR units; the toggle flips which one you're editing and the
 *  counter-value rides underneath. The headline number shrinks progressively as
 *  it grows (a font-size threshold curve, not a scale transform, so type stays
 *  crisp), and every counter digit that actually changed blurs + pops into place.
 *  Along the bottom runs the wallet's balance history: scrub it with the pointer, a tap
 *  or the arrow keys for the value on any single day; it reads green when the
 *  balance ended the window up, red when down. Light and dark via shadcn theme
 *  tokens; respects reduced motion. (ShapeShift CryptoFiatInput, MIT.) */

const EASE = [0.16, 1, 0.3, 1] as const
const ACCENT = 'var(--chart-1, #489ffa)'
const GREEN = 'var(--chart-2, #4dbe95)'
const RED = 'var(--chart-down, #e06a6a)'
const TEXT = 'var(--foreground)'
const TEXT_MUTED = 'var(--muted-foreground)'
const HAIRLINE = 'var(--border)'
const SURFACE = 'var(--surface, var(--card))'
/** deep face the scrub tooltip sits on, so the bubble reads above the series */
const SURFACE_DEEP = 'var(--card)'
const SANS = 'inherit'

/* ── number formatting ─────────────────────────────────────────────────────
   currency with a REAL minus (U+2212); pair with
   tabular-nums so values never jitter as they update on scrub. */
const fmtPrice = (n: number) =>
  (n < 0 ? '−' : '') +
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(n))

/* ── Sparkline ─────────────────────────────────────────────────────────────
   The bare trend mark, full-bleed and scrubbable: one 1.5px line and a soft fill
   that bleed to both side edges. Pointer-move or a tap snaps to the nearest
   sample and opens a tooltip reading "Jul 9 · $10,939.56"; the bubble is clamped
   so it never leaves the box, and the stretch right of the cursor fogs back
   toward the surface so the hovered day reads as the live edge. It takes focus
   too: left and right walk the days, Home and End jump to the ends, Escape lets
   go. Inlined so the component is one self-contained file. */
function Sparkline({
  data,
  labels,
  color,
  width,
  height,
  bottomInset,
  format,
  label,
}: {
  data: number[]
  labels: string[]
  color: string
  width: number
  height: number
  /** lifts the line off the bottom edge so the card's corner radius never shaves its ends; the fill still runs to the bottom */
  bottomInset: number
  format: (v: number) => string
  label: string
}) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const [hover, setHover] = useState<number | null>(null)
  const last = data.length - 1
  const h = height
  const max = Math.max(...data)
  const min = Math.min(...data)
  const span = Math.max(1e-6, max - min)
  // flush: half a stroke in from each side, 4.5px of headroom, and the bottom inset
  const L = 1
  const R = 1
  const TOP = 4.5
  const BOT = 4.5 + bottomInset
  const x = (i: number) => L + (i * (width - L - R)) / Math.max(1, last)
  const y = (v: number) => h - BOT - ((v - min) / span) * (h - BOT - TOP)
  const line = data.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ')
  const area = `${line} L ${x(last)} ${h} L ${x(0)} ${h} Z`
  const nearest = (px: number) => Math.max(0, Math.min(last, Math.round(((px - L) / (width - L - R)) * last)))
  const tip = (i: number) => `${labels[i]} · ${format(data[i])}`
  // keep the bubble inside the box — half its width, estimated from the glyph count
  const tipPad = (i: number) => Math.min(width / 2, tip(i).length * 3 + 10)

  return (
    <div
      className="relative rounded-b-2xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      style={{ width, height: h, touchAction: 'pan-y' }}
      tabIndex={0}
      role="group"
      aria-label={`${label}. Use the left and right arrow keys to read each day.`}
      onFocus={() => setHover((v) => v ?? last)}
      onBlur={() => setHover(null)}
      onKeyDown={(e) => {
        const at = hover ?? last
        const next =
          e.key === 'ArrowLeft' ? at - 1 : e.key === 'ArrowRight' ? at + 1 : e.key === 'Home' ? 0 : e.key === 'End' ? last : null
        if (e.key === 'Escape') setHover(null)
        if (next === null) return
        e.preventDefault()
        setHover(Math.max(0, Math.min(last, next)))
      }}
      onPointerDown={(e) => setHover(nearest(e.clientX - e.currentTarget.getBoundingClientRect().left))}
      onPointerMove={(e) => setHover(nearest(e.clientX - e.currentTarget.getBoundingClientRect().left))}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setHover(null)
      }}
    >
      <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} fill="none" aria-hidden>
        <defs>
          <linearGradient id={`spk-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.16" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={area}
          fill={`url(#spk-${uid})`}
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE, delay: 0.6 }}
        />
        <motion.path
          d={line}
          stroke={color}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.9, ease: EASE }}
        />
        {/* fog the un-hovered right side back toward the surface — over the trace,
            under the crisp hover dot */}
        {hover != null && (
          <rect x={x(hover)} y={0} width={Math.max(0, width - x(hover))} height={h} fill={SURFACE} opacity="0.62" />
        )}
        {hover != null && (
          <>
            <circle cx={x(hover)} cy={y(data[hover])} r="4" fill={color} opacity="0.16" />
            <circle cx={x(hover)} cy={y(data[hover])} r="2" fill={color} />
          </>
        )}
      </svg>
      {hover != null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 whitespace-nowrap rounded-[6px] border px-1.5 py-0.5 text-[10px] font-medium tabular-nums"
          style={{
            left: Math.min(width - tipPad(hover), Math.max(tipPad(hover), x(hover))),
            top: y(data[hover]) - 6,
            transform: 'translate(-50%, -100%)',
            background: SURFACE_DEEP,
            borderColor: HAIRLINE,
            color: TEXT,
            fontFamily: SANS,
          }}
        >
          {tip(hover)}
        </div>
      )}
    </div>
  )
}

/* ── Avatar ────────────────────────────────────────────────────────────────
   Inlined so the kit ships no external asset files. "Glass" by DiceBear
   (dicebear.com), CC0 1.0 — a golden base with two screen-blended highlights.
   Override --avatar-glass to retint it. */
const AVATAR_BASE = 'var(--avatar-glass, #ebd047)'

function WalletAvatar({ size = 18 }: { size?: number }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" shapeRendering="auto" aria-hidden className="shrink-0">
      <mask id={`av-mask-${uid}`}>
        <rect width="100" height="100" rx="50" ry="50" x="0" y="0" fill="#fff" />
      </mask>
      <g mask={`url(#av-mask-${uid})`}>
        <rect fill={AVATAR_BASE} width="100" height="100" x="0" y="0" />
        <g style={{ mixBlendMode: 'screen' }} opacity="0.6" filter={`url(#av-a-${uid})`}>
          <g transform="translate(-25 -25)">
            <g transform="translate(-20, -43) rotate(80 75 75)">
              <path d="M138 3.2v145.5h-33L52.5 72.3h-1v76.4H12.2V3.2h33.5l51.7 76.2h1.2V3.2z" fill="white" />
            </g>
          </g>
        </g>
        <g style={{ mixBlendMode: 'screen' }} opacity="0.6" filter={`url(#av-b-${uid})`}>
          <g transform="translate(-25 -25)">
            <g transform="translate(-24, 8) rotate(-38 75 75)">
              <path d="M11.7 35V3h126.5v32H94.4v113.7h-39V34.9z" fill="white" />
            </g>
          </g>
        </g>
        <defs>
          <filter id={`av-a-${uid}`} x="-57" y="-57" width="214" height="214" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id={`av-b-${uid}`} x="-57" y="-57" width="214" height="214" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
      </g>
    </svg>
  )
}

/* ── Number Pop-In ─────────────────────────────────────────────────────────
   Each character blurs + pops + slides into place, staggered left→right. Keyed
   by position+glyph, so only the digits that actually changed re-flip (a
   keystroke pops one digit; a denomination swap cascades the whole value).
   tabular-nums keeps the columns from breathing. */
function Digits({ text }: { text: string }) {
  const reduced = useReducedMotion()
  return (
    <span className="inline-flex tabular-nums">
      <AnimatePresence mode="popLayout">
        {text.split('').map((ch, i) => (
          <motion.span
            key={`${i}-${ch}`}
            layout
            initial={reduced ? false : { opacity: 0, y: 7, scale: 0.5, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7, scale: 0.5, filter: 'blur(4px)' }}
            transition={reduced ? { duration: 0 } : { duration: 0.34, ease: EASE, delay: 0.02 * i }}
            className="inline-block"
            style={{ whiteSpace: 'pre' }}
          >
            {ch}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  )
}

export type BalanceHistory = {
  /** wallet balance in USD, oldest → newest; the last value is today's */
  values: number[]
  /** one date label per value, e.g. "Jul 9" */
  labels: string[]
  /** the window the history covers, read out in the chart's label, e.g. "30d" */
  period: string
}

export interface CryptoFiatProps {
  symbol: string
  /** USD price of one unit; the counter value is amount ÷ price (or amount × price) */
  price: number
  /** the wallet's balance history behind the field */
  history: BalanceHistory
  /** wallet card header */
  walletName: string
  address: string
  /** Prefilled fiat amount (digits only, no $). */
  defaultAmount?: string
  className?: string
}

/** the threshold curve, scaled for the card (+ a 14px tier so very long amounts still fit) */
const sizeFor = (len: number) => (len >= 27 ? 14 : len >= 22 ? 18 : len >= 14 ? 22 : len >= 10 ? 27 : 46)

/** the series owns a band along the bottom of the card — under the amount and the
 *  denomination toggle, never behind them; the content reserves exactly this much
 *  room so nothing overlaps but the tooltip */
const CHART_H = 76
/** the card's corner radius — the series is full-bleed, so the line has to clear
 *  the corner curve or its first and last points get shaved off */
const RADIUS = 16
/** the one dotted ground, only behind the trace: masked so it reads brightest at
 *  the bottom and fades up into the card face */
const DOT_GRID =
  'radial-gradient(color-mix(in srgb, var(--foreground) 6%, transparent) 1px, transparent 1px) 0 0 / 14px 14px'
const DOT_MASK = 'linear-gradient(to top, var(--foreground) 8%, transparent 82%)'

export default function CryptoFiat({
  symbol,
  price,
  history,
  walletName,
  address,
  defaultAmount = '',
  className = '',
}: CryptoFiatProps) {
  const [isFiat, setIsFiat] = useState(true)
  const [raw, setRaw] = useState(defaultAmount)

  // the backdrop runs flush edge to edge, so it is drawn at the card's real width
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardW, setCardW] = useState(360)
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setCardW(Math.max(200, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // the line reads green when the window ended up, red when down (last vs first)
  const first = history.values[0] ?? 0
  const latest = history.values[history.values.length - 1] ?? 0
  const trend = latest >= first ? GREEN : RED
  /** the backdrop is mixed down to ~45% so the amount stays the brightest thing on the card */
  const trendLine = `color-mix(in srgb, ${trend} 45%, transparent)`

  const n = parseFloat(raw) || 0
  const counter = useMemo(
    () =>
      isFiat
        ? `${(n / price).toLocaleString('en-US', { maximumFractionDigits: 6 })} ${symbol}`
        : `$${(n * price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    [isFiat, n, price, symbol],
  )

  const display = isFiat ? (raw ? `$${raw}` : '') : raw
  const fontSize = sizeFor(display.length)

  return (
    <div
      ref={cardRef}
      className={`relative isolate w-full max-w-[360px] overflow-hidden rounded-2xl border antialiased ${className}`}
      style={{ borderColor: HAIRLINE, background: SURFACE, fontFamily: SANS }}
    >
      {/* dot grid ONLY behind the trace, masked so it fades up into the card face */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0"
        style={{ height: CHART_H, background: DOT_GRID, WebkitMaskImage: DOT_MASK, maskImage: DOT_MASK }}
      />
      {/* Balance strip — drag along the band and the tooltip reports that day's
          balance as "Jul 9 · $10,939.56". It sits FIRST in the DOM so the series
          paints under the content, while the tooltip's own z-10 lifts the bubble
          back above it; the hue is mixed to 45% so nothing competes with the amount
          for contrast in either theme. */}
      <div className="absolute inset-x-0 bottom-0">
        <Sparkline
          data={history.values}
          labels={history.labels}
          format={fmtPrice}
          color={trendLine}
          width={cardW}
          height={CHART_H}
          bottomInset={RADIUS}
          label={`${walletName} balance, last ${history.period}`}
        />
      </div>

      {/* Content — reserves the chart band as bottom padding, so the series runs
          under the amount and the toggle rather than behind them. Pointer-events
          off, so the band scrubs; the field and the toggle opt back in. */}
      <div className="pointer-events-none relative flex flex-col gap-7 px-4 pt-5" style={{ paddingBottom: CHART_H }}>
        <div className="flex items-center gap-2.5">
          <WalletAvatar />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[12px] font-medium leading-tight" style={{ color: TEXT }}>{walletName}</span>
            <span className="truncate text-[10px] leading-tight tabular-nums" style={{ color: TEXT_MUTED }}>{address}</span>
          </span>
        </div>

        <div className="flex flex-col items-center gap-2 pb-2">
          {/* Sizer span makes the field exactly as wide as its text, so the unit suffix
              sits after the last decimal at any length — no width estimation, no overlap.
              The input covers the sizer box exactly, so clicking the number still focuses
              it; everything outside that box belongs to the chart underneath. */}
          <div className="flex w-full min-w-0 items-center justify-center overflow-hidden">
            <div className="relative min-w-0">
              <span aria-hidden className="invisible block whitespace-pre font-normal" style={{ fontSize, lineHeight: 1.15 }}>
                {display || (isFiat ? '$0' : `0 ${symbol}`)}
              </span>
              <input
                value={display}
                onChange={(e) => {
                  const v = e.target.value.replace(/^\$/, '')
                  if (/^\d*\.?\d*$/.test(v)) setRaw(v)
                }}
                placeholder={isFiat ? '$0' : `0 ${symbol}`}
                inputMode="decimal"
                aria-label="Amount"
                className="pointer-events-auto absolute inset-0 w-full cursor-text rounded-lg bg-transparent text-center font-normal placeholder:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                style={{ fontSize, lineHeight: 1.15, color: raw ? TEXT : TEXT_MUTED, fontFamily: SANS, caretColor: ACCENT }}
              />
            </div>
            {!isFiat && raw && (
              <span className="shrink-0 pl-2 text-[16px]" style={{ color: TEXT_MUTED }}>
                {symbol}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setIsFiat((f) => !f)
              setRaw((r) => {
                const v = parseFloat(r) || 0
                if (!v) return ''
                return isFiat ? (v / price).toFixed(6).replace(/\.?0+$/, '') : (v * price).toFixed(2)
              })
            }}
            className="pointer-events-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-[color-mix(in_srgb,var(--card-raised,var(--muted))_60%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ color: TEXT_MUTED }}
            aria-label="Switch denomination"
          >
            <ArrowDownUp size={14} strokeWidth={1.5} />
            <Digits text={counter} />
          </button>
        </div>
      </div>
    </div>
  )
}

export { CryptoFiat as Component }
