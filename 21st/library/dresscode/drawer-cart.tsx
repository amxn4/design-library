"use client"

// A cart that slides in from the right: swipeDirection="right" puts the drawer on that edge, and a swipe to
// the right (or Esc, or a tap outside) closes it. It's 75% of a phone's width and 24rem from sm up. The
// item list scrolls on its own while the total and Checkout stay pinned at the bottom.
import * as React from "react"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

type Line = { id: string; name: string; variant: string; price: number; qty: number }

const START: Line[] = [
  { id: "mug", name: "Stoneware mug", variant: "Sand, 350 ml", price: 24, qty: 2 },
  { id: "tote", name: "Canvas tote", variant: "Natural", price: 32, qty: 1 },
  { id: "beans", name: "House blend beans", variant: "Whole bean, 1 kg", price: 38, qty: 1 },
]

const money = (n: number) => `$${n.toFixed(2)}`

export default function DrawerCartExample() {
  const [lines, setLines] = React.useState(START)
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0)

  function setQty(id: string, qty: number) {
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, qty } : l)).filter((l) => l.qty > 0))
  }

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-xl border px-4 py-3">
      <div className="min-w-0">
        <p className="font-heading font-medium">Harbor Roasters</p>
        <p className="truncate text-sm text-muted-foreground">Free shipping over $75</p>
      </div>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" aria-label={`Cart, ${count} items`} />}>
          <ShoppingBag data-icon="inline-start" />
          <span className="tabular-nums">{count}</span>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Your cart</DrawerTitle>
            <DrawerDescription>
              {count} {count === 1 ? "item" : "items"}
            </DrawerDescription>
          </DrawerHeader>
          {lines.length ? (
            <ul className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4">
              {lines.map((l) => (
                <li key={l.id} className="grid gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{l.name}</p>
                      <p className="text-xs text-muted-foreground">{l.variant}</p>
                    </div>
                    <p className="tabular-nums">{money(l.price * l.qty)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon-xs" aria-label={`One fewer ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>
                      <Minus />
                    </Button>
                    <output className="w-7 text-center tabular-nums" aria-label={`Quantity of ${l.name}`}>
                      {l.qty}
                    </output>
                    <Button variant="outline" size="icon-xs" aria-label={`One more ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>
                      <Plus />
                    </Button>
                    <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label={`Remove ${l.name}`} onClick={() => setQty(l.id, 0)}>
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid flex-1 content-center justify-items-center gap-3 p-4 text-center">
              <p className="text-muted-foreground">Your cart is empty.</p>
              <Button variant="outline" size="sm" onClick={() => setLines(START)}>
                Put the items back
              </Button>
            </div>
          )}
          <DrawerFooter className="gap-3 border-t pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium tabular-nums">{money(subtotal)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {subtotal >= 75 ? "Shipping is free." : `Add ${money(75 - subtotal)} more for free shipping.`} Taxes at checkout.
            </p>
            <Button disabled={!lines.length}>Checkout</Button>
            <DrawerClose render={<Button variant="outline" />}>Keep shopping</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
