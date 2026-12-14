import type { ReactNode } from 'react'
const GREEN = 'var(--chart-2, #22c55e)'

const HAIRLINE = 'var(--border)'

const RED = 'var(--chart-down, #ef5350)'

const SANS = 'inherit'

const TEXT = 'var(--foreground)'

const TEXT_MUTED = 'var(--muted-foreground)'

/** Portfolio · Amount Pro — the money-formatting suite. One component family
 *  (Fiat / Crypto / Percent) so every number in a screen agrees on symbol
 *  placement, precision, abbreviation and sign coloring — ShapeShift's
 *  Amount.* pattern reimplemented for the Ink register. (shapeshift-web, MIT.) */

const nf = (n: number, dp: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })

export const fmtFiatPro = (n: number, opts: { abbr?: boolean; dp?: number } = {}) => {
  const { abbr = false, dp = 2 } = opts
  const abs = Math.abs(n)
  if (abbr && abs >= 1e12) return `$${(n / 1e12).toFixed(2)}T`
  if (abbr && abs >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (abbr && abs >= 1e6) return `$${(n / 1e6).toFixed(2)}M`
  if (abbr && abs >= 1e4) return `$${(n / 1e3).toFixed(1)}K`
  return `$${nf(n, abs > 0 && abs < 0.01 ? 4 : dp)}`
}

export const fmtCryptoPro = (n: number, symbol: string, dp = 8) => {
  // trim to significant precision — dust decimals collapse
  const s = n.toLocaleString('en-US', { maximumFractionDigits: dp })
  return `${s} ${symbol}`
}

type BaseProps = { className?: string; muted?: boolean }

export function FiatAmount({ value, abbr, dp, className, muted }: { value: number; abbr?: boolean; dp?: number } & BaseProps) {
  return (
    <span className={`tabular-nums ${className ?? ''}`} style={{ fontFamily: SANS, color: muted ? TEXT_MUTED : TEXT }}>
      {fmtFiatPro(value, { abbr, dp })}
    </span>
  )
}

export function CryptoAmount({ value, symbol, dp, className, muted }: { value: number; symbol: string; dp?: number } & BaseProps) {
  return (
    <span className={`tabular-nums ${className ?? ''}`} style={{ fontFamily: SANS, color: muted ? TEXT_MUTED : TEXT }}>
      {fmtCryptoPro(value, symbol, dp)}
    </span>
  )
}

export function PercentAmount({ value, signed = true, className }: { value: number; signed?: boolean } & BaseProps) {
  return (
    <span className={`tabular-nums ${className ?? ''}`} style={{ fontFamily: SANS, color: value >= 0 ? GREEN : RED }}>
      {signed && value > 0 ? '+' : ''}
      {value.toFixed(2)}%
    </span>
  )
}

/** the suite as one namespace, ShapeShift-style */
const AmountPro = { Fiat: FiatAmount, Crypto: CryptoAmount, Percent: PercentAmount }
export default AmountPro

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-8 border-b py-2 last:border-0" style={{ borderColor: HAIRLINE }}>
      <span className="text-[11px]" style={{ color: TEXT_MUTED }}>{label}</span>
      <span className="text-[13px]">{children}</span>
    </div>
  )
}

export function Demo() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6" style={{ fontFamily: SANS }}>
      <div className="w-[280px]">
        <Row label="Fiat"><FiatAmount value={48213.57} /></Row>
        <Row label="Fiat · abbreviated"><FiatAmount value={2941000} abbr /></Row>
        <Row label="Fiat · sub-cent"><FiatAmount value={0.0042} /></Row>
        <Row label="Crypto"><CryptoAmount value={0.4213} symbol="BTC" /></Row>
        <Row label="Crypto · large"><CryptoAmount value={21400} symbol="BNB" /></Row>
        <Row label="Percent · up"><PercentAmount value={2.62} /></Row>
        <Row label="Percent · down"><PercentAmount value={-3.14} /></Row>
      </div>
    </div>
  )
}
