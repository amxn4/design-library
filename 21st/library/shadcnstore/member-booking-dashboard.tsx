"use client"

/**
 * Member Booking Dashboard: a fitness studio member's home screen (Limber, a boutique studio
 * network). Book tonight's suggested class and its card flies into today's slot in the week
 * strip; when it lands the slot pops, the weekly goal ring closes with one pulse, and only then
 * does the confirmation come in. Credits and minutes roll as the card leaves. Undo flies it back.
 * Every colour, radius and shadow comes from shadcn tokens, so the screen follows any theme.
 *
 * All displayed data is fixed below: "today" is a string, nothing reads the clock or randomness.
 * State is discrete (one reducer, a landing flag, request timers); motion owns every frame.
 * Portraits arrive as a prop (data URIs in the demo), so the component makes no network request.
 */

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react"
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useAnimate,
  useReducedMotion,
  type Transition,
} from "motion/react"
import {
  Activity,
  Bike,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Check,
  CircleAlert,
  CircleDashed,
  Clock,
  CreditCard,
  Dumbbell,
  Flame,
  Flower2,
  House,
  Loader2,
  MapPin,
  Moon,
  Target,
  Ticket,
  Timer,
  Undo2,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ data */

type Family = "reformer" | "strength" | "cycle" | "recovery" | "mat"
type PersonId = "nadia" | "marco" | "lila" | "priya" | "dev" | "ines"
type CoachId = Exclude<PersonId, "nadia">
type Person = { name: string; initials: string }

/** Portrait images by person, usually `data:image/webp;base64,...`; anyone missing shows initials. */
export type MemberBookingPortraits = Partial<Record<PersonId, string>>

/** Family order is chart order: chart-1 reformer through chart-5 mat. */
const FAMILIES: Record<Family, { label: string; chartVar: string; icon: LucideIcon }> = {
  reformer: { label: "Reformer", chartVar: "--color-chart-1", icon: Activity },
  strength: { label: "Strength", chartVar: "--color-chart-2", icon: Dumbbell },
  cycle: { label: "Cycle", chartVar: "--color-chart-3", icon: Bike },
  recovery: { label: "Recovery", chartVar: "--color-chart-4", icon: Moon },
  mat: { label: "Mat", chartVar: "--color-chart-5", icon: Flower2 },
}

const PEOPLE: Record<PersonId, Person> = {
  nadia: { name: "Nadia Fischer", initials: "NF" },
  marco: { name: "Marco Silva", initials: "MS" },
  lila: { name: "Lila Moreau", initials: "LM" },
  priya: { name: "Priya Nair", initials: "PN" },
  dev: { name: "Dev Patel", initials: "DP" },
  ines: { name: "Ines Bauer", initials: "IB" },
}

const TODAY = { label: "Thu 26 Nov" }
const WEEK_RANGE = "Mon 23 to Sun 29 Nov"
const MONTH = "Nov"
const STREAK_SINCE = "28 Sep"
const PACK = { total: 10, expires: "14 Dec", plan: "10-class pack" }

type WeekEntry = { title: string; family: Family; time: string; minutes: number; studio: string; coach: CoachId; state: "attended" | "usual" }
type Day = { key: string; short: string; date: string; long: string; isToday?: boolean; entry?: WeekEntry; quiet?: string }

const WEEK: Day[] = [
  { key: "mon", short: "Mon", date: "23", long: "Monday 23 November", entry: { title: "Reformer 45", family: "reformer", time: "06:15", minutes: 45, studio: "Fitzroy", coach: "lila", state: "attended" } },
  { key: "tue", short: "Tue", date: "24", long: "Tuesday 24 November", entry: { title: "Strength Base", family: "strength", time: "17:45", minutes: 50, studio: "Richmond", coach: "dev", state: "attended" } },
  { key: "wed", short: "Wed", date: "25", long: "Wednesday 25 November", entry: { title: "Recovery", family: "recovery", time: "12:15", minutes: 30, studio: "Northcote", coach: "priya", state: "attended" } },
  { key: "thu", short: "Thu", date: "26", long: "Thursday 26 November", isToday: true },
  { key: "fri", short: "Fri", date: "27", long: "Friday 27 November", quiet: "Open" },
  { key: "sat", short: "Sat", date: "28", long: "Saturday 28 November", entry: { title: "Mat Flow", family: "mat", time: "08:30", minutes: 50, studio: "Fitzroy", coach: "ines", state: "usual" } },
  { key: "sun", short: "Sun", date: "29", long: "Sunday 29 November", quiet: "Rest day" },
]

type Suggestion = {
  id: string
  title: string
  family: Family
  time: string
  endTime: string
  minutes: number
  studio: string
  room: string
  coach: CoachId
  capacity: number
  spotsLeft: number
  spotNoun: [string, string]
  assignedSpot: string
  waitlistAhead: number
  arriveBy: string
  spotNote: string
  bring: string
  reason?: string
}

/** Tonight's three open classes, in start order. Spin Climb is the one that finishes the week. */
const SUGGESTIONS: Suggestion[] = [
  { id: "spin-climb", title: "Spin Climb", family: "cycle", time: "18:30", endTime: "19:15", minutes: 45, studio: "Southbank", room: "Terrace", coach: "marco", capacity: 18, spotsLeft: 4, spotNoun: ["bike", "bikes"], assignedSpot: "Bike 11", waitlistAhead: 0, arriveBy: "18:15", spotNote: "Second row, left of the coach", bring: "Cycling shoes or trainers. Towels are on the bike.", reason: "Finishes your week" },
  { id: "reformer-45", title: "Reformer 45", family: "reformer", time: "19:15", endTime: "20:00", minutes: 45, studio: "Fitzroy", room: "Reformer room", coach: "lila", capacity: 12, spotsLeft: 0, spotNoun: ["reformer", "reformers"], assignedSpot: "Reformer 4", waitlistAhead: 2, arriveBy: "19:00", spotNote: "By the window", bring: "Grip socks. Spares at the desk for A$6." },
  { id: "wind-down", title: "Wind Down", family: "recovery", time: "20:00", endTime: "20:40", minutes: 40, studio: "Northcote", room: "Studio 2", coach: "priya", capacity: 18, spotsLeft: 9, spotNoun: ["mat", "mats"], assignedSpot: "Mat 6", waitlistAhead: 0, arriveBy: "19:45", spotNote: "Back corner, near the heater", bring: "Warm layers. Bolsters and blankets are in the room." },
]

type UpcomingRow = { id: string; day: string; time: string; title: string; family: Family; studio: string; coach: CoachId; status: string; emphasis?: boolean; waitlisted?: boolean }

/** Already booked for next week; each one already holds a credit from the pack. */
const UPCOMING: UpcomingRow[] = [
  { id: "u-mon", day: "Mon 30 Nov", time: "06:15", title: "Reformer 45", family: "reformer", studio: "Fitzroy", coach: "lila", status: "Booked" },
  { id: "u-tue", day: "Tue 1 Dec", time: "17:45", title: "Strength Base", family: "strength", studio: "Richmond", coach: "dev", status: "Booked" },
  { id: "u-wed", day: "Wed 2 Dec", time: "12:15", title: "Recovery", family: "recovery", studio: "Northcote", coach: "priya", status: "Booked" },
]

/**
 * Class minutes by family for the seven weeks before this one. This week's bar is counted from
 * the strip's own classes. Lengths are the timetable's (Reformer 45, Strength Base 50, Spin Climb
 * 45, Recovery 30, Wind Down 40, Mat Flow 50, Mobility Lab 35), so every week is whole classes.
 */
const PAST_WEEKS: { label: string; minutes: Partial<Record<Family, number>> }[] = [
  { label: "5 Oct", minutes: { reformer: 45, mat: 50 } },
  { label: "12 Oct", minutes: { reformer: 45, strength: 50, recovery: 30 } },
  { label: "19 Oct", minutes: { strength: 50, recovery: 40 } },
  { label: "26 Oct", minutes: { reformer: 45, strength: 50, cycle: 45 } },
  { label: "2 Nov", minutes: { reformer: 45, strength: 50, mat: 85 } },
  { label: "9 Nov", minutes: { reformer: 45, cycle: 45, mat: 50 } },
  { label: "16 Nov", minutes: { reformer: 45, strength: 50, cycle: 45, recovery: 30 } },
]

/** November before this week: 11 classes, 490 minutes. With this week: 14 and 615; Spin Climb makes 15 and 660. */
const MONTH_BEFORE = { classes: 11, minutes: 490 }
/** Weeks with at least one class before this one. */
const STREAK_BEFORE = 8

/* ------------------------------------------------------------- helpers */

function plural(count: number, [one, many]: [string, string]) {
  return `${count} ${count === 1 ? one : many}`
}

/** A wash of the family colour mixed into `card`, so a flying card stays opaque. */
function tint(family: Family, percent = 14): CSSProperties {
  return { backgroundColor: `color-mix(in oklab, var(${FAMILIES[family].chartVar}) ${percent}%, var(--color-card))` }
}

function solid(family: Family): CSSProperties {
  return { backgroundColor: `var(${FAMILIES[family].chartVar})` }
}

function spring(stiffness: number, damping: number): Transition {
  return { type: "spring", stiffness, damping, mass: 1 }
}

/** Everything that is not the focused moment: 150 to 250 ms ease-out. */
const MICRO: Transition = { duration: 0.22, ease: [0.23, 1, 0.32, 1] }
/** The two suggestions not picked step back faster than they enter, so the flying card is alone. */
const EXIT: Transition = { duration: 0.15, ease: [0.23, 1, 0.32, 1] }
/** On undo the other two cards wait for the returning card to pass, so it never covers their text. */
const RETURN_DELAY = 0.32
/** Request time for a booking or a waitlist join: long enough to read the spinner. */
const REQUEST_MS = 400
/** If motion never reports the landing (nothing to pair), the confirmation still comes. */
const LANDING_FALLBACK_MS = 1400

/* ---------------------------------------------------------- primitives */

type ButtonVariant = "default" | "outline" | "ghost"

const BUTTON: Record<ButtonVariant, string> = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border-border bg-background hover:bg-muted",
  ghost: "hover:bg-muted",
}

