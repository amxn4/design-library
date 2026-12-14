"use client"
// Opening hours card: the whole week as a table with today highlighted, and above it whether the place is open right
// now and when that changes ("Open now · closes at 17:00", "Lunch break · back at 13:30", "Closed · opens Monday at
// 08:30"). Days can have two ranges (a lunch break) or none (closed). Open or closed is worked out in the business's
// own time zone, so a visitor abroad sees the right state. Pass `now` for a fixed moment; without it the card reads
// the visitor's clock after hydration and every minute after, and the server draws the week without a status.
import { useSyncExternalStore } from "react"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"

export type ContactCardHoursRange = {
  /** "HH:MM", 24-hour, in the business's time zone. */
  open: string
  /** "HH:MM", before midnight ("24:00" at most). */
  close: string
}

export type ContactCardHoursLabels = {
  open: string
  soon: string
  /** Between two ranges of the same day. */
  break: string
  closed: string
  /** "{time}" becomes the time. */
  closesAt: string
  backAt: string
  opensToday: string
  opensTomorrow: string
  /** "{day}" becomes the weekday. */
  opensOn: string
  /** The tag on today's row. */
  today: string
  /** A day without ranges. */
  closedDay: string
}

export type ContactCardHoursProps = {
  title: string
  /** One line under the title: the place or the desk. Null or left out: no line. */
  text?: string | null
  /** Seven days, Monday first, each a list of opening ranges; [] is a closed day and two ranges make a lunch break. */
  week: ContactCardHoursRange[][]
  /** The business's IANA time zone: open or closed is worked out there, wherever the visitor is. */
  timeZone: string
  /** The moment to show, as an ISO string. Null or left out: the visitor's clock, read after hydration and every minute (the server draws the week without a status). */
  now?: string | null
  /** Minutes before closing that count as closing soon. */
  soonMinutes: number
  /** A line under the table (time zone, public holidays). Null or left out: no line. */
  note?: string | null
  /** A link under the table (holiday hours, an appointment). Null or left out: no link. */
  link?: { label: string; href: string } | null
  /** Every word the card says around the times. */
  labels: ContactCardHoursLabels
  /** Locale for weekday names and times. */
  locale: string
  className?: string
}

const lunch = [
  { open: "08:30", close: "12:30" },
  { open: "13:30", close: "17:00" },
]

export const contactCardHoursDefaults: ContactCardHoursProps = {
  title: "Opening hours",
  text: "Service desk, Westerhaven town hall",
  week: [lunch, lunch, lunch, [{ open: "08:30", close: "12:30" }, { open: "13:30", close: "20:00" }], [{ open: "08:30", close: "12:30" }], [], []],
  timeZone: "Europe/Amsterdam",
  now: null,
  soonMinutes: 30,
  note: "Times in Amsterdam time. Closed on public holidays.",
  link: { label: "Make an appointment", href: "/appointments" },
  labels: {
    open: "Open now",
    soon: "Closing soon",
    break: "Lunch break",
    closed: "Closed",
    closesAt: "closes at {time}",
    backAt: "back at {time}",
    opensToday: "opens at {time}",
    opensTomorrow: "opens tomorrow at {time}",
    opensOn: "opens {day} at {time}",
    today: "Today",
    closedDay: "Closed",
  },
  locale: "en-GB",
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}
const sorted = (rs: ContactCardHoursRange[] | undefined) => [...(rs ?? [])].sort((a, b) => toMin(a.open) - toMin(b.open))

// The visitor's clock as an external store: null on the server and during hydration, then the current minute,
// refreshed by a timer that lives only while the card is mounted.
const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 15_000)
  return () => clearInterval(t)
}
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000
const noClock = () => null

/** Weekday (0 is Monday) and minutes since midnight of a moment, in a time zone. */
function placeTime(ms: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  return { day: Math.max(0, WEEK.indexOf(get("weekday"))), minute: (Number(get("hour")) % 24) * 60 + Number(get("minute")) }
}

type Status = { kind: "open" | "soon" | "break" | "later" | "closed"; time: string; days: number }

/** Open, closing soon, on a break, opening later today, or closed until a later day. */
function statusAt(week: ContactCardHoursRange[][], day: number, minute: number, soon: number): Status | null {
  const today = sorted(week[day])
  const cur = today.find((r) => minute >= toMin(r.open) && minute < toMin(r.close))
  if (cur) return { kind: toMin(cur.close) - minute <= soon ? "soon" : "open", time: cur.close, days: 0 }
  const later = today.find((r) => toMin(r.open) > minute)
  if (later) return { kind: today.some((r) => toMin(r.close) <= minute) ? "break" : "later", time: later.open, days: 0 }
  for (let k = 1; k <= 7; k++) {
    const d = sorted(week[(day + k) % 7])
    if (d.length) return { kind: "closed", time: d[0].open, days: k }
  }
  return null
}

