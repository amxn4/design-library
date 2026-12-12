import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

// Compact inline rating for cards: one star, the number and the review count on one line ("★ 4.7 (1,284)"). Screen
// readers get the whole phrase once ("Rated 4.7 out of 5, 1,284 reviews") instead of the three split pieces.

export type RatingInlineProps = {
  rating: number
  count: number
  /** Top of the scale. */
  max: number
  size: "sm" | "md" | "lg"
  /** BCP 47 locale for the numbers. */
  locale: string
  className?: string
}

export const ratingInlineDefaults: RatingInlineProps = {
  rating: 4.7,
  count: 1284,
  max: 5,
  size: "md",
  locale: "en-GB",
}

const sizes = {
  sm: { text: "text-xs", star: "size-3", gap: "gap-1" },
  md: { text: "text-sm", star: "size-3.5", gap: "gap-1.5" },
  lg: { text: "text-base", star: "size-4", gap: "gap-1.5" },
}

export function RatingInline(props: Partial<RatingInlineProps>) {
  const c = { ...ratingInlineDefaults, ...props }
  const s = sizes[c.size]
  const score = new Intl.NumberFormat(c.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(c.rating)
  const count = new Intl.NumberFormat(c.locale).format(c.count)
  return (
    <p className={cn("inline-flex items-center leading-none text-foreground", s.text, s.gap, c.className)}>
      <span className="sr-only">{`Rated ${score} out of ${c.max}, ${count} ${c.count === 1 ? "review" : "reviews"}`}</span>
      <Star aria-hidden className={cn("shrink-0 fill-foreground text-foreground", s.star)} />
      <span aria-hidden className="font-semibold tabular-nums">
        {score}
      </span>
      <span aria-hidden className="tabular-nums text-muted-foreground">
        ({count})
      </span>
    </p>
  )
}