/**
 * A button that stays focusable while it is unavailable (`aria-disabled`, not `disabled`): a
 * native disabled button drops keyboard focus to the page body the moment it starts waiting.
 */
function Button({ variant = "default", unavailable = false, className, onClick, ...props }: ComponentProps<"button"> & { variant?: ButtonVariant; unavailable?: boolean }) {
  return (
    <button
      type="button"
      aria-disabled={unavailable || undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (!unavailable) onClick?.(event)
      }}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent px-3 text-sm font-medium whitespace-nowrap outline-none transition-[background-color,transform] duration-150 ease-out select-none",
        "focus-visible:ring-ring/50 focus-visible:ring-3 active:scale-[0.97] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:scale-100 max-lg:h-11 [&_svg]:size-4 [&_svg]:shrink-0",
        BUTTON[variant],
        className,
      )}
      {...props}
    />
  )
}

function Avatar({ person, src, className }: { person: Person; src?: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className={cn("bg-muted text-muted-foreground relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full text-[10px] font-medium", className)}>
      {person.initials}
      {src && !failed ? <img src={src} alt="" width={48} height={48} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" /> : null}
    </span>
  )
}

function FamilyChip({ family }: { family: Family }) {
  const Icon = FAMILIES[family].icon
  return (
    <span className="text-foreground inline-flex h-6 w-fit items-center gap-1.5 rounded-full px-2 text-xs font-medium" style={tint(family, 18)}>
      <span className="size-2 rounded-full" style={solid(family)} aria-hidden="true" />
      <Icon className="size-3.5" aria-hidden="true" />
      {FAMILIES[family].label}
    </span>
  )
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("bg-muted rounded-md motion-safe:animate-pulse", className)} />
}

/** The ShadcnStore mark (currentColor), as a link to the top of the screen. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn("text-primary", className)}>
      <path d="M26 24.75C26.4142 24.75 26.75 24.4142 26.75 24C26.75 23.5858 26.4142 23.25 26 23.25V24.75ZM26 23.25H11V24.75H26V23.25ZM8.75 21V15H7.25V21H8.75ZM11 23.25C9.75736 23.25 8.75 22.2426 8.75 21H7.25C7.25 23.0711 8.92893 24.75 11 24.75V23.25Z" fill="currentColor" />
      <path d="M1.5 3.25C1.08579 3.25 0.75 3.58579 0.75 4C0.75 4.41421 1.08579 4.75 1.5 4.75V3.25ZM1.5 4.75H6V3.25H1.5V4.75ZM7.25 6V21H8.75V6H7.25ZM6 4.75C6.69036 4.75 7.25 5.30964 7.25 6H8.75C8.75 4.48122 7.51878 3.25 6 3.25V4.75Z" fill="currentColor" />
      <path d="M22 21.75C22.4142 21.75 22.75 21.4142 22.75 21C22.75 20.5858 22.4142 20.25 22 20.25V21.75ZM22 20.25H11V21.75H22V20.25ZM8.75 18V12H7.25V18H8.75ZM11 20.25C9.75736 20.25 8.75 19.2426 8.75 18H7.25C7.25 20.0711 8.92893 21.75 11 21.75V20.25Z" fill="currentColor" />
      <path d="M27.2057 19.754C27.0654 20.1438 26.6357 20.346 26.246 20.2057C25.8562 20.0654 25.654 19.6357 25.7943 19.246L27.2057 19.754ZM30.0361 9.67744L29.3305 9.4234L29.3305 9.4234L30.0361 9.67744ZM25.7943 19.246L29.3305 9.4234L30.7418 9.93148L27.2057 19.754L25.7943 19.246ZM28.1543 7.75L8 7.75V6.25L28.1543 6.25V7.75ZM29.3305 9.4234C29.6237 8.60882 29.0201 7.75 28.1543 7.75V6.25C30.059 6.25 31.3869 8.13941 30.7418 9.93148L29.3305 9.4234Z" fill="currentColor" />
      <path d="M13.5 21.75C13.0858 21.75 12.75 21.4142 12.75 21C12.75 20.5858 13.0858 20.25 13.5 20.25V21.75ZM26.7111 19.009L27.4174 19.2613L27.4174 19.2613L26.7111 19.009ZM13.5 20.25H23.8858V21.75H13.5V20.25ZM26.0048 18.7568L27.7937 13.7477L29.2063 14.2523L27.4174 19.2613L26.0048 18.7568ZM23.8858 20.25C24.8367 20.25 25.6849 19.6522 26.0048 18.7568L27.4174 19.2613C26.8843 20.7537 25.4706 21.75 23.8858 21.75V20.25Z" fill="currentColor" />
      <path d="M21.1694 10.5806L14.5651 17.1849" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22.1694 14.5806L18.5632 18.1868" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="13.1" cy="26.1" r="1.7" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="22.1" cy="26.1" r="1.7" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

/* -------------------------------------------------------- the flight */

type FlightOptions = { stiffness: number; damping: number }

/**
 * Reads the theme's `rounded-xl` in pixels so motion can scale-correct the corners in flight
 * (a class radius is invisible to motion, and the corners would stretch into ellipses).
 */
