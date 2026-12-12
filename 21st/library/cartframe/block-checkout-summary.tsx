"use client"

import { cn } from "@/lib/utils"
import { useCart } from "@/registry/cartframe/lib/cart"
import { buttonStyles, container } from "@/registry/cartframe/lib/styles"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"
import { OrderSummary } from "@/registry/cartframe/ui/order-summary"
import { Price } from "@/registry/cartframe/ui/price"

/**
 * Landing page for the demo adapter's checkout handoff: shows what was handed off and says plainly that nothing
 * was paid or ordered. With a real adapter, checkout redirects to the provider's hosted checkout instead.
 */
export function CheckoutSummary({
  cartTitle = "Cart",
  orderNote,
  backHref,
  className,
}: {
  cartTitle?: string
  orderNote?: string
  backHref: string
  className?: string
}) {
  const { cart } = useCart()
  return (
    <div className={cn(container, "flex max-w-xl flex-col gap-6 pt-(--cf-section-y)", className)}>
      <p className="w-fit rounded-md border border-border px-2 py-1 text-xs font-medium tracking-wide uppercase">Simulated checkout</p>
      <h1 className="cf-heading text-3xl sm:text-4xl">Checkout handoff reached</h1>
      <p className="text-muted-foreground">
        This demo stops here. No payment is taken and no order is created. With a real commerce adapter, this step redirects to the
        provider&apos;s hosted checkout.
      </p>
      {cart && cart.lines.length > 0 ? (
        <section aria-labelledby="handoff-title" className="flex flex-col gap-4 rounded-lg border border-border p-5">
          <h2 id="handoff-title" className="cf-heading text-lg">
            {cartTitle} handed off
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            {cart.lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-4">
                <span>
                  {l.quantity} × {l.productTitle} <span className="text-muted-foreground">({l.variantTitle})</span>
                </span>
                <Price money={l.lineTotal} />
              </li>
            ))}
          </ul>
          <OrderSummary cart={cart} note={orderNote} className="border-t border-border pt-4" />
        </section>
      ) : (
        <p>The {cartTitle.toLowerCase()} is empty.</p>
      )}
      <RouterLink href={backHref} className={`${buttonStyles.secondary} w-fit`}>
        Back to the store
      </RouterLink>
    </div>
  )
}
