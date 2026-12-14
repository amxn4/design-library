// provenance: original
"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { BadgePercent, Bell, ChevronRight, KeyRound, ListChecks, ShieldCheck } from "lucide-react"

import { cn } from "@/lib/utils"
import { RAISED, SURFACE } from "@/components/ui/control-classes"

/* Preferences Card, rebuilt through the ssych-component skill (2026-09-29).
   What changed against the version before it (in git history), and why:
   · no card and no outlined icon tiles: the rows sit on the page, the icon keeps a faint
     fill as its only ground
   · corners of 8px and under (rows were 12, tiles 10)
   · every figure is tabular, so the card number in a hint lines up
   · pointing at a row, or focusing it, dims the others; the chevron still walks in
   · the list names itself to a screen reader and every row carries its own label
   · the entrance is shorter (0.3s, 35ms apart) and hover changes stay under 200ms
   Props are the same. `icon` on a row may now be left out.
   2026-10-02: surfaces at 7% (raised blocks white in light, 12% in dark) so cards read on white and on black.
   2026-10-02 audit: it is a card again, so the name holds: the list sits on the 7% surface,
   rounded 24 with 6px inside, the rows rounded 18 (24 = 18 + 6), and the icon tiles on the
   raised step rounded 8, set 10px in (18 = 8 + 10). Each hint is one short clause, so none
   truncates (one read "Manage your email newsletter, get help, or join our Slack."), and
   hints read at 60%.
   2026-10-02 round 2: the rows are an exchange account's settings in place of generic SaaS
   ones: API keys, two factor, withdrawal whitelist, fee tier and notifications, each with a
   one clause hint short enough to never truncate. */

const EASE = [0.16, 1, 0.3, 1] as const

export interface PreferenceRow {
  icon?: ReactNode
  title: string
  hint: string
}

const iconCls = "h-[15px] w-[15px]"

const DEFAULT_ROWS: PreferenceRow[] = [
  { icon: <KeyRound className={iconCls} />, title: "API keys", hint: "3 active, one with trading rights" },
  { icon: <ShieldCheck className={iconCls} />, title: "Two factor", hint: "On, with an authenticator app" },
  { icon: <ListChecks className={iconCls} />, title: "Withdrawal whitelist", hint: "4 addresses, 24h hold on new ones" },
  { icon: <BadgePercent className={iconCls} />, title: "Fee tier", hint: "VIP 2: 0.02% maker, 0.05% taker" },
  { icon: <Bell className={iconCls} />, title: "Notifications", hint: "Fills, margin calls and funding" },
]

/**
 * Settings list: an icon, a title over a one-line hint, and a chevron that walks in when
 * the row is pointed at. The pointed row takes a faint fill and the others step back.
 */
export function PreferencesCard({
  rows = DEFAULT_ROWS,
  width = 340,
  onSelect,
  className,
}: {
  rows?: PreferenceRow[]
  width?: number
  onSelect?: (title: string) => void
  className?: string
}) {
  const reduced = useReducedMotion()
  const [hot, setHot] = useState<number | null>(null)
  /* only the first paint is staggered; a hover must answer at once */
  const first = useRef(true)
  const entering = first.current
  useEffect(() => {
    first.current = false
  }, [])

  return (
    <div
      style={{ width }}
      /* 24 = 18 (the rows) + 6 padding */
      className={cn("flex max-w-full flex-col rounded-[18px] p-1.5 tabular-nums", SURFACE, className)}
      role="group"
      aria-label={`Preferences, ${rows.length} sections`}
      onPointerLeave={() => setHot(null)}
    >
      {rows.map((r, i) => (
        <motion.button
          key={r.title}
          type="button"
          aria-label={`${r.title}. ${r.hint}`}
          onClick={() => onSelect?.(r.title)}
          onPointerEnter={() => setHot(i)}
          onFocus={() => setHot(i)}
          onBlur={() => setHot(null)}
          className="group flex items-center gap-3 rounded-[14px] px-2.5 py-2.5 text-left outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] motion-reduce:transition-none"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: hot === null || hot === i ? 1 : 0.5, y: 0 }}
          whileTap={reduced ? undefined : { scale: 0.97, transition: { type: "spring", stiffness: 500, damping: 30 } }}
          transition={
            reduced
              ? { duration: 0 }
              : entering
                ? { duration: 0.3, ease: EASE, delay: i * 0.035 }
                : { duration: 0.16, ease: EASE }
          }
        >
          {r.icon ? (
            <span
              aria-hidden
              /* 18 = 8 + the row's 10px inset */
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-[6px] text-foreground/60 transition-colors duration-150 group-hover:text-foreground/90 group-focus-visible:text-foreground/90 motion-reduce:transition-none",
                RAISED,
              )}
            >
              {r.icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-medium text-foreground/90">{r.title}</span>
            <span className="mt-0.5 block truncate text-[11.5px] leading-snug text-foreground/60">{r.hint}</span>
          </span>
          <ChevronRight
            aria-hidden
            strokeWidth={1.8}
            className="h-3.5 w-3.5 shrink-0 -translate-x-1 text-foreground/60 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:translate-x-0 motion-reduce:transition-opacity"
          />
        </motion.button>
      ))}
    </div>
  )
}
// provenance: original
/* Control classes: the library's control material for components that ship on their own
   (2026-10-02, the audit's pattern 11). src/components/library/controls.ts is the site's
   copy; components used to paste its look in as a flat 8% fill "so the file ships alone",
   and those copies never turned white on a raised light surface. These read the same
   tokens WITH a fallback, so they follow the site's raised-surface rule here and still
   draw correctly in a buyer's app that has no such tokens. Shipped beside every component
   that imports it (scripts/build-registry.mjs bundles ui helpers automatically).

   Whole class strings, never assembled from pieces: Tailwind reads this file as text. */

