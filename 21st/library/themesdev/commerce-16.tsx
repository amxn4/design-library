import { Clock } from "lucide-react"

import { cn } from "@/lib/utils"

export type CommerceStockProps = {
  /** Units in stock; 0 is out of stock. */
  stock: number
  /** At or below this count the line says how many are left. */
  lowAt: number
  /** Same-day dispatch cut-off as shown ("22:00"). Null hides the cut-off line. */
  cutoff: string | null
  /** The cut-off line; {time} becomes the cut-off. */
  cutoffText: string
  /** When an out-of-stock product is expected back ("Back around 14 December"). Null: no line. */
  restock: string | null
  className?: string
}

export const commerceStockDefaults: CommerceStockProps = {
  stock: 18,
  lowAt: 5,
  cutoff: "22:00",
  cutoffText: "Order before {time} and it ships today",
  restock: "Back around 14 December",
}

/** The stock level as three bars and words, with the same-day cut-off under it; never by colour alone. */
export function CommerceStock(props: Partial<CommerceStockProps>) {
  const c = { ...commerceStockDefaults, ...props }
  const out = c.stock <= 0
  const low = !out && c.stock <= c.lowAt
  const level = out ? 0 : low ? 1 : c.stock <= c.lowAt * 3 ? 2 : 3
  const label = out ? "Out of stock" : low ? (c.stock === 1 ? "Only 1 left" : `Only ${c.stock} left`) : "In stock"
  const tone = out ? "text-muted-foreground" : low ? "text-warning" : "text-success"
  const bar = out ? "bg-muted-foreground" : low ? "bg-warning" : "bg-success"

  return (
    <div className={cn("flex flex-col gap-1.5 text-sm", c.className)}>
      <p className="flex items-center gap-2.5">
        <span aria-hidden="true" className="flex items-end gap-0.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn("w-1 rounded-full", i === 0 ? "h-1.5" : i === 1 ? "h-2.5" : "h-3.5", i < level ? bar : "bg-border")}
            />
          ))}
        </span>
        <span className={cn("font-medium", tone)}>{label}</span>
        {!out && !low ? <span className="text-muted-foreground">{c.stock > 99 ? "99+" : c.stock} available</span> : null}
      </p>
      {out ? (
        c.restock ? <p className="pl-6.5 text-muted-foreground">{c.restock}</p> : null
      ) : c.cutoff ? (
        <p className="flex items-center gap-2.5 text-muted-foreground">
          <span aria-hidden="true" className="flex w-4 shrink-0 justify-center"><Clock className="size-3.5" /></span>
          <span>
            {c.cutoffText.split("{time}").map((part, i) =>
              i === 0 ? (
                part
              ) : (
                <span key={i}>
                  <time className="font-medium text-foreground tabular-nums">{c.cutoff}</time>
                  {part}
                </span>
              )
            )}
          </span>
        </p>
      ) : null}
    </div>
  )
}
