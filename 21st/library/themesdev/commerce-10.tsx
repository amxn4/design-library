"use client"

import * as React from "react"
import { Undo2, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type CommerceMiniCartImage = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop */ fit?: "cover" | "contain" }

export type CommerceMiniCartItem = {
  name: string
  href: string
  image: CommerceMiniCartImage
  /** Chosen option values in order, shown joined: ["Speckled oat", "1 litre"]. */
  options?: string[]
  /** Price of one, in minor units (cents). */
  unitPrice: number
  /** The price of one before a sale; set only when it really was higher. */
  compareAtPrice?: number
  quantity: number
}

export type CommerceMiniCartRowProps = {
  item: CommerceMiniCartItem
  currency: string
  locale: string
  /** Called on remove; the row offers undo in its place. */
  onRemove?: () => void
  /** Puts the line back after a remove. */
  onUndo?: () => void
  className?: string
}

export const commerceMiniCartRowDefaults: CommerceMiniCartRowProps = {
  item: {
    name: "Speckled jug",
    href: "/products/speckled-jug",
    image: { src: "https://www.themes.dev/r/ui/media/components/commerce/speckle-jug.webp", alt: "", width: 600, height: 600 },
    options: ["Speckled oat", "1 litre"],
    unitPrice: 3800,
    quantity: 2,
  },
  currency: "EUR",
  locale: "en-IE",
}

function photoFit(img: CommerceMiniCartImage): React.CSSProperties {
  return { objectFit: img.fit === "contain" ? "contain" : "cover" }
}

/** A tight cart-drawer line: small photo, name, options and quantity as text, the line total and a remove with undo. */
export function CommerceMiniCartRow(props: Partial<CommerceMiniCartRowProps>) {
  const c = { ...commerceMiniCartRowDefaults, ...props }
  const it = c.item
  const [removed, setRemoved] = React.useState(false)
  const moved = React.useRef(false)
  const undoRef = React.useRef<HTMLButtonElement>(null)
  const removeRef = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const money = (cents: number) =>
    new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency }).format(cents / 100)
  const onSale = it.compareAtPrice != null && it.compareAtPrice > it.unitPrice

  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    if (removed) undoRef.current?.focus()
    else removeRef.current?.focus()
  }, [removed])

  return (
    <div className={cn("w-full text-sm", c.className)}>
      {removed ? (
        <div className="flex min-h-14 items-center justify-between gap-3">
          <p className="min-w-0 truncate text-muted-foreground">
            <span className="font-medium text-foreground">{it.name}</span> removed
          </p>
          <Button
            ref={undoRef}
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => {
              moved.current = true
              setRemoved(false)
              c.onUndo?.()
            }}
          >
            <Undo2 aria-hidden="true" />
            Undo
          </Button>
        </div>
      ) : (
        <div role="group" aria-labelledby={`${id}-name`} className="flex items-center gap-3">
          <img
            src={it.image.src}
            alt=""
            width={it.image.width}
            height={it.image.height}
            style={photoFit(it.image)}
            className="size-14 shrink-0 rounded-md border border-border bg-muted"
          />
          <div className="min-w-0 flex-1">
            <p id={`${id}-name`} className="line-clamp-2 font-medium leading-snug">
              <a
                href={it.href}
                className="rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {it.name}
              </a>
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {it.options?.length ? <>{it.options.join(" · ")} · </> : null}
              <span className="tabular-nums">Qty {it.quantity}</span>
            </p>
          </div>
          <p className="shrink-0 text-right tabular-nums">
            <span className="block font-medium">{money(it.unitPrice * it.quantity)}</span>
            {onSale ? (
              <del className="block text-xs text-muted-foreground">
                <span className="sr-only">Was </span>
                {money(it.compareAtPrice! * it.quantity)}
              </del>
            ) : null}
          </p>
          <Button
            ref={removeRef}
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={`Remove ${it.name}`}
            className="-mr-2 shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => {
              moved.current = true
              setRemoved(true)
              c.onRemove?.()
            }}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>
      )}
      <span role="status" className="sr-only">
        {removed ? `${it.name} removed from your cart` : ""}
      </span>
    </div>
  )
}
