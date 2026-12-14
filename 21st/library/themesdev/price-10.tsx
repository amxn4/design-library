import { cn } from "@/lib/utils"

// Plan price: the amount, the period it pays for and one note line ("Billed yearly at €348"). The currency sign and the
// cents sit smaller beside the whole number, the way printed price lists set them; screen readers get the whole price
// as one phrase ("€29 per month") instead of the split visual parts.

export type PricePlanProps = {
  amount: number
  /** ISO 4217 code: EUR, CZK, DKK, HUF, PLN, RON, SEK, GBP, USD or CHF. */
  currency: string
  /** BCP 47 locale for the number format, e.g. en-GB, nl-NL, de-CH. */
  locale: string
  /** What one payment covers, read after "per": month, year, user per month. */
  period: string
  /** One line under the price: how it is billed, or what it works out to. */
  note?: string
  className?: string
}

export const pricePlanDefaults: PricePlanProps = {
  amount: 29,
  currency: "EUR",
  locale: "en-GB",
  period: "month",
  note: "Billed yearly at €348, or €35 month to month",
}

export function PricePlan(props: Partial<PricePlanProps>) {
  const c = { ...pricePlanDefaults, ...props }
  const f = moneyFormat(c.locale, c.currency, [c.amount])
  return (
    <div className={cn("flex flex-col text-foreground", c.className)}>
      <p className="flex items-baseline gap-1.5">
        <span className="sr-only">{`${f.format(c.amount)} per ${c.period}`}</span>
        <BigAmount parts={f.formatToParts(c.amount)} />
        <span aria-hidden className="text-sm leading-none text-muted-foreground">
          / {c.period}
        </span>
      </p>
      {c.note ? <p className="mt-2.5 text-sm leading-[1.4] text-muted-foreground">{c.note}</p> : null}
    </div>
  )
}

function BigAmount({ parts }: { parts: Intl.NumberFormatPart[] }) {
  return (
    <span aria-hidden className="text-4xl font-semibold leading-none tracking-[-0.035em] tabular-nums">
      {parts.map((p, i) =>
        p.type === "currency" ? (
          <span key={i} className="mx-[0.04em] align-[0.62em] text-sm font-medium tracking-normal">
            {p.value}
          </span>
        ) : p.type === "decimal" || p.type === "fraction" ? (
          <span key={i} className="align-[0.62em] text-sm font-medium tracking-normal">
            {p.value}
          </span>
        ) : p.type === "literal" ? null : (
          <span key={i}>{p.value}</span>
        ),
      )}
    </span>
  )
}

/** Two decimals for every amount on show when any of them has cents, none when all are whole. */
function moneyFormat(locale: string, currency: string, amounts: number[]) {
  const cents = amounts.some((a) => !Number.isInteger(a))
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
}
