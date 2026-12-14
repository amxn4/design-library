"use client"

import { useId, useMemo, useRef, useState } from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

gsap.registerPlugin(useGSAP)

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ChangelogTag = "Added" | "Improved" | "Fixed"
export type ChangelogFilter = "all" | "since-last-visit"
export type ChangelogTheme = "dark" | "light"

export interface ChangelogEntry {
  id: string
  /** "YYYY-MM-DD" (read as local midnight), any Date.parse string, or a Date */
  date: string | Date
  title: string
  body?: string
  tag: ChangelogTag
}

export interface ChangelogFeedLabels {
  changelog: string
  lastVisit: string
  sinceLastVisit: string
  newMark: string
  beforeLastVisit: string
  hidden: (count: number) => string
  showAll: string
  upToDate: (lastVisit: string) => string
  count: (newCount: number, total: number, filtered: boolean, lastVisit: string) => string
  toLight: string
  toDark: string
  tags: Record<ChangelogTag, string>
}

export interface ChangelogFeedProps {
  productName?: string
  entries: ChangelogEntry[]
  /** Entries dated after this get the New mark. Leave it out to hide the mark and the filter. */
  lastVisitAt?: string | Date
  filter?: ChangelogFilter
  defaultFilter?: ChangelogFilter
  onFilterChange?: (filter: ChangelogFilter) => void
  theme?: ChangelogTheme
  defaultTheme?: ChangelogTheme
  onThemeChange?: (theme: ChangelogTheme) => void
  showThemeToggle?: boolean
  heading?: string
  /** Small line under the feed, e.g. "Demo UI, dummy data" */
  note?: string
  labels?: Partial<ChangelogFeedLabels>
  formatDate?: (date: Date) => string
  /** Injects the Schibsted Grotesk Google Fonts link (falls back to the system sans) */
  loadFonts?: boolean
  className?: string
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
const defaultFormat = (d: Date) => `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`

const defaultLabels: ChangelogFeedLabels = {
  changelog: "Changelog",
  lastVisit: "Your last visit",
  sinceLastVisit: "Since last visit",
  newMark: "New",
  beforeLastVisit: "Before your last visit",
  hidden: (n) => `${n} earlier ${n === 1 ? "update" : "updates"} hidden`,
  showAll: "Show all",
  upToDate: (d) => `You're up to date. Nothing new since ${d}.`,
  count: (n, total, filtered, d) =>
    filtered ? `Showing ${n} new of ${total} updates` : `${n} new since ${d} · ${total} updates`,
  toLight: "Light mode",
  toDark: "Dark mode",
  tags: { Added: "Added", Improved: "Improved", Fixed: "Fixed" },
}

const THEMES: Record<ChangelogTheme, Record<string, string>> = {
  dark: { "--cf-bg": "#161410", "--cf-ink": "#EFE7D6", "--cf-muted": "#A39A88", "--cf-rule": "rgba(239,231,214,0.2)", "--cf-hover": "rgba(239,231,214,0.06)" },
  light: { "--cf-bg": "#EFE7D6", "--cf-ink": "#161410", "--cf-muted": "#5A5246", "--cf-rule": "rgba(22,20,16,0.22)", "--cf-hover": "rgba(22,20,16,0.05)" },
}

function toDate(d: string | Date) {
  if (d instanceof Date) return d
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d)
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(d)
}
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

const caps = "text-[13px] font-medium uppercase tracking-[0.14em] tabular-nums"
const focusRing = "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--cf-ink)]"

function NewMark({ label }: { label: string }) {
  return (
    <span
      data-new-mark
      className="inline-flex h-6 shrink-0 items-center gap-1.5 bg-[#C9892A] px-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#161410]"
    >
      <svg aria-hidden="true" width="7" height="7" viewBox="0 0 7 7" className="shrink-0">
        <path d="M3.5 0 7 3.5 3.5 7 0 3.5Z" fill="currentColor" />
      </svg>
      {label}
    </span>
  )
}