/** how every pill thumb glides between options (layoutId): the spring measured from the
 *  house pages, 440/34, shared by the library switches and the lab screens alike */
export const GLIDE = { type: "spring", stiffness: 440, damping: 34 } as const

/** what is ON in a switcher. Light (his call, 2026-10-02, after the inline slider): a WHITE
 *  pill with a hairline and a soft shadow on the grey track. Dark: the 8% thumb */
export const THUMB =
  "bg-white shadow-[inset_0_0_0_1px_var(--light-outline,rgba(0,0,0,0.09)),0_1px_3px_rgba(0,0,0,0.08)] dark:bg-[var(--control-fill,color-mix(in_oklab,var(--foreground)_8%,transparent))] dark:shadow-[var(--control-shadow,inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_6%,transparent))]"

/** what a switcher's options sit in; its 2px padding is the gap the thumb keeps. Light: a
 *  light grey track with no outline, the white pill sits in it. Dark: a hairline, no fill */
export const TRACK = "rounded-[13.5px] border border-transparent bg-[color-mix(in_srgb,var(--foreground)_5%,var(--background))] p-0.5 dark:border-foreground/[0.04] dark:bg-transparent"

/** an option that is off: the label alone answers the pointer */
export const SEGMENT_OFF = "text-foreground/60 hover:text-foreground/90"

/** a secondary button: the thumb standing alone; size it with h-7 / h-9 and px */
export const BUTTON =
  "inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[var(--control-fill,color-mix(in_oklab,var(--foreground)_8%,transparent))] shadow-[var(--control-shadow,inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_6%,transparent))] text-foreground/90 outline-none transition-[color,background-color,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--control-fill-hover,color-mix(in_oklab,var(--foreground)_12%,transparent))] focus-visible:bg-[var(--control-fill-hover,color-mix(in_oklab,var(--foreground)_12%,transparent))] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100"

/** an icon-only control: no fill at rest, a faint one under the pointer */
export const ICON_BUTTON =
  "inline-flex items-center justify-center rounded-full text-foreground/60 outline-none transition-[color,background-color,scale,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-foreground/[0.06] hover:text-foreground/90 focus-visible:bg-foreground/[0.06] active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100"

/** a field: the track with just enough fill to read as somewhere to type */
export const FIELD =
  "rounded-[14px] border border-foreground/[0.04] bg-[var(--field-fill,color-mix(in_oklab,var(--foreground)_5%,transparent))] text-foreground/90 outline-none transition-[background-color,border-color] duration-150 placeholder:text-foreground/45 focus:border-foreground/[0.12]"

/** the one loud button of a form: 48px, full width, filled with the accent (the dashboards'
 *  Modal primary). A ticket, a swap, a confirm: one of these and nothing louder. It was the
 *  ink pill until 2026-11-11, when the accent became the library's action colour. The fill is
 *  the brighter accent step where the theme has one, else the chart accent every install
 *  carries; the ink on it is the same in both themes. A light line along the top and a darker
 *  one along the bottom give it its edge; hover lifts the fill a step. */
export const BUTTON_PRIMARY =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[var(--color-accent-400,var(--chart-1))] text-[14px] font-medium text-[var(--on-accent,#0e0e0e)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45),inset_0_-1px_0_0_rgba(0,0,0,0.16)] outline-none transition-[background-color,scale,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[color-mix(in_srgb,var(--color-accent-400,var(--chart-1))_78%,white)] focus-visible:bg-[color-mix(in_srgb,var(--color-accent-400,var(--chart-1))_78%,white)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100"

/** a component's own card, field or block (spec 14.8). Dark: a #121212 fill on black. Light
 *  (his call, 2026-10-02: "on light the card background is too dark, it can just be white, a
 *  quiet outline and a small shadow"): white, a 1px hairline (the --light-outline token, or 9% ink in an app without it) and a
 *  barely there shadow,
 *  drawn as box shadows so the outline takes no layout */
export const SURFACE =
  "bg-background shadow-[inset_0_0_0_1px_var(--light-outline,color-mix(in_srgb,var(--foreground)_9%,transparent)),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))] dark:shadow-none"

/** a block sitting ON a surface: a faint 4% grey inside a white card in light, #1f1f1f in dark */
export const RAISED = "bg-[color-mix(in_srgb,var(--foreground)_4%,var(--background))] dark:bg-[color-mix(in_srgb,var(--foreground)_12%,var(--background))]"
