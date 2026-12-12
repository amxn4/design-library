import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

// Star display: a row of stars that rounds to half steps, with the number beside it and an optional review count. A
// half star is a filled star clipped over an empty one. Empty stars are outlines, so the value never rests on colour.
// Screen readers get one phrase ("Rated 4.5 out of 5, 1,284 reviews") instead of the glyphs.

export type RatingStarsProps = {
  /** The rating, 0 to max. Shown in half steps. */
  value: number
  /** Number of stars. */
  max: number
  /** Number of reviews behind the value. Leave out for none. */
  count?: number
  /** Word after the count: reviews, ratings. */
  countLabel: string
  /** Show the number ("4.5") beside the stars. */
  showValue: boolean
  size: "sm" | "md" | "lg"
  /** BCP 47 locale for the number format (a decimal comma in nl-NL, de-DE). */
  locale: string
  className?: string
}

export const ratingStarsDefaults: RatingStarsProps = {
  value: 4.5,
  max: 5,
  count: 1284,
  countLabel: "reviews",
  showValue: true,
  size: "md",
  locale: "en-GB",
}

const SIZES = {
  sm: { star: "size-4", value: "text-sm", count: "text-sm", gap: "gap-[1px]" },
  md: { star: "size-5", value: "text-base", count: "text-sm", gap: "gap-[2px]" },
  lg: { star: "size-7", value: "text-2xl", count: "text-sm", gap: "gap-[3px]" },
} as const

export function RatingStars(props: Partial<RatingStarsProps>) {
  const c = { ...ratingStarsDefaults, ...props }
  const s = SIZES[c.size]
  const value = Math.min(c.max, Math.max(0, Math.round(c.value * 2) / 2))
  const num = new Intl.NumberFormat(c.locale, { minimumFractionDigits: 0, maximumFractionDigits: 1 })
  const shown = num.format(c.value)
  const countText = c.count != null ? `${new Intl.NumberFormat(c.locale).format(c.count)} ${c.countLabel}` : null
  return (
    <div className={cn("inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-foreground", c.className)}>
      <span className="sr-only">{`Rated ${shown} out of ${c.max}${countText ? `, ${countText}` : ""}`}</span>
      <span aria-hidden className={cn("inline-flex items-center", s.gap)}>
        {Array.from({ length: c.max }, (_, i) => (
          <StarGlyph key={i} fill={Math.min(1, Math.max(0, value - i))} className={s.star} />
        ))}
      </span>
      {c.showValue ? (
        <span aria-hidden className={cn("font-semibold leading-none tabular-nums", s.value)}>
          {shown}
        </span>
      ) : null}
      {countText ? (
        <span aria-hidden className={cn("leading-none text-muted-foreground tabular-nums", s.count)}>
          ({countText})
        </span>
      ) : null}
    </div>
  )
}

/** One star: 0 empty outline, 0.5 left half filled, 1 filled. */
function StarGlyph({ fill, className }: { fill: number; className?: string }) {
  return (
    <span className={cn("relative inline-block shrink-0", className)}>
      <Star className={cn("absolute inset-0 size-full text-muted-foreground/60", fill === 1 && "fill-foreground text-foreground")} />
      {fill > 0 && fill < 1 ? (
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
          <Star className={cn("max-w-none shrink-0 fill-foreground text-foreground", className)} />
        </span>
      ) : null}
    </span>
  )
}
