"use client"

import { useCart } from "@/registry/cartframe/lib/cart"
import { buttonStyles } from "@/registry/cartframe/lib/styles"

/** Failed cart mutation with a retry; rendered wherever the mutation was triggered. */
export function CartAlert() {
  const { error, retry, dismissError, pending } = useCart()
  if (!error) return null
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-md border border-destructive p-3 text-sm">
      <p>
        <span className="font-semibold text-destructive">Error: </span>
        {error}
      </p>
      <div className="flex gap-2">
        <button type="button" className={buttonStyles.secondary} onClick={retry} disabled={pending}>
          Try again
        </button>
        <button type="button" className={buttonStyles.secondary} onClick={dismissError}>
          Dismiss
        </button>
      </div>
    </div>
  )
}