const tone = {
  open: { dot: "bg-success", word: "text-success" },
  soon: { dot: "bg-warning", word: "text-warning" },
  break: { dot: "border-[1.5px] border-muted-foreground", word: "text-foreground" },
  later: { dot: "border-[1.5px] border-muted-foreground", word: "text-foreground" },
  closed: { dot: "border-[1.5px] border-muted-foreground", word: "text-foreground" },
}

/** A week of opening hours with today highlighted and whether the place is open now. */
export function ContactCardHours(props: Partial<ContactCardHoursProps>) {
  const c = { ...contactCardHoursDefaults, ...props }
  const L = { ...contactCardHoursDefaults.labels, ...props.labels }
  const live = useSyncExternalStore(subscribe, minuteNow, noClock)
  const ms = c.now ? Date.parse(c.now) : live
  const here = ms == null || Number.isNaN(ms) ? null : placeTime(ms, c.timeZone)
  const st = here ? statusAt(c.week, here.day, here.minute, c.soonMinutes) : null

  const timeFmt = new Intl.DateTimeFormat(c.locale, { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })
  const fmt = (t: string) => {
    const m = toMin(t)
    return timeFmt.format(new Date(Date.UTC(2024, 0, 1, Math.floor(m / 60), m % 60)))
  }
  const slots = Math.max(1, ...c.week.map((rs) => rs.length))
  const dayFmt = new Intl.DateTimeFormat(c.locale, { weekday: "long", timeZone: "UTC" })
  const dayName = (i: number) => dayFmt.format(new Date(Date.UTC(2024, 0, 1 + i))) // 1 Jan 2024 was a Monday

  let word = ""
  let detail = ""
  if (st) {
    const t = fmt(st.time)
    word = { open: L.open, soon: L.soon, break: L.break, later: L.closed, closed: L.closed }[st.kind]
    detail =
      st.kind === "open" || st.kind === "soon"
        ? L.closesAt
        : st.kind === "break"
          ? L.backAt
          : st.kind === "later"
            ? L.opensToday
            : st.days === 1
              ? L.opensTomorrow
              : L.opensOn.replace("{day}", dayName(((here?.day ?? 0) + st.days) % 7))
    detail = detail.replace("{time}", t)
  }

  return (
    <section className={cn("@container flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-sm text-card-foreground", c.className)}>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{c.title}</p>
        {c.text ? <p className="leading-5 text-muted-foreground">{c.text}</p> : null}
      </div>

      {/* Fixed height, so the card does not jump when the clock arrives after hydration. */}
      <p role="status" className="flex min-h-5 items-center gap-2 leading-5">
        {st ? (
          <>
            <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", tone[st.kind].dot)} />
            <span>
              <span className={cn("font-semibold", tone[st.kind].word)}>{word}</span>
              <span aria-hidden="true" className="text-muted-foreground"> · </span>
              <span className="sr-only">, </span>
              <span className="text-muted-foreground">{detail}</span>
            </span>
          </>
        ) : null}
      </p>

      <table className="-mx-2 w-[calc(100%+1rem)] border-separate border-spacing-0">
        <caption className="sr-only">{c.title}</caption>
        <tbody>
          {c.week.slice(0, 7).map((ranges, i) => {
            const isToday = here?.day === i
            const rs = sorted(ranges)
            return (
              <tr key={i} aria-current={isToday ? "date" : undefined}>
                <th scope="row" className={cn("rounded-l-md py-1.5 pl-2 text-left align-top leading-5 font-normal", isToday && "bg-muted/60 font-medium")}>
                  <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                    {dayName(i)}
                    {isToday ? <span className="rounded-sm bg-background px-1.5 text-xs leading-5 font-medium">{L.today}</span> : null}
                  </span>
                </th>
                <td className={cn("rounded-r-md py-1.5 pr-2 pl-3 text-right align-top leading-5 tabular-nums", isToday && "bg-muted/60", !rs.length && !isToday && "text-muted-foreground")}>
                  {rs.length ? (
                    // One slot per range, so mornings and afternoons line up down the week; stacked when narrow.
                    <span className="inline-grid grid-cols-1 justify-items-end gap-x-4 @[20rem]:grid-flow-col @[20rem]:justify-items-start">
                      {rs.map((r) => (
                        <span key={r.open} className="whitespace-nowrap">
                          {fmt(r.open)}
                          <span aria-hidden="true">–</span>
                          <span className="sr-only"> to </span>
                          {fmt(r.close)}
                        </span>
                      ))}
                      {Array.from({ length: slots - rs.length }, (_, k) => (
                        <span key={`pad-${k}`} aria-hidden="true" className="invisible hidden whitespace-nowrap @[20rem]:inline">
                          {fmt("00:00")}–{fmt("00:00")}
                        </span>
                      ))}
                    </span>
                  ) : (
                    L.closedDay
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {c.note || c.link ? (
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          {c.note ? <p className="text-xs leading-4 text-muted-foreground">{c.note}</p> : null}
          {c.link ? (
            <a
              href={c.link.href}
              className="group/link inline-flex items-center gap-1.5 self-start rounded-sm leading-5 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {c.link.label}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none" />
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
