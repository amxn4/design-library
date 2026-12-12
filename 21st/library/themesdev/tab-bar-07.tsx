"use client"
// Underline tabs with a count: real tabs with panels, each tab carrying a small count badge (open invoices, overdue,
// drafts). The selected tab gets a solid underline and a filled badge. Counts above `max` read "99+". Arrow keys,
// Home and End move and select; every panel is in the server HTML and the others are hidden.
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type TabBarUnderlineCountsTab = {
  id: string
  label: string
  /** The number in the badge. Null or left out: no badge. */
  count?: number | null
  /** Shown but not selectable; the arrow keys skip it. */
  disabled?: boolean
  content: ReactNode
}

export type TabBarUnderlineCountsProps = {
  /** Names the tab list for screen readers. */
  label: string
  tabs: TabBarUnderlineCountsTab[]
  /** Id of the tab selected at first. Left out: the first tab that is not disabled. */
  defaultValue?: string
  /** Counts above this read as "max+". */
  max: number
  /** Read after each count by screen readers ("12 invoices"). Null: the number alone. */
  countLabel?: string | null
  /** Called with the tab id when another tab is selected. */
  onChange?: (id: string) => void
  className?: string
}

const panel = (text: string) => <p className="text-muted-foreground">{text}</p>

export const tabBarUnderlineCountsDefaults: TabBarUnderlineCountsProps = {
  label: "Invoices",
  tabs: [
    { id: "open", label: "Open", count: 12, content: panel("12 invoices are waiting for payment, worth € 8,420 in total.") },
    { id: "overdue", label: "Overdue", count: 3, content: panel("3 invoices are past their due date. The oldest is 18 days late.") },
    { id: "paid", label: "Paid", count: 128, content: panel("128 invoices were paid this year. The last one came in this morning.") },
    { id: "drafts", label: "Drafts", count: 0, content: panel("No drafts. Invoices you start and don't send yet are kept here.") },
  ],
  max: 99,
  countLabel: "invoices",
}

/** Tabs with a count badge each and an underline on the selected one. */
export function TabBarUnderlineCounts(props: Partial<TabBarUnderlineCountsProps>) {
  const c = { ...tabBarUnderlineCountsDefaults, ...props }
  const uid = useId()
  const first = c.tabs.find((t) => !t.disabled)?.id ?? c.tabs[0]?.id
  const [value, setValue] = useState(c.tabs.some((t) => t.id === c.defaultValue && !t.disabled) ? c.defaultValue! : first)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const select = (i: number) => {
    const t = c.tabs[i]
    if (!t || t.disabled) return
    setValue(t.id)
    if (t.id !== value) c.onChange?.(t.id)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const on = c.tabs.flatMap((t, j) => (t.disabled ? [] : [j]))
    const p = on.indexOf(i)
    const next =
      e.key === "ArrowRight" ? on[(p + 1) % on.length]
      : e.key === "ArrowLeft" ? on[(p - 1 + on.length) % on.length]
      : e.key === "Home" ? on[0]
      : e.key === "End" ? on[on.length - 1]
      : undefined
    if (next === undefined) return
    e.preventDefault()
    select(next)
    refs.current[next]?.focus()
  }

  return (
    <div className={cn("text-sm text-foreground", c.className)}>
      <div role="tablist" aria-label={c.label} className="flex gap-6 border-b border-border">
        {c.tabs.map((t, i) => {
          const on = t.id === value
          const shown = t.count != null ? (t.count > c.max ? `${c.max}+` : String(t.count)) : null
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              disabled={t.disabled}
              onClick={() => select(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "group/tab relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-sm px-0.5 font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
                on ? "text-foreground" : "text-muted-foreground enabled:hover:text-foreground",
              )}
            >
              {t.label}
              {shown !== null ? (
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs leading-none font-medium tabular-nums transition-colors motion-reduce:transition-none",
                    on ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                  )}
                >
                  {shown}
                  {c.countLabel ? <span className="sr-only"> {c.countLabel}</span> : null}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 bottom-0 h-0.5 rounded-full transition-colors motion-reduce:transition-none",
                  on ? "bg-foreground" : "bg-transparent group-enabled/tab:group-hover/tab:bg-border",
                )}
              />
            </button>
          )
        })}
      </div>
      {c.tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${uid}-panel-${t.id}`}
          aria-labelledby={`${uid}-tab-${t.id}`}
          tabIndex={0}
          hidden={t.id !== value}
          className="mt-4 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t.content}
        </div>
      ))}
    </div>
  )
}
