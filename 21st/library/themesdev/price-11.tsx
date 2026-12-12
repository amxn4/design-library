import { cn } from "@/lib/utils"

// Sale price: the new price large, the old one struck through beside it, and the saving said in words under them.
// The old price is a <del> with "Was" for screen readers (strike-through alone is not announced), the new one "Now".
// The saving is never carried by colour: it sits in a quiet muted pill in the foreground colour.

export type PriceSaleProps = {
  amount: number
  /** The price before the sale; must be higher than amount. */
  wasAmount: number
  /** ISO 4217 code: EUR, CZK, DKK, HUF, PLN, RON, SEK, GBP, USD or CHF. */
  currency: string
  locale: string
  /** How the saving is said: the amount, the percentage or both. */
  saving: "amount" | "percent" | "both"
  /** Optional line after the saving: when the offer ends, or what the old price was based on. */
  note?: string
  className?: string
}

export const priceSaleDefaults: PriceSaleProps = {
  amount: 59,
  wasAmount: 79,
  currency: "EUR",
  locale: "en-GB",
  saving: "both",
  note: "Offer ends Sunday 29 November",
}

export function PriceSale(props: Partial<PriceSaleProps>) {
  const c = { ...priceSaleDefaults, ...props }
  const f = moneyFormat(c.locale, c.currency, [c.amount, c.wasAmount])
  const off = c.wasAmount - c.amount
  const pct = Math.round((off / c.wasAmount) * 100)
  const savingText =
    c.saving === "amount"
      ? `Save ${f.format(off)}`
      : c.saving === "percent"
        ? `${pct}% off`
        : `Save ${f.format(off)} (${pct}%)`
  return (
    <div className={cn("flex flex-col items-start text-foreground", c.className)}>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-4xl font-semibold leading-none tracking-[-0.035em] tabular-nums">
          <span className="sr-only">Now </span>
          {f.format(c.amount)}
        </span>
        <del className="text-lg leading-none text-muted-foreground tabular-nums decoration-[1.5px]">
          <span className="sr-only">Was </span>
          {f.format(c.wasAmount)}
        </del>
      </p>
      <p className="mt-3 inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-sm font-medium leading-[1.25]">
        {savingText}
      </p>
      {c.note ? <p className="mt-2 text-sm leading-[1.4] text-muted-foreground">{c.note}</p> : null}
    </div>
  )
}

function moneyFormat(locale: string, currency: string, amounts: number[]) {
  const cents = amounts.some((a) => !Number.isInteger(a))
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
}
