"use client"

import * as React from "react"
import { Minus, Plus, ShoppingBag, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

export type DrawerCartItem = {
  id: string
  title: string
  /** one muted line under the title: size, colour, … */
  detail?: string
  /** unit price in major units (19.5 = 19.50) */
  price: number
  quantity: number
  image: string
  alt?: string
}

export type DrawerCartProps = {
  id: string
  openLabel: string
  title: string
  items: DrawerCartItem[]
  currency: string
  locale: string
  totalLabel: string
  note: string
  checkoutLabel: string
  emptyTitle: string
  emptyText: string
  emptyActionLabel: string
  /** the drawer is open (controlled) */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** called when the lines change (quantity or removal) */
  onItemsChange?: (items: DrawerCartItem[]) => void
  /** called with the ticked lines when checkout is pressed */
  onCheckout?: (items: DrawerCartItem[]) => void
  /** draw the panel inside the nearest `relative` parent instead of over the page (previews, sheets) */
  contained?: boolean
  className?: string
}

export const drawerCartDefaults: DrawerCartProps = {
  id: "drawer-cart",
  openLabel: "Basket",
  title: "Your basket",
  items: [
    {
      id: "mug",
      title: "Speckled stoneware mug",
      detail: "Cream, 300 ml",
      price: 18,
      quantity: 2,
      image: "https://www.themes.dev/r/ui/media/components/drawer/drawer-cart/mug.webp",
      alt: "A cream speckled stoneware mug",
    },
    {
      id: "tote",
      title: "Linen market tote",
      detail: "Natural, leather handles",
      price: 34.5,
      quantity: 1,
      image: "https://www.themes.dev/r/ui/media/components/drawer/drawer-cart/tote.webp",
      alt: "A natural linen tote bag with leather handles",
    },
    {
      id: "vase",
      title: "Bud vase with dried grass",
      detail: "Sage green",
      price: 26,
      quantity: 1,
      image: "https://www.themes.dev/r/ui/media/components/drawer/drawer-cart/vase.webp",
      alt: "A sage green ceramic bud vase with a dried grass stem",
    },
  ],
  currency: "EUR",
  locale: "en-NL",
  totalLabel: "Total",
  note: "Delivery and any discount code are added at checkout.",
  checkoutLabel: "Check out",
  emptyTitle: "Your basket is empty",
  emptyText: "Things you add show up here, ready to check out.",
  emptyActionLabel: "Keep browsing",
}

type DrawerSide = "right" | "left" | "bottom"

/**
 * The panel, scrim and behaviour every drawer shares: role="dialog" + aria-modal, focus moves in (to [data-autofocus],
 * else the panel) and back to the trigger on close, Tab is trapped, Escape and the scrim close it, body scroll is
 * locked on a real page, and the slide is dropped under prefers-reduced-motion. Mounted only while open.
 */
function DrawerShell({
  side,
  contained,
  labelledBy,
  onClose,
  returnFocusTo,
  className,
  children,
}: {
  side: DrawerSide
  contained?: boolean
  labelledBy: string
  onClose: () => void
  returnFocusTo: React.RefObject<HTMLElement | null>
  className?: string
  children: React.ReactNode
}) {
  const panelRef = React.useRef<HTMLDivElement>(null)
  const [shown, setShown] = React.useState(false)

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true))
    const before = document.body.style.overflow
    if (!contained) document.body.style.overflow = "hidden"
    const panel = panelRef.current
    ;(panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel)?.focus({ preventScroll: true })
    const trigger = returnFocusTo.current
    return () => {
      cancelAnimationFrame(raf)
      if (!contained) document.body.style.overflow = before
      trigger?.focus()
    }
  }, [contained, returnFocusTo])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== "Tab" || !panelRef.current) return
    const nodes = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>("a[href],button,input,select,textarea,[tabindex]")
    ).filter((n) => !n.matches('[disabled],[tabindex="-1"],[aria-hidden="true"]') && n.getClientRects().length > 0)
    if (nodes.length === 0) {
      e.preventDefault()
      return
    }
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === panelRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      className={cn(
        contained ? "absolute" : "fixed",
        "inset-0 z-50 flex overflow-hidden",
        side === "bottom" ? "items-end justify-center" : side === "left" ? "justify-start" : "justify-end"
      )}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-foreground/30 transition-opacity duration-300 motion-reduce:transition-none dark:bg-background/70",
          shown ? "opacity-100" : "opacity-0"
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={cn(
          "relative flex min-h-0 flex-col bg-background text-foreground shadow-xl outline-none transition-transform duration-300 ease-out motion-reduce:transition-none",
          side === "right" && cn("h-full w-96 max-w-full border-l border-border", shown ? "translate-x-0" : "translate-x-full"),
          side === "left" && cn("h-full w-96 max-w-full border-r border-border", shown ? "translate-x-0" : "-translate-x-full"),
          side === "bottom" && cn("max-h-5/6 w-full max-w-xl rounded-t-2xl border border-b-0 border-border", shown ? "translate-y-0" : "translate-y-full"),
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** open / defaultOpen / onOpenChange, controlled or not. */
function useOpenState(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: ((open: boolean) => void) | undefined) {
  const [inner, setInner] = React.useState(!!defaultOpen)
  const value = open ?? inner
  const set = (next: boolean) => {
    if (open === undefined) setInner(next)
    onOpenChange?.(next)
  }
  return [value, set] as const
}

/** A right-hand basket drawer: ticked lines with thumbnail, quantity and remove, and a sticky footer with the total and checkout. */
export function DrawerCart(props: Partial<DrawerCartProps>) {
  const c = { ...drawerCartDefaults, ...props }
  const [open, setOpen] = useOpenState(c.open, c.defaultOpen, c.onOpenChange)
  const [lines, setLines] = React.useState(c.items)
  const [ticked, setTicked] = React.useState<Record<string, boolean>>({})
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const titleId = `${c.id}-title`
  const money = React.useMemo(() => new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency }), [c.locale, c.currency])

  const isOn = (id: string) => ticked[id] !== false
  const chosen = lines.filter((l) => isOn(l.id))
  const total = chosen.reduce((sum, l) => sum + l.price * l.quantity, 0)
  const count = lines.reduce((sum, l) => sum + l.quantity, 0)

  const update = (next: DrawerCartItem[]) => {
    setLines(next)
    c.onItemsChange?.(next)
  }
  const step = (id: string, by: number) =>
    update(lines.map((l) => (l.id === id ? { ...l, quantity: Math.max(1, l.quantity + by) } : l)))
  const remove = (id: string) => update(lines.filter((l) => l.id !== id))
  const close = () => setOpen(false)

  return (
    <div className={cn(c.contained ? "contents" : "inline-flex", c.className)}>
      <Button ref={triggerRef} type="button" variant="outline" size="lg" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <ShoppingBag aria-hidden="true" />
        {c.openLabel}
        <span className="text-muted-foreground tabular-nums">{count}</span>
      </Button>
      {open ? (
        <DrawerShell side="right" contained={c.contained} labelledBy={titleId} onClose={close} returnFocusTo={triggerRef}>
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
            <h2 id={titleId} tabIndex={-1} data-autofocus className="text-lg font-semibold outline-none">
              {c.title}
            </h2>
            <Button type="button" variant="ghost" size="icon-lg" aria-label="Close basket" className="-mr-2" onClick={close}>
              <X aria-hidden="true" />
            </Button>
          </div>
          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ShoppingBag aria-hidden="true" className="size-5" />
              </span>
              <p className="text-base font-medium">{c.emptyTitle}</p>
              <p className="text-sm text-muted-foreground">{c.emptyText}</p>
              <Button type="button" size="lg" className="mt-2" onClick={close}>
                {c.emptyActionLabel}
              </Button>
            </div>
          ) : (
            <>
              <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                {lines.map((l) => (
                  <li key={l.id} className="flex items-start gap-3 border-b border-border px-5 py-4 last:border-b-0">
                    <Checkbox
                      checked={isOn(l.id)}
                      onCheckedChange={(v) => setTicked((s) => ({ ...s, [l.id]: !!v }))}
                      aria-label={`Include ${l.title}`}
                      className="mt-1 rounded-sm"
                    />
                    <img src={l.image} alt={l.alt ?? ""} width={64} height={64} loading="lazy" className="size-16 shrink-0 rounded-lg bg-muted object-cover" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="text-sm font-medium">{l.title}</p>
                      {l.detail ? <p className="text-sm text-muted-foreground">{l.detail}</p> : null}
                      <p className="text-sm font-semibold tabular-nums">{money.format(l.price * l.quantity)}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <Button type="button" variant="outline" size="icon-lg" aria-label={`One fewer ${l.title}`} disabled={l.quantity <= 1} onClick={() => step(l.id, -1)}>
                            <Minus aria-hidden="true" />
                          </Button>
                          <span role="status" className="w-8 text-center text-sm tabular-nums">
                            {l.quantity}
                          </span>
                          <Button type="button" variant="outline" size="icon-lg" aria-label={`One more ${l.title}`} onClick={() => step(l.id, 1)}>
                            <Plus aria-hidden="true" />
                          </Button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(l.id)}
                          aria-label={`Remove ${l.title}`}
                          className="rounded-sm text-sm underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-3 border-t border-border px-5 py-4">
                <div className="flex items-end justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">{c.totalLabel}</span>
                    <span className="text-2xl font-semibold tabular-nums">{money.format(total)}</span>
                  </div>
                  <Button type="button" size="lg" disabled={chosen.length === 0} onClick={() => c.onCheckout?.(chosen)}>
                    {c.checkoutLabel}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">{c.note}</p>
              </div>
            </>
          )}
        </DrawerShell>
      ) : null}
    </div>
  )
}
