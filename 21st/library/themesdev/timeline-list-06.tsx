// Vertical timeline: dated entries down a thin line, each with a dot. One entry can be marked as where things stand
// ("Now") and the entries after it are drawn as planned: hollow dots on a dashed line, with the word said to screen
// readers too. An entry may link somewhere. Server-drawn; dates are <time> elements.
import { cn } from "@/lib/utils"

export type TimelineListVerticalEntry = {
  /** ISO date ("2026-03-14"); shown in the locale's format. */
  date: string
  title: string
  /** Line under the title. Null or left out: none. */
  text?: string | null
  /** Link for the title. Null or left out: plain text. */
  href?: string | null
}

export type TimelineListVerticalProps = {
  entries: TimelineListVerticalEntry[]
  /** Index of the entry where things stand; it gets the `currentLabel` badge and later entries are drawn as planned. Null or left out: all done. */
  current?: number | null
  /** Badge on the current entry ("Now"). */
  currentLabel: string
  /** Said with each entry after the current one ("Planned"). */
  upcomingLabel: string
  /** Date format for Intl.DateTimeFormat. */
  dateStyle: "long" | "medium" | "short"
  locale?: string
  className?: string
}

export const timelineListVerticalDefaults: TimelineListVerticalProps = {
  entries: [
    { date: "2026-02-02", title: "Kick-off", text: "Scope agreed and the team of four in place." },
    { date: "2026-03-16", title: "First invoices sent from the new app", text: "Twelve pilot customers moved over.", href: "#pilot" },
    { date: "2026-05-04", title: "Bank feeds", text: "Payments match their invoices on their own." },
    { date: "2026-07-01", title: "Open to every customer", text: "Old app read-only from this day." },
  ],
  current: 2,
  currentLabel: "Now",
  upcomingLabel: "Planned",
  dateStyle: "medium",
  locale: "en-IE",
}

/** Dated entries on a line with dots; one can be marked current and the rest drawn as planned. */
export function TimelineListVertical(props: Partial<TimelineListVerticalProps>) {
  const c = { ...timelineListVerticalDefaults, ...props }
  const df = new Intl.DateTimeFormat(c.locale ?? "en-IE", { dateStyle: c.dateStyle, timeZone: "UTC" })
  const cur = c.current ?? null
  return (
    <ol className={cn("flex flex-col text-sm text-foreground", c.className)}>
      {c.entries.map((e, i) => {
        const isCurrent = cur === i
        const upcoming = cur !== null && i > cur
        const last = i === c.entries.length - 1
        return (
          <li key={i} className="relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3">
            {last ? null : (
              <span
                aria-hidden="true"
                className={cn("absolute top-4 bottom-0 left-[calc(0.5rem-0.5px)] border-l", cur !== null && i >= cur ? "border-dashed border-muted-foreground/60" : "border-border")}
              />
            )}
            <span aria-hidden="true" className="relative mt-1 grid size-4 place-items-center">
              {isCurrent ? (
                <span className="grid size-4 place-items-center rounded-full bg-primary/15">
                  <span className="size-2 rounded-full bg-primary" />
                </span>
              ) : upcoming ? (
                <span className="size-2.5 rounded-full border border-muted-foreground bg-background" />
              ) : (
                <span className="size-2.5 rounded-full bg-foreground" />
              )}
            </span>
            <div className={cn("flex flex-col gap-0.5", last ? "" : "pb-5")}>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <time dateTime={e.date} className="tabular-nums">{df.format(new Date(e.date))}</time>
                {isCurrent ? <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{c.currentLabel}</span> : null}
                {upcoming ? <span className="sr-only">{c.upcomingLabel}</span> : null}
              </p>
              <p className={cn("font-medium", upcoming && "text-muted-foreground")}>
                {e.href ? (
                  <a href={e.href} className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
                    {e.title}
                  </a>
                ) : (
                  e.title
                )}
              </p>
              {e.text ? <p className="text-muted-foreground">{e.text}</p> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