function Entry({ entry, isNew, labels }: { entry: ChangelogEntry; isNew: boolean; labels: ChangelogFeedLabels }) {
  const [open, setOpen] = useState(false)
  const scope = useRef<HTMLLIElement>(null)
  const first = useRef(true)
  const bodyId = useId()

  useGSAP(
    () => {
      const body = scope.current?.querySelector<HTMLElement>("[data-entry-body]")
      if (!body) return
      if (first.current || reducedMotion()) {
        gsap.set(body, open ? { height: "auto", autoAlpha: 1 } : { height: 0, autoAlpha: 0 })
        first.current = false
        return
      }
      gsap.to(body, open
        ? { height: "auto", autoAlpha: 1, duration: 0.32, ease: "power3.out", overwrite: true }
        : { height: 0, autoAlpha: 0, duration: 0.22, ease: "power2.in", overwrite: true })
    },
    { dependencies: [open], scope },
  )

  const row = (
    <>
      <span className={cn(caps, "basis-full pt-[3px] text-[var(--cf-muted)] @md:w-[6.5rem] @md:shrink-0 @md:basis-auto")}>{labels.tags[entry.tag]}</span>
      <span className="min-w-0 flex-1 text-[17px] font-medium leading-snug tracking-[-0.01em] text-pretty">{entry.title}</span>
      {isNew && <NewMark label={labels.newMark} />}
    </>
  )

  return (
    <li ref={scope} data-entry={entry.id} data-new={isNew || undefined} className="border-t border-[var(--cf-rule)] first:border-t-0">
      {entry.body ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              "group flex w-full cursor-pointer flex-wrap items-start gap-x-4 gap-y-1 @md:flex-nowrap bg-transparent py-4 pr-1 text-left text-[var(--cf-ink)] transition-colors duration-150 ease-out hover:bg-[var(--cf-hover)] motion-reduce:transition-none",
              focusRing,
            )}
          >
            {row}
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" className="mt-[5px] shrink-0 text-[var(--cf-muted)] group-hover:text-[var(--cf-ink)]">
              <path d="M1 7h12" stroke="currentColor" strokeWidth="1.25" />
              <path d="M7 1v12" stroke="currentColor" strokeWidth="1.25" className={cn("origin-center transition-transform duration-200 ease-out motion-reduce:transition-none", open && "scale-y-0")} />
            </svg>
          </button>
          <div id={bodyId} data-entry-body role="region" aria-label={entry.title} className="h-0 overflow-hidden opacity-0" inert={!open}>
            <p className="m-0 max-w-[60ch] pb-5 text-[15px] leading-relaxed text-[var(--cf-muted)] text-pretty @md:pl-[7.5rem]">{entry.body}</p>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap items-start gap-x-4 gap-y-1 py-4 pr-1 @md:flex-nowrap">{row}<span className="w-[14px] shrink-0" /></div>
      )}
    </li>
  )
}

