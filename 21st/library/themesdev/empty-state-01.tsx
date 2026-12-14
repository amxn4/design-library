import type { CSSProperties } from "react"
import { ArrowRight, Package, ShoppingBag, ShoppingCart, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

const icons: Record<string, LucideIcon> = {
  "shopping-bag": ShoppingBag,
  "shopping-cart": ShoppingCart,
  package: Package,
}

export type EmptyCartImage = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop */ fit?: "cover" | "contain" }

export type EmptyCartSuggestion = {
  name: string
  href: string
  image: EmptyCartImage
  /** In minor units (cents). */
  price: number
  /** The price before a sale; only when it really was higher. */
  compareAtPrice?: number
}

export type EmptyStateCartProps = {
  /** Prefix for the ids inside; give each one on a page its own. */
  id: string
  /** Lucide name: "shopping-bag", "shopping-cart" or "package". Null: no icon. */
  icon: "shopping-bag" | "shopping-cart" | "package" | null
  title: string
  message: string
  shopLabel: string
  shopHref: string
  /** A sign-in line for a cart saved on an account. Null hides it. */
  signInHref: string | null
  signInText: string
  suggestionsTitle: string
  /** Two or three small products. Null hides the row. */
  suggestions: EmptyCartSuggestion[] | null
  currency: string
  locale: string
  className?: string
}

export const emptyStateCartDefaults: EmptyStateCartProps = {
  id: "empty-cart",
  icon: "shopping-bag",
  title: "Your cart is empty",
  message: "Nothing in here yet. Every piece is thrown by hand in small batches.",
  shopLabel: "Continue shopping",
  shopHref: "/shop",
  signInHref: "/account/sign-in",
  signInText: "Saved a cart before? Sign in to see it.",
  suggestionsTitle: "Popular this week",
  suggestions: [
    { name: "Oat mug", href: "/products/oat-mug", image: { src: "https://www.themes.dev/r/ui/media/components/commerce/oat-mug.webp", alt: "", width: 600, height: 600 }, price: 1650 },
    { name: "Celadon bowl", href: "/products/celadon-bowl", image: { src: "https://www.themes.dev/r/ui/media/components/commerce/celadon-bowl.webp", alt: "", width: 600, height: 600 }, price: 2400 },
    { name: "Ash plate", href: "/products/ash-plate", image: { src: "https://www.themes.dev/r/ui/media/components/commerce/ash-plate.webp", alt: "", width: 600, height: 600 }, price: 1800, compareAtPrice: 2200 },
  ],
  currency: "EUR",
  locale: "en-IE",
}

function photoFit(img: EmptyCartImage): CSSProperties {
  return { objectFit: img.fit === "contain" ? "contain" : "cover" }
}

/** An empty cart: a short message, the way back to the shop, an optional sign-in line and two or three small suggested products. */
export function EmptyStateCart(props: Partial<EmptyStateCartProps>) {
  const c = { ...emptyStateCartDefaults, ...props }
  const Icon = c.icon ? icons[c.icon] : null
  const money = (cents: number) => new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency }).format(cents / 100)
  const signIn = c.signInText.match(/^(.*?)(Sign in)(.*)$/)

  return (
    <section aria-labelledby={`${c.id}-title`} className={cn("flex w-full flex-col gap-6 text-sm", c.className)}>
      <div className="flex flex-col items-center text-center">
        {Icon ? (
          <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted">
            <Icon aria-hidden="true" className="size-5" />
          </span>
        ) : null}
        <h2 id={`${c.id}-title`} className="text-lg font-semibold">
          {c.title}
        </h2>
        <p className="mt-1 max-w-xs text-muted-foreground">{c.message}</p>
        <a href={c.shopHref} className={cn(buttonVariants({ size: "lg" }), "mt-4 px-4")}>
          {c.shopLabel}
          <ArrowRight aria-hidden="true" />
        </a>
        {c.signInHref ? (
          <p className="mt-3 text-muted-foreground">
            {signIn ? (
              <>
                {signIn[1]}
                <a href={c.signInHref} className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50">
                  {signIn[2]}
                </a>
                {signIn[3]}
              </>
            ) : (
              <a href={c.signInHref} className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50">
                {c.signInText}
              </a>
            )}
          </p>
        ) : null}
      </div>
      {c.suggestions?.length ? (
        <div className="border-t border-border pt-4">
          <h3 className="font-medium">{c.suggestionsTitle}</h3>
          <ul className="mt-3 grid grid-cols-3 gap-3">
            {c.suggestions.slice(0, 3).map((s) => {
              const onSale = s.compareAtPrice != null && s.compareAtPrice > s.price
              return (
                <li key={s.href} className="min-w-0">
                  <a href={s.href} className="group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <img
                      src={s.image.src}
                      alt=""
                      width={s.image.width}
                      height={s.image.height}
                      style={photoFit(s.image)}
                      className="size-12 shrink-0 rounded-md border border-border bg-muted"
                    />
                    <span className="min-w-0">
                      <span className="line-clamp-2 font-medium leading-snug group-hover:underline group-hover:underline-offset-4">{s.name}</span>
                      <span className="block tabular-nums">
                        {onSale ? <span className="sr-only">Now </span> : null}
                        {money(s.price)}
                        {onSale ? (
                          <del className="block text-xs text-muted-foreground">
                            <span className="sr-only">Was </span>
                            {money(s.compareAtPrice!)}
                          </del>
                        ) : null}
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
