import { ArrowRight, CircleAlert, Lock, Tag } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export type OrderSummaryDiscount = {
  /** The code or offer, shown as a tag: "WINTER10". */
  label: string
  /** What it takes off, in minor units (cents), as a positive number. */
  amount: number
}

export type OrderSummaryCardProps = {
  /** Base for the ids inside (the blocked reason hangs off it). */
  id: string
  heading: string
  /** Units in the cart; said beside the heading. */
  itemCount: number
  /** Sum of the lines, in minor units (cents). */
  subtotal: number
  /** Delivery cost in minor units; 0 is free. Null: "Calculated at next step", and the total says it excludes delivery. */
  shipping: number | null
  /** A discount on the order. Null: no discount row. */
  discount: OrderSummaryDiscount | null
  /** The VAT inside the total, in minor units, said under it. Null: no line. */
  vatIncluded: number | null
  checkoutLabel: string
  checkoutHref: string
  /** Why checkout can't go ahead yet ("One item is out of stock"). Null: the button works. */
  blockedReason: string | null
  /** "Continue shopping" link under the button. Null hides it. */
  continueHref: string | null
  /** One reassurance line at the foot ("Free returns within 30 days"). Null hides it. */
  note: string | null
  /** ISO 4217 code. */
  currency: string
  locale: string
  className?: string
}

export const orderSummaryCardDefaults: OrderSummaryCardProps = {
  id: "order-summary",
  heading: "Order summary",
  itemCount: 3,
  subtotal: 9250,
  shipping: 495,
  discount: { label: "WINTER10", amount: 925 },
  vatIncluded: 1531,
  checkoutLabel: "Go to checkout",
  checkoutHref: "/checkout",
  blockedReason: null,
  continueHref: "/shop",
  note: "Free returns within 30 days",
  currency: "EUR",
  locale: "en-IE",
}

/** A checkout card: item count, subtotal, delivery (or "calculated at next step"), a discount, the total and the checkout button. */
export function OrderSummaryCard(props: Partial<OrderSummaryCardProps>) {
  const c = { ...orderSummaryCardDefaults, ...props }
  const money = (cents: number) => new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency }).format(cents / 100)
  const discount = c.discount?.amount ?? 0
  const total = c.subtotal + (c.shipping ?? 0) - discount
  const blockedId = `${c.id}-blocked`

  return (
    <section aria-label={c.heading} className={cn("w-full rounded-xl border border-border bg-card p-5 text-sm text-card-foreground", c.className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold leading-snug">
          {c.heading}
        </h2>
        <p className="text-muted-foreground tabular-nums">
          {c.itemCount} {c.itemCount === 1 ? "item" : "items"}
        </p>
      </div>

      <dl className="mt-4 flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-4">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{money(c.subtotal)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt>Delivery</dt>
          <dd className={cn("text-right tabular-nums", c.shipping === 0 && "font-medium text-success", c.shipping == null && "text-muted-foreground")}>
            {c.shipping == null ? "Calculated at next step" : c.shipping === 0 ? "Free" : money(c.shipping)}
          </dd>
        </div>
        {c.discount ? (
          <div className="flex items-center justify-between gap-4">
            <dt className="flex min-w-0 items-center gap-2">
              Discount
              <span className="inline-flex h-6 items-center gap-1 rounded-md border border-border bg-muted px-1.5 font-mono text-xs font-medium tracking-wide">
                <Tag aria-hidden="true" className="size-3" />
                {c.discount.label}
              </span>
            </dt>
            <dd className="font-medium text-success tabular-nums">
              <span aria-hidden="true">−</span>
              <span className="sr-only">minus </span>
              {money(c.discount.amount)}
            </dd>
          </div>
        ) : null}
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-4">
          <dt className="text-base font-semibold">
            Total
            {c.shipping == null ? <span className="block text-xs font-normal text-muted-foreground">Excluding delivery</span> : null}
          </dt>
          <dd className="text-right">
            <span className="text-xl font-semibold tabular-nums">{money(total)}</span>
            {c.vatIncluded != null ? (
              <span className="block text-xs text-muted-foreground tabular-nums">Including {money(c.vatIncluded)} VAT</span>
            ) : null}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-3">
        {c.blockedReason ? (
          <>
            <Button type="button" size="lg" disabled aria-describedby={blockedId} className="w-full">
              <Lock aria-hidden="true" />
              {c.checkoutLabel}
            </Button>
            <p id={blockedId} className="flex items-start gap-1.5 text-destructive">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {c.blockedReason}
            </p>
          </>
        ) : (
          <a href={c.checkoutHref} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
            {c.checkoutLabel}
            <ArrowRight aria-hidden="true" />
          </a>
        )}
        {c.continueHref ? (
          <a
            href={c.continueHref}
            className="self-center rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Continue shopping
          </a>
        ) : null}
      </div>

      {c.note ? <p className="mt-4 border-t border-border pt-4 text-center text-muted-foreground">{c.note}</p> : null}
    </section>
  )
}
