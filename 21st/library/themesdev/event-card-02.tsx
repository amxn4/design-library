// Date tile card: an event at a glance, the kind that sits in a list of what's on. A tile with the month and day on the
// left (a span of days for a festival or a course), and beside it the category, the title as a link, the place and the
// time in the event's own time zone, read as a real <time>. A cancelled event keeps its place in the list but says so,
// with the time struck through.
import { Clock, MapPin } from "lucide-react"

import { cn } from "@/lib/utils"

export type EventCardDateTileProps = {
  /** The event's name. */
  title: string
  /** The event's page. */
  href: string
  /** The kind of event ("Concert", "Workshop"). Null or left out: no line. */
  category?: string | null
  /** Start, as an ISO string with offset ("2026-12-12T19:30:00+01:00"). */
  start: string
  /** End, as an ISO string. Null or left out: only the start time. */
  end?: string | null
  /** The IANA time zone the event happens in; dates and times are shown there. */
  timeZone: string
  /** Where it happens: the venue and, if it helps, the town. Null or left out: no line. */
  place?: string | null
  /** Shown instead of the times when the event is cancelled. Null or left out: the event goes ahead. */
  cancelled?: string | null
  /** Locale for dates and times. */
  locale: string
  className?: string
}

export const eventCardDateTileDefaults: EventCardDateTileProps = {
  title: "Winter lights: an evening of string quartets",
  href: "/whats-on/winter-lights",
  category: "Concert",
  start: "2026-12-12T19:30:00+01:00",
  end: "2026-12-12T21:45:00+01:00",
  timeZone: "Europe/Amsterdam",
  place: "Great Hall, Westerhaven Town Museum",
  cancelled: null,
  locale: "en-GB",
}

/** The calendar date of a moment in a time zone, as "YYYY-MM-DD". */
const placeDate = (ms: number, timeZone: string) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms))

/** One event with a month-and-day tile, title, place and time. */
export function EventCardDateTile(props: Partial<EventCardDateTileProps>) {
  const c = { ...eventCardDateTileDefaults, ...props }
  const s = Date.parse(c.start)
  const e = c.end ? Date.parse(c.end) : null
  const multiDay = e != null && placeDate(e, c.timeZone) !== placeDate(s, c.timeZone)
  const sameMonth = e != null && placeDate(e, c.timeZone).slice(0, 7) === placeDate(s, c.timeZone).slice(0, 7)

  const day = new Intl.DateTimeFormat(c.locale, { day: "numeric", timeZone: c.timeZone })
  const month = new Intl.DateTimeFormat(c.locale, { month: "short", timeZone: c.timeZone })
  const time = new Intl.DateTimeFormat(c.locale, { hour: "2-digit", minute: "2-digit", timeZone: c.timeZone })
  const weekday = new Intl.DateTimeFormat(c.locale, { weekday: "short", day: "numeric", month: "short", timeZone: c.timeZone })
  const weekdayTime = new Intl.DateTimeFormat(c.locale, { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: c.timeZone })

  const when =
    e == null
      ? `${weekday.format(s)}, ${time.format(s)}`
      : multiDay
        ? `${weekdayTime.format(s)} – ${weekdayTime.format(e)}`
        : `${weekday.format(s)}, ${time.format(s)}–${time.format(e)}`

  return (
    <article className={cn("flex items-start gap-4 rounded-xl border border-border bg-card p-5 text-sm text-card-foreground", c.className)}>
      <time
        dateTime={c.start}
        aria-hidden="true"
        className={cn("flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-lg border text-center", c.cancelled ? "border-border text-muted-foreground" : "border-border")}
      >
        <span className={cn("w-full py-0.5 text-xs leading-5 font-semibold uppercase", c.cancelled ? "bg-muted text-foreground" : "bg-primary text-primary-foreground")}>
          {multiDay && e != null && !sameMonth ? `${month.format(s)}–${month.format(e)}` : month.format(s)}
        </span>
        <span className={cn("py-1.5 font-semibold tracking-tight tabular-nums", multiDay ? "text-base leading-7" : "text-2xl leading-7", c.cancelled && "line-through")}>
          {multiDay && e != null ? `${day.format(s)}–${day.format(e)}` : day.format(s)}
        </span>
      </time>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col gap-1">
          {c.category || c.cancelled ? (
            <p className="flex flex-wrap items-center gap-2 text-xs leading-4">
              {c.category ? <span className="font-medium text-muted-foreground">{c.category}</span> : null}
              {c.cancelled ? <span className="rounded-sm bg-destructive/15 px-1.5 leading-5 font-medium text-foreground ring-1 ring-destructive/40">{c.cancelled}</span> : null}
            </p>
          ) : null}
          <a
            href={c.href}
            className="self-start rounded-sm text-base leading-6 font-semibold text-balance underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {c.title}
          </a>
        </div>
        <ul className="flex flex-col gap-1 leading-5 text-muted-foreground">
          <li className="flex items-start gap-2">
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <time dateTime={c.start} className={cn("tabular-nums", c.cancelled && "line-through")}>
              {when}
            </time>
          </li>
          {c.place ? (
            <li className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{c.place}</span>
            </li>
          ) : null}
        </ul>
      </div>
    </article>
  )
}
