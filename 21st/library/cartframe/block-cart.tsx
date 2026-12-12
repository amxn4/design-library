"use client"

import { cn } from "@/lib/utils"
import { useCart } from "@/registry/cartframe/lib/cart"
import { buttonStyles, focusRing } from "@/registry/cartframe/lib/styles"
import { CartCheckout, CartLines } from "@/registry/cartframe/ui/cart-drawer"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"

/** Full-page cart: line items beside a sticky summary. Same cart state and actions as the drawer. */
export function CartPage({
  title = "Cart",
  productHref,
  continueHref,
  linkAs,
  orderNote,
  checkoutNote,
  className,
}: {
  title?: string
  productHref(handle: string): string
  /** Where "Continue shopping" goes. */
  continueHref: string
  linkAs?: LinkLike
  orderNote?: string
  checkoutNote?: string
  className?: string
}) {
  const Link = linkAs ?? RouterLink
  const { cart } = useCart()
  const empty = !cart?.lines.length
  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="cf-heading text-3xl sm:text-4xl">
          {title} {cart && cart.totalQuantity > 0 && <span className="text-muted-foreground">({cart.totalQuantity})</span>}
        </h1>
        <Link href={continueHref} className={cn("text-sm underline underline-offset-4", focusRing)}>
          Continue shopping
        </Link>
      </div>
      {!cart ? (
        <p className="text-muted-foreground">Loading {title.toLowerCase()}…</p>
      ) : empty ? (
        <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-border p-8">
          <p className="cf-heading text-xl">Your {title.toLowerCase()} is empty</p>
          <Link href={continueHref} className={buttonStyles.primary}>
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <CartLines title={title} productHref={productHref} linkAs={Link} className="border-y border-border" />
          <aside aria-label="Order summary" className="flex flex-col gap-4 rounded-lg border border-border p-5 lg:sticky lg:top-4">
            <CartCheckout orderNote={orderNote} checkoutNote={checkoutNote} />
          </aside>
        </div>
      )}
    </div>
  )
}
