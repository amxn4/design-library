"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import type { Cart, CommerceAdapter } from "@/registry/cartframe/lib/commerce"

type CartContextValue = {
  cart: Cart | null
  pending: boolean
  error: string | null
  open: boolean
  setOpen(open: boolean): void
  addItem(variantId: string, quantity: number): Promise<void>
  updateQuantity(lineId: string, quantity: number): Promise<void>
  removeLine(lineId: string): Promise<void>
  checkout(): Promise<void>
  /** Re-run the last failed action. */
  retry(): Promise<void>
  dismissError(): void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({
  adapter,
  children,
  onNavigate = (url) => window.location.assign(url),
}: {
  adapter: CommerceAdapter
  children: ReactNode
  /** Called with the checkout URL; inject your router here. */
  onNavigate?: (url: string) => void
}) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const lastFailed = useRef<(() => Promise<void>) | null>(null)

  useEffect(() => {
    adapter.getCart().then(setCart, () => setError("The cart could not be loaded."))
  }, [adapter])

  const run = useCallback(async (action: () => Promise<void>) => {
    setPending(true)
    setError(null)
    try {
      await action()
      lastFailed.current = null
    } catch (e) {
      lastFailed.current = action
      setError(e instanceof Error ? e.message : "Something went wrong.")
    } finally {
      setPending(false)
    }
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      pending,
      error,
      open,
      setOpen,
      addItem: (variantId, quantity) =>
        run(async () => {
          setCart(await adapter.addLine(variantId, quantity))
          setOpen(true)
        }),
      updateQuantity: (lineId, quantity) => run(async () => setCart(await adapter.updateLine(lineId, quantity))),
      removeLine: (lineId) => run(async () => setCart(await adapter.removeLine(lineId))),
      checkout: () =>
        run(async () => {
          if (!cart) return
          // Checkout re-confirms price and stock, so refresh the cart either way: corrected lines
          // with notices on failure, cleared notices on success. A failed refresh keeps the checkout error.
          const refresh = () => adapter.getCart().then(setCart, () => {})
          try {
            const { url } = await adapter.createCheckout(cart.id)
            await refresh()
            setOpen(false)
            onNavigate(url)
          } catch (e) {
            await refresh()
            throw e
          }
        }),
      retry: async () => {
        if (lastFailed.current) await run(lastFailed.current)
      },
      dismissError: () => setError(null),
    }),
    [adapter, cart, error, onNavigate, open, pending, run],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>")
  return ctx
}