function useTokenRadius() {
  const probeRef = useRef<HTMLSpanElement>(null)
  const [radius, setRadius] = useState<number | undefined>(undefined)
  useLayoutEffect(() => {
    const probe = probeRef.current
    if (!probe) return
    const read = () => {
      const value = Number.parseFloat(getComputedStyle(probe).borderTopLeftRadius)
      setRadius(Number.isFinite(value) ? value : undefined)
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    return () => observer.disconnect()
  }, [])
  return { probeRef, radius }
}

/**
 * One end of the flight. Both ends share a `layoutId`, so motion springs the one card between the
 * two boxes. `layoutDependency` (the booked class id, or null) limits measuring to the moments a
 * card flies: measuring every layout element on every render pushed the Book click past 50 ms.
 * The contents share an id too, so they travel with the card instead of sliding in from the side.
 * `overflow-hidden` keeps the counter-scaled content inside the card while it grows.
 * Under reduced motion there is no travel: the card cross-fades into place in 0.2 s.
 */
function FlightCard({ layoutId, options, layoutDependency, className, style, children, ...props }: Omit<ComponentProps<typeof motion.div>, "children" | "layoutId" | "layoutDependency"> & { layoutId: string; options: FlightOptions; layoutDependency: string | null; children: ReactNode }) {
  const reduceMotion = useReducedMotion()
  const { probeRef, radius } = useTokenRadius()
  const layout = spring(options.stiffness, options.damping)
  return (
    <motion.div
      layoutId={reduceMotion ? undefined : layoutId}
      layoutDependency={layoutDependency}
      transition={{ layout, opacity: { duration: 0.2 } }}
      initial={reduceMotion ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      className={cn("relative z-20 overflow-hidden rounded-xl", className)}
      style={{ ...style, borderRadius: radius }}
      {...props}
    >
      <span ref={probeRef} aria-hidden="true" className="hidden rounded-xl" />
      <motion.div layout="position" layoutId={reduceMotion ? undefined : `${layoutId}-content`} layoutDependency={layoutDependency} transition={{ layout }} className="h-full">
        {children}
      </motion.div>
    </motion.div>
  )
}

/** An odometer: each digit is a 0 to 9 column that springs to its value (280 / 18, mass 0.3). */
function RollingNumber({ value, className }: { value: number; className?: string }) {
  const reduceMotion = useReducedMotion()
  const digits = String(value).split("")
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map((digit, index) => (
          <span key={digits.length - index} className="relative inline-block h-[1.1em] overflow-hidden leading-[1.1em]">
            <span className="invisible">0</span>
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: `${-Number(digit) * 10}%` }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 18, mass: 0.3 }}
            >
              {["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].map(item => (
                <span key={item} className="h-[1.1em]">{item}</span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * The goal ring closes when the card lands; its one 420 ms pulse follows the arc's own spring the
 * moment the arc completes, so it lands with any flight setting. Never on undo.
 */
function GoalRing({ done, goal, options }: { done: number; goal: number; options: FlightOptions }) {
  const reduceMotion = useReducedMotion()
  const progress = Math.min(done / goal, 1)
  const met = done >= goal
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const wasMet = useRef(met)
  const pulsePending = useRef(false)
  useEffect(() => {
    pulsePending.current = met && !wasMet.current && !reduceMotion
    wasMet.current = met
  }, [met, reduceMotion])
  const pulse = () => {
    if (pulsePending.current && scope.current) {
      pulsePending.current = false
      animate(scope.current, { scale: [1, 1.06, 1] }, { duration: 0.42, ease: "easeOut" })
    }
  }
  return (
    <div ref={scope} className="relative size-12 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="none" strokeWidth="8" className="stroke-foreground/10" />
        <motion.circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-primary"
          initial={false}
          animate={{ pathLength: progress, opacity: progress === 0 ? 0 : 1 }}
          transition={reduceMotion ? { duration: 0 } : spring(options.stiffness, options.damping)}
          onAnimationComplete={pulse}
        />
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------- KPIs */

type ChartWeek = { label: string; segments: { family: Family; minutes: number }[] }
type Segment = { family: Family; minutes: number } | null

function MinutesBars({ weeks, booked, options }: { weeks: ChartWeek[]; booked: Segment; options: FlightOptions }) {
  const reduceMotion = useReducedMotion()
  const max = 200
  const totals = weeks.map(week => week.segments.reduce((sum, segment) => sum + segment.minutes, 0))
  const last = weeks.length - 1
  return (
    <div role="img" aria-label={`Class minutes per week for ${weeks.length} weeks, from ${totals[0]} in the week of ${weeks[0].label} to ${totals[last] + (booked?.minutes ?? 0)} this week.`} className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex h-12 items-end gap-1.5">
        {weeks.map((week, weekIndex) => {
          let offset = 0
          const isLast = weekIndex === last
          return (
            <div key={week.label} className="relative h-full flex-1">
              {week.segments.map((segment, index) => {
                const bottom = offset
                offset += segment.minutes
                const isTop = index === week.segments.length - 1 && !(isLast && booked)
                return (
                  <span
                    key={segment.family}
                    className={cn("absolute inset-x-0", index === 0 && "rounded-b-sm", isTop && "rounded-t-sm", !isLast && "opacity-75")}
                    style={{ ...solid(segment.family), bottom: `${(bottom / max) * 100}%`, height: `${(segment.minutes / max) * 100}%` }}
                  />
                )
              })}
              {isLast ? (
                <AnimatePresence initial={false}>
                  {booked ? (
                    // Grows on top of this week's bar with a transform only; no height animation.
                    <motion.span
                      key="booked"
                      className="absolute inset-x-0 origin-bottom rounded-t-sm"
                      style={{ ...solid(booked.family), bottom: `${(offset / max) * 100}%`, height: `${(booked.minutes / max) * 100}%` }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      exit={{ scaleY: 0 }}
                      transition={reduceMotion ? { duration: 0 } : spring(options.stiffness, options.damping)}
                    />
                  ) : null}
                </AnimatePresence>
              ) : null}
            </div>
          )
        })}
      </div>
      <div className="text-muted-foreground flex justify-between font-mono text-[11px] whitespace-nowrap tabular-nums">
        <span>{weeks[0].label}</span>
        <span className="text-foreground">This week</span>
      </div>
    </div>
  )
}

/** One stat: a group named by its label (a `<section>` per tile made five needless landmarks). */
function Tile({ label, icon: Icon, className, children }: { label: string; icon: LucideIcon; className?: string; children: ReactNode }) {
  const labelId = useId()
  return (
    <div role="group" aria-labelledby={labelId} className={cn("bg-card text-card-foreground flex min-w-0 flex-col justify-between gap-2 rounded-xl border p-4", className)}>
      <p id={labelId} className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </p>
      {children}
    </div>
  )
}

/** A value and a one-line caption; captions are short enough never to wrap, so tiles stay level. */
function ValueRow({ value, caption }: { value: ReactNode; caption: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-3xl leading-none font-semibold whitespace-nowrap tabular-nums">{value}</div>
      <p className="text-muted-foreground truncate text-xs">{caption}</p>
    </div>
  )
}

type KpisProps = { classes: number; goalDone: number; goal: number; streakKept: boolean; credits: number; minutes: number; weeks: ChartWeek[]; booked: Segment; showChart: boolean; options: FlightOptions }

/** Memoised: on the Book click only "Tonight" changes, so the row skips that frame. */
const Kpis = memo(function Kpis({ classes, goalDone, goal, streakKept, credits, minutes, weeks, booked, showChart, options }: KpisProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-6 lg:grid-cols-[1fr_1.3fr_1fr_1.15fr_1.9fr]">
      <Tile label={`Classes in ${MONTH}`} icon={CalendarCheck} className="md:col-span-2 lg:col-span-1">
        <ValueRow value={<RollingNumber value={classes} />} caption="Done and booked" />
      </Tile>
      <Tile label="Weekly goal" icon={Target} className="order-first col-span-2 md:order-none md:col-span-2 lg:col-span-1">
        <div className="flex items-center gap-3">
          <GoalRing done={goalDone} goal={goal} options={options} />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="flex items-baseline gap-1 text-3xl leading-none font-semibold tabular-nums">
              <RollingNumber value={goalDone} />
              <span className="text-muted-foreground text-base font-normal">{`of ${goal}`}</span>
            </p>
            <p className="text-muted-foreground text-xs">{goalDone >= goal ? "Goal met this week" : `${goal - goalDone} to go this week`}</p>
          </div>
        </div>
      </Tile>
      <Tile label="Streak" icon={Flame} className="md:col-span-2 lg:col-span-1">
        <ValueRow
          value={<span className="flex items-baseline gap-1"><RollingNumber value={STREAK_BEFORE + (streakKept ? 1 : 0)} /><span className="text-muted-foreground text-base font-normal" aria-hidden="true">wk</span><span className="sr-only">weeks</span></span>}
          caption={streakKept ? `Since ${STREAK_SINCE}` : "Book to keep it"}
        />
      </Tile>
      <Tile label="Credits" icon={Ticket} className="col-span-2 md:col-span-3 lg:col-span-1">
        <ValueRow
          value={<span className="flex items-baseline gap-1"><RollingNumber value={credits} /><span className="text-muted-foreground text-base font-normal">{`of ${PACK.total}`}</span></span>}
          caption={`Expires ${PACK.expires}`}
        />
        {/* Pips, not a bar: a pack is counted in whole classes. */}
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: PACK.total }, (_, index) => (
            <span key={index} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-200 ease-out", index < credits ? "bg-primary" : "bg-foreground/10")} />
          ))}
        </div>
      </Tile>
      <Tile label={`Class minutes in ${MONTH}`} icon={Timer} className="col-span-2 md:col-span-3 lg:col-span-1">
        <div className="flex items-end gap-4">
          <RollingNumber value={minutes} className="shrink-0 text-3xl leading-none font-semibold" />
          {showChart ? <MinutesBars weeks={weeks} booked={booked} options={options} /> : null}
        </div>
      </Tile>
    </div>
  )
})

/* ---------------------------------------------------------- week strip */

type StripHandle = { revealToday: () => void }

function DayFace({ family, time, title, meta, status }: { family: Family; time: string; title: string; meta: string; status: ReactNode }) {
  const Icon = FAMILIES[family].icon
  return (
    <div className="flex h-full flex-col gap-1 p-2.5">
      <div className="flex items-center justify-between gap-1">
        <Icon className="size-3.5 opacity-80" aria-hidden="true" />
        {status}
      </div>
      <p className="mt-auto text-xl leading-none font-semibold tabular-nums xl:text-2xl">{time}</p>
      <p className="truncate text-xs font-medium">{title}</p>
      <p className="text-muted-foreground truncate text-[11px]">{meta}</p>
    </div>
  )
}

type StripProps = { emptyWeek: boolean; booked: Suggestion | null; landed: boolean; options: FlightOptions; bookedCardRef: Ref<HTMLDivElement>; onLanded: () => void; handleRef: Ref<StripHandle> }

/**
 * Seven days, Monday first. On a phone the strip scrolls sideways and opens on yesterday so
 * today sits second; from `lg` it is a plain grid with visible overflow, because a scroller clips
 * the flying card. The scroller has `layoutScroll`, so the flight measures Thursday correctly.
 */
const WeekStrip = memo(function WeekStrip({ emptyWeek, booked, landed, options, bookedCardRef, onLanded, handleRef }: StripProps) {
  const reduceMotion = useReducedMotion()
  const titleId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const todayRef = useRef<HTMLDivElement>(null)

  const alignToday = useCallback((behavior: ScrollBehavior) => {
    const scroller = scrollerRef.current
    const today = todayRef.current
    if (!scroller || !today || scroller.scrollWidth <= scroller.clientWidth) return
    const anchor = (today.previousElementSibling as HTMLElement | null) ?? today
    scroller.scrollTo({ left: Math.max(0, anchor.offsetLeft - 16), behavior })
  }, [])

  useLayoutEffect(() => alignToday("instant"), [alignToday, emptyWeek])

  // Before the card flies, bring today on screen (a phone is usually scrolled to "Tonight").
  useImperativeHandle(handleRef, () => ({
    revealToday: () => {
      const behavior: ScrollBehavior = reduceMotion ? "instant" : "smooth"
      alignToday(behavior)
      const section = sectionRef.current
      if (!section) return
      const rect = section.getBoundingClientRect()
      if (rect.top < 0 || rect.bottom > window.innerHeight) section.scrollIntoView({ block: "start", behavior })
    },
  }))

  const firstOpen = WEEK.findIndex(day => day.isToday)

  return (
    <section ref={sectionRef} aria-labelledby={titleId} className="bg-card text-card-foreground flex scroll-mt-4 flex-col gap-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex flex-col gap-0.5">
          <h2 id={titleId} className="text-sm font-semibold">This week</h2>
          <p className="text-muted-foreground text-xs">{WEEK_RANGE}</p>
        </div>
        <div className="text-muted-foreground flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1"><Check className="size-3.5" aria-hidden="true" />Done</span>
          <span className="flex items-center gap-1"><CircleDashed className="size-3.5" aria-hidden="true" />Usual, not booked</span>
        </div>
      </div>
      <motion.div ref={scrollerRef} layoutScroll className="relative -mx-4 snap-x scroll-px-4 overflow-x-auto px-4 pb-1 lg:mx-0 lg:snap-none lg:overflow-visible lg:px-0 lg:pb-0">
        <div role="list" aria-label="Your week" className="grid grid-cols-[repeat(7,7rem)] grid-rows-[auto_7rem] gap-2 lg:grid-cols-7 lg:grid-rows-[auto_7.75rem]">
          {WEEK.map(day => (
            <div key={`${day.key}-head`} aria-hidden="true" className="flex items-center justify-between px-0.5 text-xs">
              <span className={cn("font-medium", !day.isToday && "text-muted-foreground")}>{`${day.short} ${day.date}`}</span>
              {day.isToday ? <span className="bg-primary text-primary-foreground rounded-full px-1.5 py-px text-[10px] font-medium">Today</span> : null}
            </div>
          ))}
          {emptyWeek ? (
            <div role="listitem" className="text-muted-foreground col-span-3 flex snap-start flex-col items-center justify-center gap-1 rounded-xl border border-dashed p-3 text-center">
              <p className="text-foreground text-sm font-medium">No classes yet this week</p>
              <p className="text-xs">Book tonight to keep your streak going.</p>
            </div>
          ) : null}
          {WEEK.map((day, index) => {
            if (emptyWeek && index < firstOpen) return null
            if (day.isToday) {
              return (
                <div key={day.key} ref={todayRef} role="listitem" aria-label={booked ? undefined : `${day.long}: nothing booked yet`} className="relative snap-start">
                  {/* The open slot comes back only after a returning card has left it, never under it. */}
                  <AnimatePresence initial={false}>
                    {booked ? null : (
                      <motion.div
                        key="open"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, transition: { duration: 0.2, delay: reduceMotion ? 0 : 0.45 } }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        className="border-primary/40 bg-primary/5 absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-2 text-center"
                      >
                        <span className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full">
                          <CalendarPlus className="size-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-medium">Open tonight</span>
                        <span className="text-muted-foreground text-[11px]">Pick a class below</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {booked ? (
                    <>
                      {/* The landing: the card pops and a ring of the accent spreads from the cell. */}
                      <AnimatePresence>
                        {landed && !reduceMotion ? (
                          <motion.span
                            key="ripple"
                            aria-hidden="true"
                            className="border-primary pointer-events-none absolute inset-0 z-10 rounded-xl border-2"
                            initial={{ opacity: 0.9, scale: 1 }}
                            animate={{ opacity: 0, scale: 1.28 }}
                            transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
                          />
                        ) : null}
                      </AnimatePresence>
                      <motion.div className="h-full" animate={landed && !reduceMotion ? { scale: [1, 1.06, 1] } : { scale: 1 }} transition={{ duration: 0.42, ease: "easeOut" }}>
                        <FlightCard
                          ref={bookedCardRef}
                          layoutId={`mbd-class-${booked.id}`}
                          options={options}
                          layoutDependency={booked.id}
                          role="group"
                          tabIndex={-1}
                          aria-label={`${day.long}: ${booked.title}, ${booked.time}, ${booked.studio}, booked, ${booked.assignedSpot}`}
                          className={cn("focus-visible:ring-ring/50 h-full border outline-none focus-visible:ring-3", landed && "border-primary")}
                          style={tint(booked.family, 22)}
                          onLayoutAnimationComplete={onLanded}
                        >
                          <DayFace family={booked.family} time={booked.time} title={booked.title} meta={`${booked.studio} · ${booked.assignedSpot}`} status={<span className="bg-primary text-primary-foreground rounded-full px-1.5 text-[10px] leading-4 font-medium">Booked</span>} />
                        </FlightCard>
                      </motion.div>
                    </>
                  ) : null}
                </div>
              )
            }
            const entry = day.entry
            if (entry) {
              const coach = PEOPLE[entry.coach].name.split(" ")[0]
              const usual = entry.state === "usual"
              return (
                <div
                  key={day.key}
                  role="listitem"
                  aria-label={`${day.long}: ${entry.title}, ${entry.time}, ${entry.studio} with ${coach}, ${usual ? "your usual class, not booked" : "done"}`}
                  className={cn("snap-start rounded-xl border", usual && "text-muted-foreground border-dashed")}
                  style={usual ? undefined : tint(entry.family)}
                >
                  <DayFace family={entry.family} time={entry.time} title={entry.title} meta={`${entry.studio} · ${coach}`} status={usual ? <CircleDashed className="size-3.5" aria-hidden="true" /> : <Check className="size-3.5" aria-hidden="true" />} />
                </div>
              )
            }
            return (
              <div key={day.key} role="listitem" aria-label={`${day.long}: ${day.quiet ?? "nothing booked"}`} className="bg-muted/40 text-muted-foreground flex snap-start items-end rounded-xl p-2.5 text-xs">
                {day.quiet ?? "Open"}
              </div>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
})

/* ------------------------------------------------------------ booking */

type Phase = "idle" | "booking" | "booked" | "error"
type Queue = "joining" | number
type State = { phase: Phase; activeId: string | null; waitlist: Record<string, Queue>; filled: string[]; announcement: string }
type Action =
  | { type: "book"; id: string }
  | { type: "resolve"; fills: boolean; closesGoal: boolean }
  | { type: "undo" }
  | { type: "dismiss" }
  | { type: "join"; id: string }
  | { type: "joined"; id: string; position: number }
  | { type: "leave"; id: string }

const titleOf = (id: string | null) => SUGGESTIONS.find(item => item.id === id)?.title ?? "The class"

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "book":
      return state.phase === "idle" ? { ...state, phase: "booking", activeId: action.id, announcement: `Booking ${titleOf(action.id)}.` } : state
    case "resolve":
      if (state.phase !== "booking" || !state.activeId) return state
      return action.fills
        ? { ...state, phase: "error", filled: [...state.filled, state.activeId], announcement: "" }
        : { ...state, phase: "booked", announcement: `${titleOf(state.activeId)} booked for tonight. One credit used.${action.closesGoal ? " Weekly goal met." : ""}` }
    case "undo":
      return state.phase === "booked" ? { ...state, phase: "idle", announcement: `${titleOf(state.activeId)} booking undone. Credit returned.` } : state
    case "dismiss":
      // activeId is kept, so focus can return to that card's button.
      return { ...state, phase: "idle" }
    case "join":
      return { ...state, phase: state.phase === "error" ? "idle" : state.phase, waitlist: { ...state.waitlist, [action.id]: "joining" }, announcement: `Joining the waitlist for ${titleOf(action.id)}.` }
    case "joined":
      return state.waitlist[action.id] === "joining"
        ? { ...state, waitlist: { ...state.waitlist, [action.id]: action.position }, announcement: `You are number ${action.position} on the waitlist for ${titleOf(action.id)}.` }
        : state
    case "leave": {
      const waitlist = { ...state.waitlist }
      delete waitlist[action.id]
      return { ...state, waitlist, announcement: `You left the waitlist for ${titleOf(action.id)}.` }
    }
  }
}

/* ---------------------------------------------------------- component */

export type MemberBookingDashboardProps = {
  /** Spring of the card's flight and of the goal ring that closes with it. 260 / 30 settles in about 760 ms. */
  flightStiffness?: number
  flightDamping?: number
  /** Credits left in the 10-class pack before tonight's booking. */
  startCredits?: number
  /** Classes a week the member aims for. Three are done; tonight's booking makes four. */
  weeklyGoal?: number
  showChart?: boolean
  showUndo?: boolean
  /** Shows the loading skeleton instead of the screen. */
  showLoading?: boolean
  /** A week with no classes yet: the strip shows its empty state and the ring starts at zero. */
  showEmptyWeek?: boolean
  /** The class fills while it is being booked, to show the waitlist offer. */
  simulateFullClass?: boolean
  memberName?: string
  /** Portrait images by person (data URIs keep the demo free of network requests). */
  portraits?: MemberBookingPortraits
  className?: string
}

const NAV: { label: string; href: string; icon: LucideIcon; current?: boolean }[] = [
  { label: "Home", href: "#home", icon: House, current: true },
  { label: "Book", href: "#book", icon: CalendarPlus },
  { label: "Timetable", href: "#timetable", icon: CalendarDays },
  { label: "Membership", href: "#membership", icon: CreditCard },
  { label: "Profile", href: "#profile", icon: UserRound },
]

export function MemberBookingDashboard({
  flightStiffness = 260,
  flightDamping = 30,
  startCredits = 3,
  weeklyGoal = 4,
  showChart = true,
  showUndo = true,
  showLoading = false,
  showEmptyWeek = false,
  simulateFullClass = false,
  memberName = "Nadia",
  portraits = {},
  className,
}: MemberBookingDashboardProps) {
  const reduceMotion = useReducedMotion()
  const rootId = useId()
  const tonightTitleId = useId()
  const upcomingTitleId = useId()
  const options = useMemo<FlightOptions>(() => ({ stiffness: Math.max(flightStiffness, 1), damping: Math.max(flightDamping, 1) }), [flightStiffness, flightDamping])
  const goal = Math.max(Math.round(weeklyGoal), 1)
  const [state, dispatch] = useReducer(reducer, { phase: "idle", activeId: null, waitlist: {}, filled: [], announcement: "" })
  const { phase, activeId, waitlist, filled } = state
  const [landed, setLanded] = useState(false)

  const actionButtons = useRef(new Map<string, HTMLButtonElement>())
  const actionRefCallbacks = useRef(new Map<string, (element: HTMLButtonElement | null) => void>())
  const bookedCardRef = useRef<HTMLDivElement>(null)
  const errorActionRef = useRef<HTMLButtonElement>(null)
  const stripRef = useRef<StripHandle>(null)
  const previousPhase = useRef<Phase>(phase)
  const joinTimers = useRef(new Map<string, number>())

  const attended = useMemo(() => (showEmptyWeek ? [] : WEEK.flatMap(day => (day.entry?.state === "attended" ? [day.entry] : []))), [showEmptyWeek])

  useEffect(() => {
    if (phase !== "booking") return
    const closesGoal = attended.length < goal && attended.length + 1 >= goal
    const timer = window.setTimeout(() => dispatch({ type: "resolve", fills: simulateFullClass, closesGoal }), REQUEST_MS)
    return () => window.clearTimeout(timer)
  }, [phase, simulateFullClass, attended, goal])

  // The landing: motion reports the flight complete; reduced motion has no flight; a fallback
  // covers a flight motion could not pair, so the confirmation always comes.
  useEffect(() => {
    if (phase !== "booked") {
      setLanded(false)
      return
    }
    if (reduceMotion) {
      setLanded(true)
      return
    }
    const timer = window.setTimeout(() => setLanded(true), LANDING_FALLBACK_MS)
    return () => window.clearTimeout(timer)
  }, [phase, reduceMotion])
  const onLanded = useCallback(() => setLanded(true), [])

  // One timer per waitlist join, so a second join or a leave never restarts another's request.
  useEffect(() => {
    const timers = joinTimers.current
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [])
  const joinWaitlist = (id: string) => {
    dispatch({ type: "join", id })
    const ahead = filled.includes(id) ? 0 : SUGGESTIONS.find(item => item.id === id)?.waitlistAhead ?? 0
    window.clearTimeout(joinTimers.current.get(id))
    joinTimers.current.set(id, window.setTimeout(() => {
      joinTimers.current.delete(id)
      dispatch({ type: "joined", id, position: ahead + 1 })
    }, REQUEST_MS))
  }
  const leaveWaitlist = (id: string) => {
    window.clearTimeout(joinTimers.current.get(id))
    joinTimers.current.delete(id)
    dispatch({ type: "leave", id })
  }
  const book = (id: string) => {
    stripRef.current?.revealToday()
    dispatch({ type: "book", id })
  }

  // Focus follows the card: into Thursday when it lands, back to its card's button on undo, and to
  // that same card's button when the "just filled" alert closes either way.
  useEffect(() => {
    const from = previousPhase.current
    previousPhase.current = phase
    if (phase === "booked" && from === "booking") bookedCardRef.current?.focus({ preventScroll: true })
    else if (phase === "idle" && (from === "booked" || from === "error") && activeId) actionButtons.current.get(activeId)?.focus({ preventScroll: true })
    else if (phase === "error") errorActionRef.current?.focus({ preventScroll: true })
  }, [phase, activeId])

  /** A stable ref callback per class: no detach and re-attach of every button on each render. */
  const actionRef = (id: string) => {
    let callback = actionRefCallbacks.current.get(id)
    if (!callback) {
      callback = (element: HTMLButtonElement | null) => {
        if (element) actionButtons.current.set(id, element)
        else actionButtons.current.delete(id)
      }
      actionRefCallbacks.current.set(id, callback)
    }
    return callback
  }

  const booked = phase === "booked" ? SUGGESTIONS.find(item => item.id === activeId) ?? null : null
  const failed = phase === "error" ? SUGGESTIONS.find(item => item.id === activeId) ?? null : null
  // Credits, classes and minutes change with the booking; the ring and the chart change on landing.
  const bookedCount = booked ? 1 : 0
  const landedClass = booked && landed ? booked : null
  const goalDone = attended.length + (landedClass ? 1 : 0)
  const goalRemaining = goal - goalDone
  const credits = Math.max(Math.round(startCredits) - bookedCount, 0)
  const minutes = MONTH_BEFORE.minutes + attended.reduce((sum, entry) => sum + entry.minutes, 0) + (booked?.minutes ?? 0)
  const classes = MONTH_BEFORE.classes + attended.length + bookedCount

  const weeks = useMemo<ChartWeek[]>(() => {
    const thisWeek = new Map<Family, number>()
    attended.forEach(entry => thisWeek.set(entry.family, (thisWeek.get(entry.family) ?? 0) + entry.minutes))
    return [
      ...PAST_WEEKS.map(week => ({ label: week.label, segments: Object.entries(week.minutes).map(([family, value]) => ({ family: family as Family, minutes: value ?? 0 })) })),
      { label: "23 Nov", segments: Array.from(thisWeek, ([family, value]) => ({ family, minutes: value })) },
    ]
  }, [attended])
  const bookedSegment = useMemo<Segment>(() => (landedClass ? { family: landedClass.family, minutes: landedClass.minutes } : null), [landedClass])

  const upcoming = useMemo<UpcomingRow[]>(() => {
    const tonight = SUGGESTIONS.flatMap((item): UpcomingRow[] => {
      const queue = waitlist[item.id]
      const base = { id: `tonight-${item.id}`, day: TODAY.label, time: item.time, title: item.title, family: item.family, studio: item.studio, coach: item.coach }
      if (booked?.id === item.id) return [{ ...base, status: "Booked", emphasis: true }]
      if (typeof queue === "number") return [{ ...base, status: `Waitlist #${queue}`, waitlisted: true }]
      return []
    })
    return [...tonight, ...UPCOMING]
  }, [booked, waitlist])
  const visibleUpcoming = upcoming.slice(0, 3)
  const waitlistedCount = upcoming.filter(row => row.waitlisted).length
  const heldCount = upcoming.length - waitlistedCount

  const opens = `Open classes from ${SUGGESTIONS[0].time}.`
  let tonightLine = opens
  if (booked) tonightLine = "You are set for tonight."
  else if (goalRemaining === 1) tonightLine = `${opens} One more finishes your week.`
  else if (goalRemaining > 1) tonightLine = `${opens} ${goalRemaining} more finish your week.`

  return (
    <MotionConfig reducedMotion="user">
      <div
        id={rootId}
        className={cn(
          "bg-background text-foreground relative flex w-full max-w-[1240px] overflow-hidden rounded-2xl border text-left",
          "shadow-[0_32px_80px_-40px_color-mix(in_oklab,var(--color-foreground)_45%,transparent)]",
          className,
        )}
      >
        {/* Rail: icon-only from md, labelled from lg. Phones get the tab bar at the bottom instead. */}
        <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border hidden w-16 shrink-0 flex-col gap-4 border-r p-2 md:flex lg:w-56 lg:p-3">
          <a href={`#${rootId}`} className="focus-visible:ring-ring/50 flex h-11 items-center justify-center gap-2 rounded-lg outline-none focus-visible:ring-3 lg:justify-start lg:px-2">
            <LogoMark className="size-7 shrink-0" />
            <span className="sr-only text-base font-semibold tracking-tight lg:not-sr-only">ShadcnStore</span>
          </a>
          <nav aria-label="Member">
            <ul className="flex flex-col gap-1">
              {NAV.map(item => (
                <li key={item.label}>
                  <a
                    href={item.href === "#home" ? `#${rootId}` : item.href}
                    aria-current={item.current ? "page" : undefined}
                    title={item.label}
                    className={cn(
                      "focus-visible:ring-ring/50 flex h-11 items-center justify-center gap-2.5 rounded-lg text-sm outline-none transition-colors duration-150 ease-out focus-visible:ring-3 lg:h-10 lg:justify-start lg:px-2.5",
                      item.current ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "hover:bg-sidebar-accent/60",
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="sr-only lg:not-sr-only">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href="#profile" className="focus-visible:ring-ring/50 mt-auto flex min-h-11 items-center justify-center gap-2.5 rounded-lg p-1 outline-none focus-visible:ring-3 lg:justify-start">
            <Avatar person={PEOPLE.nadia} src={portraits.nadia} className="size-8 text-xs" />
            <span className="hidden min-w-0 flex-col lg:flex">
              <span className="truncate text-sm font-medium">{memberName}</span>
              <span className="text-muted-foreground truncate text-xs">{PACK.plan}</span>
            </span>
            <span className="sr-only lg:hidden">{`${memberName}, profile`}</span>
          </a>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* A div, not <main>: the host page owns its landmarks, and two instances must not nest them. */}
          <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
            <p className="sr-only" aria-live="polite">{state.announcement}</p>
            <header className="flex items-center gap-3">
              <Avatar person={PEOPLE.nadia} src={portraits.nadia} className="size-10 text-sm md:hidden" />
              <div className="flex flex-col">
                <h1 className="text-2xl font-semibold tracking-tight">{`Morning, ${memberName}`}</h1>
                <p className="text-muted-foreground text-sm">{`${TODAY.label} · ${PACK.plan}`}</p>
              </div>
            </header>

            {showLoading ? (
              <div role="status" aria-busy="true" className="flex flex-col gap-4">
                <span className="sr-only">Loading your week</span>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-6 lg:grid-cols-[1fr_1.3fr_1fr_1.15fr_1.9fr]">
                  {["md:col-span-2 lg:col-span-1", "order-first col-span-2 md:order-none md:col-span-2 lg:col-span-1", "md:col-span-2 lg:col-span-1", "col-span-2 md:col-span-3 lg:col-span-1", "col-span-2 md:col-span-3 lg:col-span-1"].map((span, index) => (
                    <div key={index} className={cn("bg-card flex flex-col gap-3 rounded-xl border p-4", span)}>
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  ))}
                </div>
                <div className="bg-card flex flex-col gap-3 rounded-xl border p-4">
                  <Skeleton className="h-4 w-28" />
                  <div className="grid grid-cols-[repeat(7,7rem)] gap-2 overflow-hidden lg:grid-cols-7">
                    {WEEK.map(day => <Skeleton key={day.key} className="h-[7rem] rounded-xl lg:h-[7.75rem]" />)}
                  </div>
                </div>
                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="bg-card flex flex-col gap-4 rounded-xl border p-4 lg:col-span-2">
                    <Skeleton className="h-4 w-24" />
                    <div className="grid gap-3 sm:grid-cols-3">
                      {SUGGESTIONS.map(item => <Skeleton key={item.id} className="h-60 rounded-xl" />)}
                    </div>
                  </div>
                  <div className="bg-card flex flex-col gap-3 rounded-xl border p-4">
                    <Skeleton className="h-4 w-24" />
                    {UPCOMING.map(item => <Skeleton key={item.id} className="h-14 rounded-lg" />)}
                  </div>
                </div>
              </div>
            ) : (
              <LayoutGroup>
                <Kpis classes={classes} goalDone={goalDone} goal={goal} streakKept={attended.length + bookedCount > 0} credits={credits} minutes={minutes} weeks={weeks} booked={bookedSegment} showChart={showChart} options={options} />

                <WeekStrip emptyWeek={showEmptyWeek} booked={booked} landed={landed} options={options} bookedCardRef={bookedCardRef} onLanded={onLanded} handleRef={stripRef} />

                <div className="grid items-stretch gap-4 lg:grid-cols-3">
                  {/* Tonight */}
                  <section aria-labelledby={tonightTitleId} className="bg-card text-card-foreground flex flex-col gap-4 rounded-xl border p-4 lg:col-span-2">
                    <div className="flex flex-col gap-0.5">
                      <h2 id={tonightTitleId} className="text-sm font-semibold">Tonight</h2>
                      <p className="text-muted-foreground text-xs">{tonightLine}</p>
                    </div>

                    {failed ? (
                      <div role="alert" className="bg-card grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 rounded-lg border px-3 py-2.5 text-sm">
                        <CircleAlert className="mt-0.5 size-4" aria-hidden="true" />
                        <p className="font-medium">This class just filled. Join the waitlist?</p>
                        <div className="text-muted-foreground col-start-2 flex flex-col gap-2">
                          <p>{`The last ${failed.spotNoun[0]} on ${failed.title} went while you were booking. No credit was used.`}</p>
                          <div className="flex flex-wrap gap-2">
                            <Button ref={errorActionRef} className="lg:h-8" onClick={() => joinWaitlist(failed.id)}>Join waitlist</Button>
                            <Button variant="ghost" className="text-foreground lg:h-8" onClick={() => dispatch({ type: "dismiss" })}>Not now</Button>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {/* Cards and confirmation share one grid cell, so the panel never jumps while the cards fade. */}
                    <div className="grid *:[grid-area:1/1]">
                      <div className="grid content-start gap-3 sm:grid-cols-3">
                        {SUGGESTIONS.map(suggestion => {
                          if (booked?.id === suggestion.id) {
                            // Holds the column so the two cards stepping back do not slide left while they fade.
                            return <div key={suggestion.id} aria-hidden="true" className="max-sm:hidden" />
                          }
                          return (
                            <AnimatePresence key={suggestion.id} initial={false}>
                              {booked ? null : (
                                <motion.div key="card" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1, transition: { ...MICRO, delay: RETURN_DELAY } }} exit={{ opacity: 0, scale: 0.97, transition: EXIT }}>
                                  <SuggestionCard
                                    suggestion={suggestion}
                                    phase={phase}
                                    activeId={activeId}
                                    queue={waitlist[suggestion.id]}
                                    filledNow={filled.includes(suggestion.id)}
                                    credits={credits}
                                    goalRemaining={goalRemaining}
                                    options={options}
                                    actionRef={actionRef(suggestion.id)}
                                    coachPortrait={portraits[suggestion.coach]}
                                    onBook={() => book(suggestion.id)}
                                    onJoin={() => joinWaitlist(suggestion.id)}
                                    onLeave={() => leaveWaitlist(suggestion.id)}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          )
                        })}
                      </div>

                      {/*
                        The confirmation mounts with the booking (it holds the panel's height) but
                        stays invisible and inert until the card lands: flight, landing, then receipt.
                      */}
                      <AnimatePresence initial={false}>
                        {booked ? (
                          <motion.div
                            key="confirmation"
                            initial={{ opacity: 0, y: 8 }}
                            animate={landed ? { opacity: 1, y: 0, transition: { ...MICRO, delay: 0.18 } } : { opacity: 0, y: 8 }}
                            exit={{ opacity: 0, transition: { duration: 0.12 } }}
                            inert={!landed}
                            aria-hidden={!landed}
                            className="bg-primary text-primary-foreground relative z-10 flex flex-col gap-4 rounded-xl p-4"
                          >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                              <span className="bg-primary-foreground text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
                                <Check className="size-5" aria-hidden="true" />
                              </span>
                              <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="font-semibold">{`${booked.title} is booked`}</p>
                                <p className="text-primary-foreground/80 text-sm tabular-nums">{`${TODAY.label} · ${booked.time} to ${booked.endTime} · ${PEOPLE[booked.coach].name}`}</p>
                                <p className="flex items-center gap-1.5 text-sm">
                                  <MapPin className="text-primary-foreground/80 size-3.5 shrink-0" aria-hidden="true" />
                                  {`${booked.assignedSpot}, ${booked.studio} ${booked.room}`}
                                </p>
                                {/* Tonight is already inside the 24-hour window, so there is no free-cancel deadline to promise. */}
                                <p className="text-primary-foreground/80 text-xs">Booked inside 24 hours, so cancelling later uses the credit.</p>
                              </div>
                              <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                                {showUndo ? (
                                  <Button className="bg-primary-foreground text-primary hover:bg-primary-foreground/90" onClick={() => dispatch({ type: "undo" })} aria-label={`Undo booking ${booked.title}`}>
                                    <Undo2 aria-hidden="true" />
                                    Undo
                                  </Button>
                                ) : null}
                                <span className="text-primary-foreground/80 text-xs tabular-nums">{`${plural(credits, ["credit", "credits"])} left`}</span>
                              </div>
                            </div>
                            <dl className="grid gap-2 sm:grid-cols-3">
                              {[
                                { term: "Arrive by", detail: `${booked.arriveBy}, check-in opens 15 min before` },
                                { term: booked.assignedSpot, detail: booked.spotNote },
                                { term: "Bring", detail: booked.bring },
                              ].map(item => (
                                <div key={item.term} className="bg-primary-foreground/10 flex flex-col gap-0.5 rounded-lg p-3">
                                  <dt className="text-xs font-medium">{item.term}</dt>
                                  <dd className="text-primary-foreground/80 text-xs">{item.detail}</dd>
                                </div>
                              ))}
                            </dl>
                            {goalRemaining <= 0 ? <p className="text-sm font-medium">{`Weekly goal met. See you at ${booked.time}.`}</p> : null}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </section>

                  <Upcoming titleId={upcomingTitleId} rows={visibleUpcoming} total={upcoming.length} held={heldCount} waitlisted={waitlistedCount} />
                </div>
              </LayoutGroup>
            )}
          </div>

          {/* Phone navigation: a bottom tab bar with 56 px targets, kept inside the frame. */}
          <nav aria-label="Member" className="bg-background sticky bottom-0 z-30 grid grid-cols-5 border-t md:hidden">
            {NAV.map(item => (
              <a
                key={item.label}
                href={item.href === "#home" ? `#${rootId}` : item.href}
                aria-current={item.current ? "page" : undefined}
                className={cn("focus-visible:ring-ring/50 flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:ring-3", item.current ? "text-foreground" : "text-muted-foreground")}
              >
                <item.icon className="size-5" aria-hidden="true" />
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </MotionConfig>
  )
}

/** What is held from now on, tonight first; a waitlist place is counted apart from what is held. */
const Upcoming = memo(function Upcoming({ titleId, rows, total, held, waitlisted }: { titleId: string; rows: UpcomingRow[]; total: number; held: number; waitlisted: number }) {
  return (
    <section aria-labelledby={titleId} className="bg-card text-card-foreground flex flex-col gap-3 rounded-xl border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id={titleId} className="text-sm font-semibold">Coming up</h2>
          <p className="text-muted-foreground text-xs">{`${held} ${held === 1 ? "class" : "classes"} held for you${waitlisted > 0 ? `, ${waitlisted} on a waitlist` : ""}`}</p>
        </div>
        <a href="#bookings" className="focus-visible:ring-ring/50 -my-3 inline-flex min-h-11 items-center rounded-sm text-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3">
          {total > 3 ? `${total - 3} more in My bookings` : "My bookings"}
        </a>
      </div>
      {/* `relative`: popLayout places the leaving row absolutely against this list. */}
      <ul className="relative flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map(row => {
            const Icon = FAMILIES[row.family].icon
            return (
              <motion.li key={row.id} layout="position" layoutDependency={rows.map(item => item.id).join(",")} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={MICRO} className="flex items-center gap-2.5 rounded-lg border px-3 py-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg" style={tint(row.family, 20)}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-muted-foreground text-xs tabular-nums">{`${row.day} · ${row.time}`}</p>
                  <p className="truncate text-sm font-medium">{row.title}</p>
                  <p className="text-muted-foreground truncate text-xs">{`${row.studio} · ${PEOPLE[row.coach].name}`}</p>
                </div>
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs", row.emphasis ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>{row.status}</span>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      <p className="text-muted-foreground mt-auto flex items-start gap-2 text-xs">
        <Clock className="mt-px size-3.5 shrink-0" aria-hidden="true" />
        Cancel free up to 24 hours before a class starts. Later cancels and no-shows use the credit.
      </p>
    </section>
  )
})

function SuggestionCard({
  suggestion,
  phase,
  activeId,
  queue,
  filledNow,
  credits,
  goalRemaining,
  options,
  actionRef,
  coachPortrait,
  onBook,
  onJoin,
  onLeave,
}: {
  suggestion: Suggestion
  phase: Phase
  activeId: string | null
  queue: Queue | undefined
  filledNow: boolean
  credits: number
  goalRemaining: number
  options: FlightOptions
  actionRef: (element: HTMLButtonElement | null) => void
  coachPortrait?: string
  onBook: () => void
  onJoin: () => void
  onLeave: () => void
}) {
  const coach = PEOPLE[suggestion.coach]
  const isFull = suggestion.spotsLeft === 0 || filledNow
  const spotsLeft = isFull ? 0 : suggestion.spotsLeft
  const ahead = filledNow ? 0 : suggestion.waitlistAhead
  const isBooking = phase === "booking" && activeId === suggestion.id
  const busy = phase === "booking"
  const isSpin = suggestion.id === "spin-climb"
  const status =
    typeof queue === "number"
      ? `You are #${queue} on the waitlist`
      : isFull
        ? ahead > 0 ? `Full · ${ahead} waiting` : "Full · waitlist open"
        : `${plural(spotsLeft, suggestion.spotNoun)} left`

  // One button per card whose label and job change with the state: the DOM node survives, so a
  // keyboard member keeps focus through Book, Booking, Join waitlist, Joining and Leave waitlist.
  let action: { label: string; ariaLabel: string; onClick: () => void; variant: ButtonVariant; unavailable: boolean; pending: boolean }
  if (typeof queue === "number") action = { label: "Leave waitlist", ariaLabel: `Leave the waitlist for ${suggestion.title} at ${suggestion.time}`, onClick: onLeave, variant: "ghost", unavailable: false, pending: false }
  else if (queue === "joining") action = { label: "Joining", ariaLabel: `Joining the waitlist for ${suggestion.title}`, onClick: () => {}, variant: "outline", unavailable: true, pending: true }
  else if (isFull) action = { label: "Join waitlist", ariaLabel: `Join the waitlist for ${suggestion.title} at ${suggestion.time}, ${suggestion.studio}`, onClick: onJoin, variant: "outline", unavailable: busy, pending: false }
  else
    action = {
      label: isBooking ? "Booking" : credits === 0 ? "No credits left" : "Book",
      ariaLabel: credits === 0 ? `No credits left to book ${suggestion.title}` : `Book ${suggestion.title} at ${suggestion.time}, ${suggestion.studio}, one credit`,
      onClick: onBook,
      variant: suggestion.reason ? "default" : "outline",
      unavailable: busy || credits === 0,
      pending: isBooking,
    }

  return (
    <FlightCard layoutId={`mbd-class-${suggestion.id}`} options={options} layoutDependency={phase === "booked" ? activeId : null} className="bg-card text-card-foreground h-full border">
      <article aria-label={`${suggestion.title}, ${suggestion.time}`} className="flex h-full flex-col gap-3 p-4">
        <FamilyChip family={suggestion.family} />
        <div className="flex flex-col gap-0.5">
          <p className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tabular-nums">{suggestion.time}</span>
            <span className="text-muted-foreground text-xs tabular-nums">{`to ${suggestion.endTime}`}</span>
          </p>
          <h3 className="font-medium">{suggestion.title}</h3>
          <p className="text-muted-foreground text-xs">{`${suggestion.minutes} min · ${suggestion.studio}`}</p>
          {suggestion.reason && goalRemaining === 1 && !isFull ? (
            <p className="text-primary flex items-center gap-1 text-xs font-medium">
              <Target className="size-3.5" aria-hidden="true" />
              {suggestion.reason}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Avatar person={coach} src={coachPortrait} />
          {coach.name}
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="bg-foreground/10 h-1 overflow-hidden rounded-full" aria-hidden="true">
            <span className="block h-full rounded-full" style={{ ...solid(suggestion.family), width: `${((suggestion.capacity - spotsLeft) / suggestion.capacity) * 100}%` }} />
          </div>
          <p className="text-muted-foreground text-xs tabular-nums">{status}</p>
        </div>
        <div className="mt-auto">
          <Button
            ref={actionRef}
            id={isSpin ? "book-spin-climb" : undefined}
            data-slot={isSpin ? "book-class" : undefined}
            variant={action.variant}
            className="w-full"
            unavailable={action.unavailable}
            onClick={action.onClick}
            aria-label={action.ariaLabel}
          >
            {action.pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {action.label}
          </Button>
        </div>
      </article>
    </FlightCard>
  )
}

export default MemberBookingDashboard
