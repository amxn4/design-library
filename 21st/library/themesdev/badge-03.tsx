import { cn } from "@/lib/utils"

// Category tag: a topic label above an article title, tinted with one of the theme's five chart colours. The colour
// comes from a hash of the category name, so "Travel" is the same on every page, or from an explicit `hue` (1–5). The
// word is the meaning; the tint only helps scanning. The ground is the chart colour at 15% with foreground text, so it
// stays readable whatever the theme sets, and a small dot in the full chart colour carries the hue.
// With `href` it is a link to the category page.

export type BadgeCategoryTagHue = 1 | 2 | 3 | 4 | 5

export type BadgeCategoryTagProps = {
  name: string
  /** force a chart colour (1–5); by default it is derived from the name */
  hue?: BadgeCategoryTagHue
  /** turns the tag into a link to the category page */
  href?: string
  className?: string
}

export const badgeCategoryTagDefaults: BadgeCategoryTagProps = {
  name: "Travel",
}

// Full class names, so Tailwind finds them.
const hues: Record<BadgeCategoryTagHue, { bg: string; hover: string; dot: string }> = {
  1: { bg: "bg-chart-1/15", hover: "hover:bg-chart-1/25", dot: "bg-chart-1" },
  2: { bg: "bg-chart-2/15", hover: "hover:bg-chart-2/25", dot: "bg-chart-2" },
  3: { bg: "bg-chart-3/15", hover: "hover:bg-chart-3/25", dot: "bg-chart-3" },
  4: { bg: "bg-chart-4/15", hover: "hover:bg-chart-4/25", dot: "bg-chart-4" },
  5: { bg: "bg-chart-5/15", hover: "hover:bg-chart-5/25", dot: "bg-chart-5" },
}

/** A topic tag in a soft hue picked from the category name, optionally a link. */
export function BadgeCategoryTag(props: Partial<BadgeCategoryTagProps>) {
  const c = { ...badgeCategoryTagDefaults, ...props }
  const t = hues[c.hue ?? badgeCategoryTagHue(c.name)]
  const cls = cn(
    "inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-xs leading-none font-semibold whitespace-nowrap text-foreground",
    t.bg,
    c.href && cn("outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring", t.hover),
    c.className
  )
  return c.href ? (
    <a href={c.href} className={cls}>
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />
      {c.name}
    </a>
  ) : (
    <span className={cls}>
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />
      {c.name}
    </span>
  )
}

/** The chart colour a category name maps to; the same name always gives the same one. */
export function badgeCategoryTagHue(name: string): BadgeCategoryTagHue {
  let h = 0
  for (const ch of name.trim().toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return ((h % 5) + 1) as BadgeCategoryTagHue
}