export function ChangelogFeed({
  productName = "Ply",
  entries,
  lastVisitAt,
  filter: filterProp,
  defaultFilter = "all",
  onFilterChange,
  theme: themeProp,
  defaultTheme = "dark",
  onThemeChange,
  showThemeToggle = true,
  heading,
  note,
  labels: labelsProp,
  formatDate = defaultFormat,
  loadFonts = true,
  className,
}: ChangelogFeedProps) {
  const labels = { ...defaultLabels, ...labelsProp, tags: { ...defaultLabels.tags, ...labelsProp?.tags } }
  const [filterState, setFilterState] = useState<ChangelogFilter>(defaultFilter)
  const [themeState, setThemeState] = useState<ChangelogTheme>(defaultTheme)
  const theme = themeProp ?? themeState
  const root = useRef<HTMLElement>(null)
  const firstFilter = useRef(true)
  const countId = useId()

  const lastVisit = lastVisitAt == null ? null : toDate(lastVisitAt)
  const lastVisitLabel = lastVisit ? formatDate(lastVisit) : ""
  const filter: ChangelogFilter = lastVisit ? (filterProp ?? filterState) : "all"
  const filtered = filter === "since-last-visit"

  const groups = useMemo(() => {
    const map = new Map<string, { key: string; date: Date; items: { entry: ChangelogEntry; isNew: boolean }[] }>()
    for (const entry of entries) {
      const d = toDate(entry.date)
      const key = dayKey(d)
      const isNew = !!lastVisit && d.getTime() > lastVisit.getTime()
      if (!map.has(key)) map.set(key, { key, date: d, items: [] })
      map.get(key)!.items.push({ entry, isNew })
    }
    return [...map.values()]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .map((g) => ({ ...g, isNew: g.items.some((i) => i.isNew) }))
  }, [entries, lastVisit?.getTime()]) // eslint-disable-line react-hooks/exhaustive-deps

  const newCount = groups.reduce((n, g) => n + g.items.filter((i) => i.isNew).length, 0)
  const olderCount = entries.length - newCount
  const firstOld = groups.findIndex((g) => !g.isNew)

  const setFilter = (f: ChangelogFilter) => {
    if (filterProp === undefined) setFilterState(f)
    onFilterChange?.(f)
  }
  const setTheme = (t: ChangelogTheme) => {
    if (themeProp === undefined) setThemeState(t)
    onThemeChange?.(t)
  }

  useGSAP(
    () => {
      if (reducedMotion()) return
      gsap.from("[data-entry]", { y: 10, autoAlpha: 0, duration: 0.5, ease: "power3.out", stagger: 0.04, clearProps: "transform,opacity,visibility" })
      gsap.from("[data-new-mark]", { scale: 0.6, autoAlpha: 0, duration: 0.36, ease: "back.out(1.6)", stagger: 0.05, delay: 0.3, clearProps: "transform,opacity,visibility" })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      const older = gsap.utils.toArray<HTMLElement>("[data-group-old]")
      if (!older.length) return
      if (firstFilter.current || reducedMotion()) {
        gsap.set(older, filtered ? { height: 0, autoAlpha: 0 } : { height: "auto", autoAlpha: 1 })
        firstFilter.current = false
        return
      }
      gsap.to(older, filtered
        ? { height: 0, autoAlpha: 0, duration: 0.45, ease: "power3.inOut", stagger: { each: 0.04, from: "end" }, overwrite: true }
        : { height: "auto", autoAlpha: 1, duration: 0.5, ease: "power3.out", stagger: 0.04, overwrite: true })
    },
    { dependencies: [filtered], scope: root },
  )

  return (
    <section
      ref={root}
      data-changelog-feed
      data-theme={theme}
      aria-label={`${productName} ${labels.changelog}`}
      style={THEMES[theme] as React.CSSProperties}
      className={cn(
        "@container w-full bg-[var(--cf-bg)] text-[var(--cf-ink)] antialiased [font-family:'Schibsted_Grotesk',ui-sans-serif,system-ui,sans-serif] selection:bg-[#C9892A] selection:text-[#161410]",
        className,
      )}
    >
      {loadFonts && (
        <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700&display=swap" />
      )}
      <div className="mx-auto flex min-h-[inherit] w-full max-w-screen-2xl flex-col px-5 py-6 @3xl:px-12 @3xl:py-10">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--cf-rule)] pb-4">
          <p className="m-0 flex items-baseline gap-3">
            <span className="text-[20px] font-bold tracking-[-0.02em]">{productName}</span>
            <span className={cn(caps, "text-[var(--cf-muted)]")}>{labels.changelog}</span>
          </p>
          {showThemeToggle && (
            <button
              type="button"
              aria-pressed={theme === "light"}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={cn(caps, "cursor-pointer bg-transparent px-1 py-2 text-[var(--cf-ink)] underline decoration-1 underline-offset-[5px] hover:decoration-2", focusRing)}
            >
              {theme === "dark" ? labels.toLight : labels.toDark}
            </button>
          )}
        </div>

        <div className="grid flex-1 gap-10 pt-8 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:gap-16 @4xl:pt-14">
          <header className="flex flex-col gap-8 @4xl:sticky @4xl:top-10 @4xl:self-start">
            <h2 className="m-0 max-w-[12ch] text-[44px] font-medium leading-[0.95] tracking-[-0.035em] text-balance @3xl:text-[64px] @6xl:text-[76px]">
              {heading ?? `What's new in ${productName}`}
            </h2>
            {lastVisit && (
              <div className="flex flex-col gap-5 border-t border-[var(--cf-rule)] pt-5">
                <p className={cn(caps, "m-0 flex flex-wrap gap-x-3 text-[var(--cf-muted)]")}>
                  {labels.lastVisit}
                  <time dateTime={lastVisit.toISOString()} className="text-[var(--cf-ink)]">{lastVisitLabel}</time>
                </p>
                <button
                  type="button"
                  role="switch"
                  aria-checked={filtered}
                  aria-describedby={countId}
                  data-filter-switch
                  onClick={() => setFilter(filtered ? "all" : "since-last-visit")}
                  className={cn("group flex w-fit cursor-pointer items-center gap-3 bg-transparent py-1 pr-2 text-left text-[var(--cf-ink)]", focusRing)}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-[var(--cf-ink)] transition-colors duration-200 ease-out motion-reduce:transition-none",
                      filtered ? "bg-[var(--cf-ink)]" : "bg-transparent",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute left-[3px] size-4 rounded-full transition-[translate,background-color] duration-200 ease-out motion-reduce:transition-none",
                        filtered ? "translate-x-5 bg-[var(--cf-bg)]" : "translate-x-0 bg-[var(--cf-ink)]",
                      )}
                    />
                  </span>
                  <span className="text-[17px] font-medium">{labels.sinceLastVisit}</span>
                </button>
                <p id={countId} aria-live="polite" data-count className="m-0 text-[15px] tabular-nums text-[var(--cf-muted)]">
                  {labels.count(newCount, entries.length, filtered, lastVisitLabel)}
                </p>
              </div>
            )}
          </header>

          <ol className="m-0 list-none p-0">
            {groups.map((g, gi) => {
              const old = !!lastVisit && !g.isNew
              return (
                <li key={g.key}>
                  {lastVisit && gi === firstOld && (
                    <div data-divider className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--cf-ink)] py-4">
                      <span className={cn(caps, "text-[var(--cf-muted)]")}>
                        {!filtered ? labels.beforeLastVisit : newCount === 0 ? labels.upToDate(lastVisitLabel) : labels.hidden(olderCount)}
                      </span>
                      {filtered && (
                        <button
                          type="button"
                          onClick={() => setFilter("all")}
                          className={cn(caps, "cursor-pointer bg-transparent px-1 py-1 text-[var(--cf-ink)] underline decoration-1 underline-offset-[5px] hover:decoration-2", focusRing)}
                        >
                          {labels.showAll}
                        </button>
                      )}
                    </div>
                  )}
                  <div
                    data-group={g.key}
                    data-group-old={old || undefined}
                    inert={old && filtered}
                    className="overflow-hidden"
                  >
                    <section aria-labelledby={`${countId}-${g.key}`} className="grid gap-x-8 border-t border-[var(--cf-rule)] pt-4 pb-6 @2xl:grid-cols-[8.5rem_minmax(0,1fr)]">
                      <h3 id={`${countId}-${g.key}`} className={cn(caps, "m-0 pt-4 pb-1 font-semibold text-[var(--cf-ink)]")}>
                        <time dateTime={g.key}>{formatDate(g.date)}</time>
                      </h3>
                      <ul className="m-0 list-none p-0">
                        {g.items.map(({ entry, isNew }) => (
                          <Entry key={entry.id} entry={entry} isNew={isNew} labels={labels} />
                        ))}
                      </ul>
                    </section>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        {note && <p className={cn(caps, "m-0 mt-10 border-t border-[var(--cf-rule)] pt-4 text-[var(--cf-muted)]")}>{note}</p>}
      </div>
    </section>
  )
}

export default ChangelogFeed
