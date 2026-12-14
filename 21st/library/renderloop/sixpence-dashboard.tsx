"use client"

import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Bus,
  CalendarClock,
  ChartPie,
  ChevronDown,
  Coffee,
  CreditCard,
  Fuel,
  House,
  Landmark,
  Lock,
  type LucideIcon,
  Music,
  Plug,
  Plus,
  ReceiptText,
  Search,
  Settings,
  Shirt,
  ShoppingBasket,
  Snowflake,
  Soup,
  Ticket,
  User,
  X,
} from "lucide-react"
import * as React from "react"
import { flushSync } from "react-dom"

/* ------------------------------------------------------------------ data */

/** The four money colors, or no color. Each one is a prop: colorIn, colorOut, colorSaved, colorExtra. */
export type SixpenceTone = "in" | "out" | "saved" | "extra" | "plain"
export type SixpenceIcon = "coffee" | "person" | "shirt" | "train" | "basket" | "music" | "home" | "bowl" | "plug" | "ticket" | "fuel" | "bank" | "bill"
export type SixpenceAction = "send" | "request" | "add"
export type SixpencePage = "cards" | "transactions" | "budgets" | "bills" | "settings"
/** The pages that are only described here. Overview, Cards and Transactions are full pages. */
export type SixpenceLockedPage = "budgets" | "bills" | "settings"

export interface SixpenceCard {
  id: string
  name: string
  /** Debit, Virtual and so on. */
  kind: string
  last4: string
  /** MM/YY */
  expires: string
  tone: Exclude<SixpenceTone, "plain">
  /** Monthly limit the slider on the Cards page starts at. Default 1000. */
  limit?: number
  /** One line under the card's name on the Cards page. */
  note?: string
}
export interface SixpenceMonth {
  /** Short name under the bars: "Nov". */
  key: string
  name: string
  in: number
  out: number
}
export interface SixpenceCategory {
  id: string
  name: string
  tone: SixpenceTone
  /** Monthly limit. */
  budget: number
}
export interface SixpenceTransaction {
  id: string
  who: string
  /** A category id, "in" for money coming in, or "transfer". */
  category: string
  label: string
  /** YYYY-MM-DD */
  date: string
  time: string
  /** Negative when money goes out. */
  amount: number
  icon: SixpenceIcon
  /** Card id, or null for the account itself. */
  card: string | null
}
export interface SixpenceBill {
  id: string
  name: string
  /** YYYY-MM-DD */
  date: string
  amount: number
  paid?: boolean
}
export interface SixpenceGoal {
  name: string
  saved: number
  target: number
  monthly: number
}

const defaultCopy = {
  title: "Enter your code",
  description: "We sent six digits to the phone ending in 62.",
  hint: "Any six digits open it. 000000 shows a wrong code.",
  wrong: "That code did not match. Check the message and try again.",
  resent: "Sent. It can take a few seconds to arrive.",
  fill: "Fill a demo code",
  resend: "Send again",
  /** In the four lines below, {brand} becomes the product name and {page} the page name. */
  included: "Included in the full {brand} app",
  lockedTitle: "{page} is in the full app",
  lockedIntro: "This page comes with the complete {brand} app. Here is what it does:",
  sketch: "A sketch of the {page} page",
  fullApp: "See the full app",
  cardsMore: "The full app also makes new cards, shows the full number and removes a card with Undo.",
  transactionsMore: "In the full app you can also change a payment's category and add a note to it.",
}

/** What each page of the full app does. Shown when someone opens a page that is not in this component. */
const defaultNotes: Record<SixpenceLockedPage, string[]> = {
  budgets: [
    "One budget per category, raised or lowered in steps of $25.",
    "A bar for each category and a plain line: how much is spent, left or over.",
    "Savings goals you can add, edit and delete, with Undo and quick add buttons.",
    "Each goal works out the date you get there at your monthly amount.",
  ],
  bills: [
    "A month calendar with a dot for every bill, due or paid.",
    "Press a day to add a bill on that date.",
    "Pay now, edit, and an autopay switch on each bill.",
    "Paid bills move to their own list, and the balance follows.",
  ],
  settings: [
    "A profile form for name and email that says what is wrong and how to fix it.",
    "A dark and light switch: silver on dark, graphite on light.",
    "Notification switches for bill reminders, large payments and a weekly summary.",
    "Lock now, which plays the opening backwards.",
  ],
}

const txn = (id: number, day: number, time: string, who: string, category: string, label: string, amount: number, icon: SixpenceIcon, card: string | null): SixpenceTransaction => ({
  id: `t${id}`,
  who,
  category,
  label,
  date: `2026-12-${String(day).padStart(2, "0")}`,
  time,
  amount,
  icon,
  card,
})

/** Sample data. Every number on the page is added up from these lists. */
const sample = {
  today: "2026-12-12",
  balance: 4829.16,
  history: [
    4441.2, 4398.02, 4290.64, 4251.1, 4180.33, 4102.75, 4067.4, 3980.12, 3861.57, 3790.2, 3742.88, 3655.41, 3590.06, 3498.73, 3104.82, 8224.82, 8150.3, 6650.3, 5700.3,
    5611.94, 5540.18, 5462.7, 5310.25, 5244.91, 5198.33, 5120.47, 5033.8, 4964.52, 4901.16, 4829.16,
  ],
  cards: [
    { id: "everyday", name: "Everyday", kind: "Debit", last4: "4471", expires: "08/29", tone: "out", limit: 2500, note: "Your main card" },
    { id: "travel", name: "Travel", kind: "Multi-currency", last4: "9026", expires: "03/28", tone: "saved", limit: 1500, note: "€642.18 and £120.00 ready" },
    { id: "online", name: "Online", kind: "Virtual", last4: "1183", expires: "11/27", tone: "in", limit: 800, note: "Online shops only" },
  ] as SixpenceCard[],
  months: [
    { key: "Jul", name: "July", in: 5120, out: 4310.44 },
    { key: "Aug", name: "August", in: 5120, out: 4688.1 },
    { key: "Sep", name: "September", in: 5480, out: 4102.75 },
    { key: "Oct", name: "October", in: 5120, out: 4975.31 },
    { key: "Nov", name: "November", in: 5355, out: 4421.86 },
  ] as SixpenceMonth[],
  categories: [
    { id: "housing", name: "Housing", tone: "out", budget: 950 },
    { id: "food", name: "Food", tone: "extra", budget: 600 },
    { id: "shopping", name: "Shopping", tone: "saved", budget: 300 },
    { id: "transport", name: "Transport", tone: "in", budget: 200 },
    { id: "fun", name: "Fun", tone: "plain", budget: 250 },
  ] as SixpenceCategory[],
  transactions: [
    txn(1, 12, "8:14 AM", "Corner Roast", "food", "Food", -6.75, "coffee", "everyday"),
    txn(2, 11, "7:52 PM", "Lina Ortega", "in", "Paid you back", 48, "person", null),
    txn(3, 11, "1:06 PM", "Fold & Thread", "shopping", "Shopping", -89.9, "shirt", "online"),
    txn(4, 11, "12:31 PM", "Noodle Bar", "food", "Food", -23.4, "bowl", "everyday"),
    txn(5, 10, "4:45 PM", "Volt Electronics", "in", "Refund", 192, "plug", null),
    txn(6, 10, "8:41 AM", "City Metro", "transport", "Transport", -33, "train", "everyday"),
    txn(7, 9, "9:10 PM", "Hall Nine tickets", "fun", "Fun", -65.02, "ticket", "everyday"),
    txn(8, 9, "6:20 PM", "Greenleaf Market", "food", "Food", -86.67, "basket", "everyday"),
    txn(9, 8, "12:00 AM", "Tunewave", "fun", "Fun", -11.99, "music", "online"),
    txn(10, 8, "8:09 AM", "Corner Roast", "food", "Food", -5.25, "coffee", "everyday"),
    txn(11, 7, "8:32 PM", "Night Market", "food", "Food", -31.5, "bowl", "everyday"),
    txn(12, 7, "2:15 PM", "Paper & Pine", "shopping", "Shopping", -34.54, "shirt", "everyday"),
    txn(13, 6, "7:48 PM", "Saffron Kitchen", "food", "Food", -61.8, "bowl", "everyday"),
    txn(14, 6, "11:20 PM", "Hopper rides", "transport", "Transport", -18.4, "train", "everyday"),
    txn(15, 5, "8:05 PM", "Lumen Cinema", "fun", "Fun", -27, "ticket", "everyday"),
    txn(16, 5, "5:38 PM", "Greenleaf Market", "food", "Food", -73.22, "basket", "everyday"),
    txn(17, 4, "7:55 AM", "Daily Bread", "food", "Food", -12.9, "coffee", "everyday"),
    txn(18, 4, "6:12 PM", "Northside Fuel", "transport", "Transport", -52.5, "fuel", "everyday"),
    txn(19, 3, "3:27 PM", "Volt Electronics", "shopping", "Shopping", -144, "plug", "online"),
    txn(20, 3, "8:11 AM", "Corner Roast", "food", "Food", -6.75, "coffee", "everyday"),
    txn(21, 2, "12:00 AM", "Screenly", "fun", "Fun", -15.49, "music", "online"),
    txn(22, 2, "6:44 PM", "Greenleaf Market", "food", "Food", -104.12, "basket", "everyday"),
    txn(23, 1, "9:00 AM", "Rent, 14 Alder St", "housing", "Housing", -950, "home", "everyday"),
    txn(24, 1, "8:02 AM", "City Metro", "transport", "Transport", -40, "train", "everyday"),
  ],
  bills: [
    { id: "phone", name: "Phone plan", date: "2026-12-13", amount: 32 },
    { id: "electric", name: "Electric", date: "2026-12-15", amount: 86.4 },
    { id: "gym", name: "Gym", date: "2026-12-17", amount: 39 },
    { id: "internet", name: "Internet", date: "2026-12-22", amount: 45 },
  ] as SixpenceBill[],
  goal: { name: "Kyoto in April", saved: 2140, target: 3600, monthly: 365 } as SixpenceGoal,
}

export interface SixpenceDashboardProps {
  /** Product name, shown on the rail. */
  brand?: string
  /** The person who is signed in. */
  userName?: string
  /** Money that can be spent now, in dollars. The six code boxes turn into this number. */
  balance?: number
  /** End-of-day balance for the last 30 days, oldest first. Drawn as the line on the balance card. */
  history?: number[]
  /** Today as YYYY-MM-DD. The sample data is fixed, so the default is fixed too. Pass the real date with real data. */
  today?: string
  /** Payment cards in the stack. */
  cards?: SixpenceCard[]
  /** Earlier months for the in and out bars. The current month is added up from the transactions. */
  months?: SixpenceMonth[]
  /** Spending categories with their monthly limits. */
  categories?: SixpenceCategory[]
  /** This month's transactions, newest first. */
  transactions?: SixpenceTransaction[]
  /** Bills that are not paid yet. */
  bills?: SixpenceBill[]
  /** The savings goal on the page. */
  goal?: SixpenceGoal
  /** Return true, or a promise of true, when the code is right. Default: every code opens it but 000000. */
  onVerify?: (code: string) => boolean | Promise<boolean>
  /** Called when the dashboard has opened. */
  onUnlock?: () => void
  /** Called when the dashboard is locked again. */
  onLock?: () => void
  /** Called for Send, Request and Add money. Without it, the buttons make sample payments so the numbers move. */
  onAction?: (action: SixpenceAction) => void
  /** Called when the page changes. Overview, Cards and Transactions are full pages; Budgets, Bills and Settings open a card that says what they do in the full app, beside a sketch of the page. */
  onNavigate?: (page: "overview" | SixpencePage) => void
  /** Link on that card, such as your shop page. Leave it out for no link. */
  fullAppUrl?: string
  /** Replace the points listed for Budgets, Bills or Settings. */
  pageNotes?: Partial<Record<SixpenceLockedPage, string[]>>
  /** If set, the sign-in screen gets a button that types this code. */
  demoCode?: string
  /** Seconds before "Send again" can be pressed. */
  resendAfter?: number
  /** Called when "Send again" is pressed. */
  onResend?: () => void
  /** Put the cursor in the code field on load. */
  autoFocus?: boolean
  /** Start with the dashboard already open. Lock still goes back to the code screen. */
  defaultUnlocked?: boolean
  /** Color of everything you press: the code boxes, the balance card, the coin. Any CSS color. Default: the theme's primary color. */
  metal?: string
  /** Color for money coming in. Any CSS color. Default: the theme's chart-2. */
  colorIn?: string
  /** Color for money going out. Default: the theme's chart-1. */
  colorOut?: string
  /** Color for money saved. Default: the theme's chart-3. */
  colorSaved?: string
  /** A fourth color for categories and cards. Default: the theme's chart-4. */
  colorExtra?: string
  /** Replace any of the words on the sign-in screen and in the notes. */
  copy?: Partial<typeof defaultCopy>
  className?: string
}

/* --------------------------------------------------------------- helpers */

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const money = (n: number) => usd.format(n)
const signed = (n: number) => (n < 0 ? "−" : "+") + usd.format(Math.abs(n))
const sum = (list: number[]) => list.reduce((s, n) => s + n, 0)

const at = (iso: string) => new Date(`${iso}T12:00:00`)
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const plusDays = (iso: string, n: number) => {
  const d = at(iso)
  d.setDate(d.getDate() + n)
  return isoOf(d)
}
const shortDate = (iso: string) => at(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const dayLabel = (iso: string, today: string) => (iso === today ? "Today" : iso === plusDays(today, -1) ? "Yesterday" : shortDate(iso))
const longDay = (iso: string, today: string) =>
  iso === today || iso === plusDays(today, -1) ? dayLabel(iso, today) : at(iso).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })

const css = (o: Record<string, string | number | undefined>) => o as React.CSSProperties
const fill = (tone: SixpenceTone) => (tone === "plain" ? undefined : css({ "--c": `var(--sx-${tone})` }))
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

const ICONS: Record<SixpenceIcon, LucideIcon> = {
  coffee: Coffee,
  person: User,
  shirt: Shirt,
  train: Bus,
  basket: ShoppingBasket,
  music: Music,
  home: House,
  bowl: Soup,
  plug: Plug,
  ticket: Ticket,
  fuel: Fuel,
  bank: Landmark,
  bill: ReceiptText,
}

type PageId = "overview" | SixpencePage

const NAV: { id: PageId; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: House },
  { id: "cards", label: "Cards", icon: CreditCard },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "budgets", label: "Budgets", icon: ChartPie },
  { id: "bills", label: "Bills", icon: CalendarClock },
]
const SETTINGS = { id: "settings", label: "Settings", icon: Settings } as const
/** The pages that are built here in full. */
const FULL: PageId[] = ["overview", "cards", "transactions"]
const PAGE = Object.fromEntries([...NAV, SETTINGS].map((p) => [p.id, p])) as Record<PageId, (typeof NAV)[number]>

/* ----------------------------------------------------- the plate's sizes */

/** locked: six boxes. accepted: they take the press. fused: one bar. opening: the bar grows into the card. open. closing: back to a bar. */
type Stage = "locked" | "accepted" | "fused" | "opening" | "open" | "closing"
type Rect = { left: number; top: number; width: number; height: number }

/** Every size the plate needs, in px, so nothing is animated in em. */
type Geo = {
  phone: boolean
  cw: number
  ch: number
  g: number
  fsL: number
  rL: number
  /** width of each digit 0 to 9 once open */
  dw: number[]
  chO: number
  fsO: number
  rO: number
  pad: number
  fy: number
  wDollar: number
  wComma: number
  wDot: number
}

/** host: an element inside the component, so text is measured in its font. Without it, widths are guessed. */
function computeGeo(width: number, slotWidth: number, digits: number, host: HTMLElement | null): Geo {
  const phone = width < 640
  const g = phone ? 8 : 10
  const cw = phone ? Math.floor(Math.min(54, (width - 48 - 5 * g) / 6)) : 62
  const pad = phone ? 20 : 28
  const fsO = Math.round(Math.max(34, Math.min(88, (slotWidth - pad * 2) / (5.7 + 0.74 * Math.max(0, digits - 6)))))
  const probe = (text: string, fontSize: number, guess: number) => {
    if (!host) return fontSize * guess
    const s = document.createElement("span")
    s.className = "sxp-figure"
    s.style.cssText = `position:absolute;visibility:hidden;white-space:pre;line-height:1;font-size:${fontSize}px`
    s.textContent = text
    host.append(s)
    const w = s.getBoundingClientRect().width
    s.remove()
    return w
  }
  return {
    phone,
    cw,
    ch: Math.round(cw * 1.26),
    g,
    fsL: Math.round(cw * 0.54),
    rL: phone ? 12 : 14,
    dw: Array.from({ length: 10 }, (_, d) => Math.round(probe(String(d), fsO, 0.66) * 10) / 10),
    chO: Math.round(fsO * 1.04),
    fsO,
    rO: phone ? 24 : 28,
    pad,
    fy: phone ? 46 : 60,
    wDollar: probe("$", fsO * 0.5, 0.66),
    wComma: probe(",", fsO, 0.3),
    wDot: probe(".", fsO, 0.3),
  }
}

/**
 * Lays an amount out over the six code boxes. The last six digits each get a box.
 * A bigger amount puts its extra digits in front; a smaller one leaves the first boxes empty.
 */
function layout(amount: number) {
  const all = Math.round(Math.abs(amount) * 100)
    .toString()
    .padStart(3, "0")
  const whole = all.length - 2
  const commaAfter = (j: number) => j < whole - 1 && (whole - 1 - j) % 3 === 0
  const extras = all
    .slice(0, Math.max(0, all.length - 6))
    .split("")
    .map((d, j) => ({ digit: Number(d), comma: commaAfter(j) }))
  const boxes = Array.from({ length: 6 }, (_, k) => {
    const j = all.length - 6 + k
    return j < 0 ? null : { digit: Number(all[j]), comma: commaAfter(j), dot: j === whole }
  })
  return { extras, boxes }
}

const REEL = Array.from({ length: 20 }, (_, i) => i % 10)

/* ------------------------------------------------------------ small parts */

/** The mark: a metal coin with a milled edge and a 6. */
function Coin({ size = 28 }: { size?: number }) {
  return (
    <span className="sxp-metal inline-grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size} height={size} fill="none" stroke="currentColor">
        <circle cx="16" cy="16" r="12.4" strokeWidth="1.1" strokeDasharray="1 1.6" opacity="0.7" />
        <path d="M19.4 10.6c-3.7.4-6.2 3.1-6.2 6.6 0 2.5 1.5 4.2 3.7 4.2 2 0 3.4-1.4 3.4-3.3 0-1.8-1.2-3-2.9-3-1 0-1.8.4-2.3 1.1" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
    </span>
  )
}

/** A banknote rosette, drawn in line. Printed on the payment cards. */
function Rosette({ className }: { className?: string }) {
  const n = 30
  return (
    <svg viewBox="-100 -100 200 200" className={className} fill="none" stroke="currentColor" strokeWidth="0.55" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} rx="98" ry="36" transform={`rotate(${(i * 180) / n})`} />
      ))}
      {Array.from({ length: n / 2 }, (_, i) => (
        <ellipse key={`s${i}`} rx="52" ry="15" transform={`rotate(${(i * 360) / n + 4})`} />
      ))}
    </svg>
  )
}

const title = "text-[0.9375rem] leading-tight font-[650] tracking-[-0.01em]"
const meta = "text-[0.8125rem] text-muted-foreground"
const more = "rounded-md text-[0.8125rem] font-[600] text-foreground/80 underline decoration-input underline-offset-4 transition-colors duration-150 hover:text-foreground hover:decoration-foreground"

/* ---------------------------------------------------------------- panels */

const CARD_H = 158

type Frozen = Record<string, boolean>

function CardStack({ cards, spentOn, frozen, onFreeze }: { cards: SixpenceCard[]; spentOn: (cardId: string) => number; frozen: Frozen; onFreeze: (cardId: string) => void }) {
  const [picked, setPicked] = React.useState(() => cards.map((c) => c.id).reverse())
  // the card being pulled to the front, and where it started
  const [pulled, setPulled] = React.useState<{ id: string; y: number; s: number } | null>(null)
  const ids = cards.map((c) => c.id)
  const order = [...picked.filter((id) => ids.includes(id)), ...ids.filter((id) => !picked.includes(id))]
  // the strips share 68px, so the stack keeps its height with 3, 4 or 5 cards
  const peek = Math.min(34, 68 / Math.max(1, order.length - 1))
  const step = Math.min(0.04, 0.1 / Math.max(1, order.length - 1))
  const frontId = order[order.length - 1]
  const front = cards.find((c) => c.id === frontId)
  if (!front) return null
  const isFrozen = !!frozen[frontId]

  return (
    <section className="sxp-panel flex h-full flex-col p-5" aria-label="Cards">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={title}>Cards</h2>
        <p className={meta}>Tap a card to bring it forward</p>
      </div>

      <div className="relative isolate mt-4" style={{ height: peek * (cards.length - 1) + CARD_H }}>
        {cards.map((card) => {
          const pos = order.indexOf(card.id)
          const depth = order.length - 1 - pos
          const isPulled = pulled?.id === card.id
          return (
            <button
              key={card.id}
              type="button"
              className="sxp-paycard"
              aria-pressed={depth === 0}
              aria-label={`${card.name} card ending in ${card.last4}`}
              data-frozen={frozen[card.id] || undefined}
              data-pulled={isPulled || undefined}
              onAnimationEnd={(e) => e.animationName === "sxp-pull" && setPulled(null)}
              onClick={() => {
                if (depth === 0) return
                setPulled({ id: card.id, y: pos * peek, s: 1 - depth * step })
                setPicked([...order.filter((id) => id !== card.id), card.id])
              }}
              style={css({ height: CARD_H, zIndex: pos, "--y": `${pos * peek}px`, "--s": 1 - depth * step, ...(isPulled && pulled ? { "--y0": `${pulled.y}px`, "--s0": pulled.s } : {}) })}
            >
              <span className="sxp-face sxp-fill" style={fill(card.tone)}>
                <Rosette className="absolute -right-14 -bottom-24 size-64 opacity-35" />
                <span className="absolute top-2 left-4 text-[0.8125rem] font-[680]">{card.name}</span>
                <span className="sxp-figure absolute top-2 right-4 text-[0.8125rem]">
                  <span aria-hidden="true">{"•• "}</span>
                  {card.last4}
                </span>
                <span className="sxp-chip absolute top-[58px] left-4 h-[26px] w-[34px] rounded-md" aria-hidden="true" />
                <span className="absolute bottom-3.5 left-4 text-xs font-[600]">
                  {card.kind} · Expires {card.expires}
                </span>
                <span className="absolute right-3.5 bottom-3">
                  <Coin size={26} />
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <p className="min-w-0 text-[0.8125rem] leading-tight text-foreground/80" role="status">
          {isFrozen ? `${front.name} is frozen` : `${money(spentOn(frontId))} spent this month`}
        </p>
        <button type="button" className="sxp-btn sxp-btn-quiet shrink-0" aria-pressed={isFrozen} onClick={() => onFreeze(frontId)}>
          <Snowflake size={15} strokeWidth={2.2} aria-hidden="true" />
          {isFrozen ? "Unfreeze" : "Freeze"}
        </button>
      </div>
    </section>
  )
}

const BAR_H = 188

function Flow({ months }: { months: (SixpenceMonth & { partial?: boolean })[] }) {
  const [sel, setSel] = React.useState(months.length - 1)
  const max = Math.max(1, ...months.flatMap((m) => [m.in, m.out]))
  const m = months[Math.min(sel, months.length - 1)]
  const net = m.in - m.out

  return (
    <section className="sxp-panel flex h-full flex-col p-5" aria-label="Money in and out">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className={title}>Money in and out</h2>
          <p className={`${meta} mt-1`} aria-live="polite">
            {m.name}
            {m.partial ? " so far" : ""}
          </p>
        </div>
        <dl className="flex gap-6 whitespace-nowrap @max-[359px]:gap-2.5 @max-[359px]:[&_dd]:text-[0.875rem]">
          {(
            [
              ["In", money(m.in), "in", ""],
              ["Out", money(m.out), "out", ""],
              ["Kept", signed(net), "", net < 0 ? "sxp-text-out" : "sxp-text-in"],
            ] as const
          ).map(([label, value, swatch, color]) => (
            <div key={label} className="text-right">
              <dt className={`${meta} flex items-center justify-end gap-1.5`}>
                {swatch && <span className="sxp-fill size-2 rounded-[3px]" style={fill(swatch)} aria-hidden="true" />}
                {label}
              </dt>
              <dd className={`sxp-figure mt-0.5 text-[1.0625rem] ${color}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        className="relative mt-5 grid"
        style={{ gridTemplateColumns: `repeat(${months.length}, 1fr)` }}
        role="group"
        aria-label="Pick a month"
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
          e.preventDefault()
          const next = Math.max(0, Math.min(months.length - 1, sel + (e.key === "ArrowRight" ? 1 : -1)))
          setSel(next)
          e.currentTarget.querySelectorAll("button")[next]?.focus()
        }}
      >
        <span
          className="absolute inset-y-0 left-0 rounded-2xl bg-muted ring-1 ring-border transition-transform duration-[260ms] ease-out ring-inset"
          style={{ width: `${100 / months.length}%`, transform: `translateX(${sel * 100}%)` }}
          aria-hidden="true"
        />
        {months.map((mo, k) => (
          <button
            key={mo.key}
            type="button"
            className="relative flex flex-col items-center gap-2 rounded-2xl px-0 pt-3 pb-2.5"
            aria-pressed={k === sel}
            aria-label={`${mo.name}: in ${money(mo.in)}, out ${money(mo.out)}`}
            tabIndex={k === sel ? 0 : -1}
            onMouseEnter={() => setSel(k)}
            onFocus={() => setSel(k)}
            onClick={() => setSel(k)}
          >
            <span className="flex w-full items-end justify-center gap-1.5" style={{ height: BAR_H }}>
              <span className="sxp-bar sxp-fill w-[24%] max-w-[22px] rounded-t-[7px] rounded-b-[3px]" style={css({ ...fill("in"), height: Math.max(4, (mo.in / max) * BAR_H), "--b": k * 2 })} />
              <span className="sxp-bar sxp-fill w-[24%] max-w-[22px] rounded-t-[7px] rounded-b-[3px]" style={css({ ...fill("out"), height: Math.max(4, (mo.out / max) * BAR_H), "--b": k * 2 + 1 })} />
            </span>
            <span className={`text-xs font-[620] transition-colors duration-150 ${k === sel ? "text-foreground" : "text-muted-foreground"}`}>{mo.key}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function Spending({ rows, month }: { rows: (SixpenceCategory & { spent: number })[]; month: string }) {
  const [hot, setHot] = React.useState<string | null>(null)
  const spent = sum(rows.map((c) => c.spent))
  const budget = sum(rows.map((c) => c.budget))

  return (
    <section className="sxp-panel flex h-full flex-col p-5" aria-label={`Spent in ${month}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={title}>Spent in {month}</h2>
        <p className={meta}>{budget - spent >= 0 ? `${money(budget - spent)} left` : `${money(spent - budget)} over`}</p>
      </div>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="sxp-figure text-[2rem] leading-none">{money(spent)}</span>
        <span className={meta}>of {money(budget)}</span>
      </p>

      <div className="mt-4 flex h-3.5 gap-[3px]" aria-hidden="true">
        {rows.map((c, k) => (
          <span
            key={c.id}
            className="sxp-grow sxp-dot rounded-[5px] transition-opacity duration-150"
            style={css({ ...fill(c.tone), width: `${(c.spent / Math.max(1, budget, spent)) * 100}%`, opacity: hot && hot !== c.id ? 0.22 : 1, "--b": k })}
          />
        ))}
        <span className="flex-1 rounded-[5px] bg-border" />
      </div>

      <ul className="-mx-2 mt-3 flex flex-col">
        {rows.map((c) => {
          const left = c.budget - c.spent
          return (
            <li key={c.id} className="flex h-9 items-center gap-3 rounded-lg px-2 transition-colors duration-150 hover:bg-muted" onMouseEnter={() => setHot(c.id)} onMouseLeave={() => setHot(null)}>
              <span className="sxp-dot size-2.5 rounded-[3px]" style={fill(c.tone)} aria-hidden="true" />
              <span className="flex-1 font-[560]">{c.name}</span>
              <span className={`${meta} @max-[420px]:hidden`}>{Math.abs(left) < 0.005 ? "at its limit" : left > 0 ? `${money(left)} left` : `${money(-left)} over`}</span>
              <span className="sxp-figure w-[5.5rem] text-right text-[0.9375rem]">{money(c.spent)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

type RowProps = { t: SixpenceTransaction; tone: SixpenceTone; today: string; paidWith: string; open: boolean; fresh: boolean; onToggle: () => void; showDay?: boolean }

/** One transaction. Press it to see how it was paid. */
function Row({ t, tone, today, paidWith, open, fresh, onToggle, showDay = true }: RowProps) {
  const Icon = ICONS[t.icon]
  return (
    <li className={`border-t border-border first:border-t-0 ${fresh ? "sxp-row-new" : ""}`}>
      <button type="button" className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors duration-150 hover:bg-muted/70" aria-expanded={open} onClick={onToggle}>
        <span className={`grid size-10 shrink-0 place-items-center rounded-[13px] ${tone === "plain" ? "bg-muted ring-1 ring-input ring-inset" : "sxp-fill sxp-lit"}`} style={fill(tone)} aria-hidden="true">
          <Icon size={18} strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-[620]">{t.who}</span>
          <span className={`${meta} block truncate`}>
            {t.label} · {showDay ? dayLabel(t.date, today) : t.time}
          </span>
        </span>
        <span className={`sxp-figure text-[0.9375rem] ${t.amount > 0 ? "sxp-text-in" : ""}`}>{signed(t.amount)}</span>
        <ChevronDown size={16} className={`shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div className="grid transition-[grid-template-rows] duration-200 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="overflow-hidden" inert={!open}>
          <dl className="grid grid-cols-2 gap-3 pt-1 pb-4 pl-[52px] text-[0.8125rem] @max-[420px]:pl-0">
            <div>
              <dt className="text-muted-foreground">{t.amount > 0 ? "Paid into" : "Paid with"}</dt>
              <dd className="mt-0.5 font-[560]">{paidWith}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Time</dt>
              <dd className="mt-0.5 font-[560]">{t.time}</dd>
            </div>
          </dl>
        </div>
      </div>
    </li>
  )
}

function Upcoming({ bills, today, onAll }: { bills: SixpenceBill[]; today: string; onAll: () => void }) {
  const week = Array.from({ length: 7 }, (_, k) => plusDays(today, k))
  const due = bills.filter((b) => !b.paid && week.includes(b.date))
  return (
    <section className="sxp-panel p-5 pb-3" aria-label="Due this week">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={title}>Due this week</h2>
        <p className="sxp-figure text-[0.9375rem]">{money(sum(due.map((b) => b.amount)))}</p>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="The next seven days">
        {week.map((iso, k) => {
          const has = due.some((b) => b.date === iso)
          return (
            <li key={iso} className={`flex flex-col items-center rounded-xl py-2 ${k === 0 ? "sxp-metal" : "bg-muted"}`}>
              <span className={`text-xs font-[560] ${k === 0 ? "sxp-on-metal-2" : "text-muted-foreground"}`}>{at(iso).toLocaleDateString("en-US", { weekday: "short" })}</span>
              <span className="sxp-figure mt-0.5 text-[0.9375rem]">{at(iso).getDate()}</span>
              <span className={`mt-1.5 size-1.5 rounded-full ${has ? "sxp-fill" : ""}`} style={has ? fill("out") : undefined} aria-hidden="true" />
              {has && <span className="sr-only">bill due</span>}
            </li>
          )
        })}
      </ol>
      {due.length === 0 ? (
        <p className="mt-3 pb-2 text-foreground/80">Nothing is due in the next seven days.</p>
      ) : (
        <ul className="mt-2">
          {due.map((b) => (
            <li key={b.id} className="flex h-10 items-center gap-3 border-t border-border first:border-t-0">
              <span className="flex-1 font-[560]">{b.name}</span>
              <span className={meta}>{at(b.date).toLocaleDateString("en-US", { weekday: "long" })}</span>
              <span className="sxp-figure w-[4.5rem] text-right text-[0.9375rem]">{money(b.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className={`${more} mt-1 mb-2`} onClick={onAll}>
        All bills
      </button>
    </section>
  )
}

function GoalCard({ goal, today }: { goal: SixpenceGoal; today: string }) {
  const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100))
  const left = goal.target - goal.saved
  let by: string | null = null
  if (left > 0 && goal.monthly > 0) {
    const d = at(today)
    d.setMonth(d.getMonth() + Math.ceil(left / goal.monthly))
    by = d.toLocaleDateString("en-US", d.getFullYear() === at(today).getFullYear() ? { month: "long", day: "numeric" } : { month: "long", year: "numeric" })
  }
  return (
    <section className="sxp-panel p-5" aria-label={goal.name}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={`${title} min-w-0 truncate`}>{goal.name}</h2>
        <p className={meta}>{pct}% saved</p>
      </div>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="sxp-figure text-[1.5rem] leading-none">{money(goal.saved)}</span>
        <span className={meta}>of {money(goal.target)}</span>
      </p>
      <div className="mt-4 h-3.5 overflow-hidden rounded-[5px] bg-border" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${goal.name}: ${pct}% saved`}>
        <div className="sxp-grow sxp-fill h-full rounded-[5px]" style={css({ ...fill("saved"), width: `${pct}%`, "--b": 3 })} />
      </div>
      <p className="mt-3 text-[0.8125rem] text-foreground/80">{left <= 0 ? "Goal reached." : by ? `${money(goal.monthly)} a month gets you there by ${by}.` : "Set a monthly amount to see when you get there."}</p>
    </section>
  )
}

/* ------------------------------------------------- pages of the full app */

const box = "rounded-[14px] bg-card p-3.5 ring-1 ring-border ring-inset"

/** A gray line or block in a sketch. */
function Sk({ c = "", strong }: { c?: string; strong?: boolean }) {
  return <span className={`sxp-sk ${strong ? "sxp-sk-2" : ""} ${c}`} />
}
function SkSwitch({ on }: { on?: boolean }) {
  return (
    <span className={`relative h-5 w-9 shrink-0 rounded-full ${on ? "sxp-metal" : "sxp-sk"}`}>
      <span className={`absolute top-1 size-3 rounded-full ${on ? "sxp-knob right-1" : "sxp-sk-2 left-1"}`} />
    </span>
  )
}
function SkRow({ right, w = "w-24" }: { right?: React.ReactNode; w?: string }) {
  return (
    <div className="flex items-center gap-3 border-t border-border py-3 first:border-t-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Sk strong c={`h-2 ${w}`} />
        <Sk c="h-1.5 w-32 max-w-full" />
      </div>
      {right}
    </div>
  )
}
const SkBar = ({ tone, pct, c = "h-2" }: { tone: SixpenceTone; pct: number; c?: string }) => (
  <div className={`sxp-sk overflow-hidden rounded-[4px] ${c}`}>
    <span className="sxp-fill block h-full" style={{ ...fill(tone), width: `${pct}%` }} />
  </div>
)

/** The layout of each page of the full app, drawn as blocks. Only shapes: no words, no numbers. */
function Sketch({ page }: { page: SixpenceLockedPage }) {
  if (page === "budgets")
    return (
      <>
        <div className={`${box} @min-[640px]:col-span-7`}>
          <div className="flex justify-between">
            <Sk strong c="h-2 w-28" />
            <Sk c="h-1.5 w-16" />
          </div>
          <Sk strong c="mt-4 h-7 w-36 rounded-lg" />
          {(["out", "extra", "saved", "in"] as const).map((tone, k) => (
            <div key={tone} className="mt-4 border-t border-border pt-3.5">
              <div className="flex items-center gap-2.5">
                <span className="sxp-dot size-2.5 rounded-[3px]" style={fill(tone)} />
                <Sk strong c="h-2 w-16" />
                <span className="ml-auto flex items-center gap-1.5">
                  <Sk c="size-6" />
                  <Sk strong c="h-2 w-10" />
                  <Sk c="size-6" />
                </span>
              </div>
              <SkBar tone={tone} pct={[100, 69, 89, 72][k]} c="mt-3 h-2" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 @min-[640px]:col-span-5">
          {[59, 70].map((pct) => (
            <div key={pct} className={box}>
              <div className="flex justify-between">
                <Sk strong c="h-2 w-24" />
                <Sk c="h-1.5 w-12" />
              </div>
              <Sk strong c="mt-3 h-5 w-24 rounded-md" />
              <SkBar tone="saved" pct={pct} c="mt-3 h-2.5" />
              <div className="mt-3 flex gap-1.5">
                <Sk c="h-6 w-16" />
                <Sk c="h-6 w-16" />
              </div>
            </div>
          ))}
          <div className="grid h-12 place-items-center rounded-[14px] border-[1.5px] border-dashed border-input">
            <Sk strong c="h-2 w-16" />
          </div>
        </div>
      </>
    )
  if (page === "bills") {
    // a month that starts on a Tuesday, with "today" on the 12th: green dots are paid, the others are due
    const dots: Record<number, SixpenceTone> = { 1: "in", 2: "in", 8: "in", 13: "out", 15: "out", 17: "out", 22: "out", 28: "out" }
    return (
      <>
        <div className={`${box} @min-[640px]:col-span-7`}>
          <div className="flex items-center justify-between">
            <Sk strong c="h-2 w-20" />
            <Sk c="h-7 w-20" />
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }, (_, k) => {
              const day = k - 1
              const kind = day < 1 || day > 31 ? "" : day === 12 ? "sxp-metal" : day < 12 ? "ring-1 ring-border ring-inset" : "sxp-sk"
              return (
                <span key={k} className={`flex h-9 items-end rounded-lg p-1.5 @min-[1100px]:h-11 ${kind}`}>
                  {dots[day] && <span className="sxp-fill size-1.5 rounded-full" style={fill(dots[day])} />}
                </span>
              )
            })}
          </div>
          <div className="mt-3 flex gap-4">
            {(["out", "in"] as const).map((tone) => (
              <span key={tone} className="flex items-center gap-1.5">
                <span className="sxp-fill size-2 rounded-full" style={fill(tone)} />
                <Sk c="h-1.5 w-7" />
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 @min-[640px]:col-span-5">
          <div className={box}>
            <Sk strong c="mb-1 h-2 w-20" />
            {[true, false, true].map((auto, k) => (
              <div key={k} className="mt-3 border-t border-border pt-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Sk strong c="h-2 w-20" />
                    <Sk c="h-1.5 w-14" />
                  </div>
                  <Sk strong c="h-2 w-10" />
                  <span className="sxp-metal h-6 w-14 rounded-full" />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <Sk c="h-1.5 w-24" />
                  <SkSwitch on={auto} />
                </div>
              </div>
            ))}
          </div>
          <div className={box}>
            <Sk strong c="mb-2 h-2 w-24" />
            {[0, 1, 2].map((k) => (
              <div key={k} className="flex items-center gap-2.5 border-t border-border py-2.5">
                <span className="sxp-fill size-4 rounded-full" style={fill("in")} />
                <Sk c="h-2 w-20" />
                <Sk strong c="ml-auto h-2 w-10" />
              </div>
            ))}
          </div>
        </div>
      </>
    )
  }
  return (
    <>
      <div className={`${box} @min-[640px]:col-span-7`}>
        <Sk strong c="h-2 w-16" />
        <div className="mt-4 grid gap-3 @min-[900px]:grid-cols-2">
          {["w-24", "w-32"].map((w) => (
            <div key={w}>
              <Sk c="h-1.5 w-10" />
              <div className="mt-2 flex h-9 items-center rounded-xl bg-muted px-3 ring-1 ring-input ring-inset">
                <Sk strong c={`h-2 max-w-full ${w}`} />
              </div>
            </div>
          ))}
        </div>
        <span className="sxp-metal mt-4 block h-8 w-28 rounded-full" />
      </div>
      <div className={`${box} @min-[640px]:col-span-5`}>
        <SkRow
          w="w-12"
          right={
            <span className="flex h-8 items-center rounded-full bg-muted p-1 ring-1 ring-border ring-inset">
              <span className="sxp-metal h-6 w-9 rounded-full" />
              <Sk c="mx-2.5 h-1.5 w-5" />
            </span>
          }
        />
        <SkRow w="w-20" right={<Sk c="h-7 w-20" />} />
      </div>
      <div className={`${box} @min-[640px]:col-span-12`}>
        <Sk strong c="mb-1 h-2 w-24" />
        <div>
          <SkRow right={<SkSwitch on />} />
          <SkRow w="w-28" right={<SkSwitch on />} />
          <SkRow w="w-28" right={<SkSwitch />} />
        </div>
      </div>
    </>
  )
}

type LockedProps = { page: SixpenceLockedPage; label: string; icon: LucideIcon; brand: string; notes: string[]; words: typeof defaultCopy; fullAppUrl?: string }

/** A page that belongs to the full app: what it does, in words, beside a sketch of its layout. */
function LockedPage({ page, label, icon: Icon, brand, notes, words, fullAppUrl }: LockedProps) {
  const fit = (text: string) => text.replace("{brand}", brand).replace("{page}", label)
  return (
    <>
      <section className="sxp-rise sxp-panel flex flex-col overflow-hidden @min-[900px]:col-span-5" style={css({ "--i": 0 })} aria-label={fit(words.lockedTitle)}>
        <div className="sxp-metal sxp-brushed relative p-5 @min-[640px]:p-6">
          <div className="relative flex flex-wrap items-center gap-2.5">
            <span className="sxp-btn-ink grid size-10 place-items-center rounded-xl">
              <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="sxp-etched inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-[620]">
              <Lock size={12} strokeWidth={2.4} aria-hidden="true" />
              {fit(words.included)}
            </span>
          </div>
          <h2 className="relative mt-6 text-[1.625rem] leading-[1.12] font-[700] tracking-[-0.02em] text-balance">{fit(words.lockedTitle)}</h2>
          <p className="sxp-on-metal-2 relative mt-2 text-[0.9375rem]">{fit(words.lockedIntro)}</p>
        </div>
        <ul className="flex flex-1 flex-col gap-3.5 p-5 @min-[640px]:p-6">
          {notes.map((note) => (
            <li key={note} className="flex gap-3 text-[0.9375rem] leading-snug">
              <span className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-foreground" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
        {fullAppUrl && (
          <div className="px-5 pb-5 @min-[640px]:px-6 @min-[640px]:pb-6">
            <a className="sxp-btn sxp-btn-metal h-10! px-5!" href={fullAppUrl} target="_blank" rel="noreferrer">
              {words.fullApp}
              <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
            </a>
          </div>
        )}
      </section>
      <section className="sxp-rise sxp-panel p-3 @min-[900px]:col-span-7" style={css({ "--i": 1 })} aria-label={fit(words.sketch)}>
        <div className="sxp-canvas grid h-full content-start gap-3 rounded-[14px] p-3 @min-[640px]:grid-cols-12" aria-hidden="true">
          <Sketch page={page} />
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------- Cards and Transactions */

type CardOptions = { online: boolean; contactless: boolean; limit: number }

function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="sxp-switch" onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

/** A setting: words on the left, a control on the right. */
function Setting({ name, hint, children }: { name: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 border-t border-border py-3 first:border-t-0">
      <div className="min-w-0">
        <p className="font-[580]">{name}</p>
        {hint && <p className={`${meta} mt-0.5`}>{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Empty({ heading, children, action }: { heading: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      <div className="max-w-xs">
        <p className="text-[1.0625rem] font-[650] tracking-[-0.01em]">{heading}</p>
        <p className="mt-1.5 text-foreground/80">{children}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  )
}

/** One quiet line that says what the full app adds to this page. */
function More({ text, link, url }: { text: string; link: string; url?: string }) {
  if (!url) return null
  return (
    <p className={`${meta} mt-4 border-t border-border pt-4`}>
      {text}{" "}
      <a className={more} href={url} target="_blank" rel="noreferrer">
        {link}
      </a>
    </p>
  )
}

type CardsProps = {
  cards: SixpenceCard[]
  cardId: string
  onPick: (cardId: string) => void
  frozen: Frozen
  onFreeze: (cardId: string) => void
  options: (card: SixpenceCard) => CardOptions
  onOption: (card: SixpenceCard, change: Partial<CardOptions>) => void
  spentOn: (cardId: string) => number
  month: string
  txns: SixpenceTransaction[]
  row: (t: SixpenceTransaction) => React.ReactNode
  words: typeof defaultCopy
  fullAppUrl?: string
}

/** One card, large, with its switches, its monthly limit and what was paid with it. */
function CardsPage({ cards, cardId, onPick, frozen, onFreeze, options, onOption, spentOn, month, txns, row, words, fullAppUrl }: CardsProps) {
  const ids = React.useId()
  const card = cards.find((c) => c.id === cardId) ?? cards[0]
  if (!card)
    return (
      <section className="sxp-rise sxp-panel @min-[900px]:col-span-12" style={css({ "--i": 0 })}>
        <Empty heading="No cards yet">Cards you add show up here.</Empty>
      </section>
    )
  const id = card.id
  const isFrozen = !!frozen[id]
  const opt = options(card)
  const spent = spentOn(id)
  const floor = Math.ceil(spent / 100) * 100
  const used = Math.min(100, (spent / Math.max(1, opt.limit)) * 100)
  const onCard = txns.filter((t) => t.card === id).slice(0, 5)

  return (
    <>
      <section className="sxp-rise sxp-panel p-5 @min-[900px]:col-span-7" style={css({ "--i": 0 })} aria-labelledby={`${ids}card`}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick a card">
          {cards.map((c) => (
            <button key={c.id} type="button" className="sxp-pick flex items-center gap-2" aria-pressed={c.id === id} onClick={() => onPick(c.id)}>
              <span className="sxp-dot size-2.5 rounded-[3px]" style={fill(c.tone)} aria-hidden="true" />
              {c.name}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-6 w-full max-w-[420px]">
          <div key={id} className="sxp-bigcard relative aspect-[1.586] w-full" data-frozen={isFrozen || undefined}>
            <span className="sxp-face sxp-fill" style={fill(card.tone)}>
              <Rosette className="absolute -right-[18%] -bottom-[58%] w-[78%] opacity-35" />
              <span className="absolute top-4 left-5 text-[1.0625rem] font-[680]">{card.name}</span>
              <span className="sxp-figure absolute top-4 right-5 text-[1.0625rem]">
                <span aria-hidden="true">{"•• "}</span>
                {card.last4}
              </span>
              <span className="sxp-chip absolute top-[36%] left-5 h-[34px] w-[44px] rounded-md" aria-hidden="true" />
              <span className="sxp-figure absolute bottom-[26%] left-5 text-[1.125rem] tracking-[0.04em]" role="img" aria-label={`Card number ending in ${card.last4}`}>
                •••• •••• •••• {card.last4}
              </span>
              <span className="absolute bottom-5 left-5 text-[0.8125rem] font-[600]">
                {card.kind} · Expires {card.expires}
              </span>
              <span className="absolute right-4 bottom-4">
                <Coin size={34} />
              </span>
            </span>
          </div>
        </div>

        <div className="mt-6">
          <h2 id={`${ids}card`} className={title} role="status">
            {card.name}
            {isFrozen ? ", frozen" : ""}
          </h2>
          <p className={`${meta} mt-1`}>{card.note ?? `${card.kind} card`}</p>
        </div>
      </section>

      <section className="sxp-rise sxp-panel p-5 @min-[900px]:col-span-5" style={css({ "--i": 1 })} aria-labelledby={`${ids}controls`}>
        <h2 id={`${ids}controls`} className={title}>
          Controls
        </h2>
        <div className="mt-2">
          <Setting name="Freeze this card" hint="Payments are declined until you unfreeze it.">
            <Toggle on={isFrozen} onChange={() => onFreeze(id)} label="Freeze this card" />
          </Setting>
          <Setting name="Online payments" hint="Shops and apps on the internet.">
            <Toggle on={opt.online} onChange={(online) => onOption(card, { online })} label="Online payments" />
          </Setting>
          <Setting name="Contactless" hint="Tap to pay in shops.">
            <Toggle on={opt.contactless} onChange={(contactless) => onOption(card, { contactless })} label="Contactless" />
          </Setting>
        </div>

        <div className="mt-2 border-t border-border pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={`${ids}limit`} className="font-[580]">
              Monthly limit
            </label>
            <span className="sxp-figure text-[0.9375rem]">{money(opt.limit)}</span>
          </div>
          <input
            id={`${ids}limit`}
            type="range"
            className="sxp-range mt-3 w-full"
            min={floor}
            max={Math.max(5000, floor + 500)}
            step={100}
            value={opt.limit}
            onChange={(e) => onOption(card, { limit: Number(e.target.value) })}
          />
          <div className="mt-3 h-2.5 overflow-hidden rounded-[4px] bg-border" aria-hidden="true">
            <div className="sxp-dot h-full rounded-[4px] transition-[width] duration-200 ease-out" style={{ ...fill(card.tone), width: `${used}%` }} />
          </div>
          <p className={`${meta} mt-2`}>
            {money(spent)} spent in {month}, {money(Math.max(0, opt.limit - spent))} left
          </p>
        </div>
        <More text={words.cardsMore} link={words.fullApp} url={fullAppUrl} />
      </section>

      <section className="sxp-rise sxp-panel p-5 pb-2 @min-[900px]:col-span-12" style={css({ "--i": 2 })} aria-labelledby={`${ids}paid`}>
        <h2 id={`${ids}paid`} className={title}>
          Paid with {card.name}
        </h2>
        {onCard.length === 0 ? <Empty heading="No payments yet">Nothing has been paid with {card.name} this month. Payments show up here as soon as they go through.</Empty> : <ul className="mt-2">{onCard.map(row)}</ul>}
      </section>
    </>
  )
}

const FLOWS = [
  ["all", "All"],
  ["in", "In"],
  ["out", "Out"],
] as const

type TransactionsProps = {
  txns: SixpenceTransaction[]
  categories: SixpenceCategory[]
  today: string
  month: string
  row: (t: SixpenceTransaction) => React.ReactNode
  words: typeof defaultCopy
  fullAppUrl?: string
}

/** Every payment, grouped by day, with a search box and filters. */
function TransactionsPage({ txns, categories, today, month, row, words, fullAppUrl }: TransactionsProps) {
  const [query, setQuery] = React.useState("")
  const [flow, setFlow] = React.useState<(typeof FLOWS)[number][0]>("all")
  const [cat, setCat] = React.useState<string | null>(null)
  const q = query.trim().toLowerCase()
  const found = txns.filter((t) => (flow === "all" || (flow === "in" ? t.amount > 0 : t.amount < 0)) && (!cat || t.category === cat) && (!q || `${t.who} ${t.label}`.toLowerCase().includes(q)))
  // group by day, keeping the newest-first order
  const days: { date: string; items: SixpenceTransaction[] }[] = []
  for (const t of found) {
    const last = days[days.length - 1]
    if (last?.date === t.date) last.items.push(t)
    else days.push({ date: t.date, items: [t] })
  }
  const filtered = query !== "" || flow !== "all" || cat !== null
  const clear = () => {
    setQuery("")
    setFlow("all")
    setCat(null)
  }
  const flowIndex = FLOWS.findIndex(([id]) => id === flow)

  return (
    <>
      <div className="sxp-rise flex flex-col gap-3 @min-[900px]:col-span-12" style={css({ "--i": 0 })}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input className="sxp-input" type="search" placeholder="Search a name" aria-label="Search transactions" value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button type="button" className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-foreground/80 hover:text-foreground" aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
          <div role="group" aria-label="Money in or out" className="relative inline-grid auto-cols-fr grid-flow-col rounded-full bg-muted p-1 ring-1 ring-border ring-inset">
            <span className="sxp-seg-thumb sxp-metal" style={{ width: `calc((100% - 0.5rem) / ${FLOWS.length})`, transform: `translateX(${flowIndex * 100}%)` }} aria-hidden="true" />
            {FLOWS.map(([id, text]) => (
              <button key={id} type="button" aria-pressed={flow === id} onClick={() => setFlow(id)} className={`relative h-8 rounded-full px-3.5 text-[0.8125rem] font-[620] transition-colors duration-200 ${flow === id ? "sxp-on-metal" : "text-foreground/80 hover:text-foreground"}`}>
                {text}
              </button>
            ))}
          </div>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 @min-[640px]:mx-0 @min-[640px]:flex-wrap @min-[640px]:px-0" role="group" aria-label="Category">
          <button type="button" className="sxp-pick" aria-pressed={cat === null} onClick={() => setCat(null)}>
            Every category
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" className="sxp-pick" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <section className="sxp-rise sxp-panel p-5 pb-2 @min-[900px]:col-span-12" style={css({ "--i": 1 })} aria-label="Transactions">
        <p className={meta} role="status">
          {found.length} {found.length === 1 ? "transaction" : "transactions"} in {month} · in {money(sum(found.filter((t) => t.amount > 0).map((t) => t.amount)))} · out{" "}
          {money(0 - sum(found.filter((t) => t.amount < 0).map((t) => t.amount)))}
        </p>
        {found.length === 0 ? (
          <Empty
            heading="Nothing matches"
            action={
              <button type="button" className="sxp-btn sxp-btn-metal" onClick={clear}>
                Clear search and filters
              </button>
            }
          >
            {query ? `No transaction has “${query}” in its name.` : "No transaction fits these filters."}
          </Empty>
        ) : (
          days.map((d) => (
            <div key={d.date} className="mt-4">
              <h2 className="sticky top-0 z-10 -mx-5 bg-card px-5 py-1.5 text-xs font-[650] text-muted-foreground">{longDay(d.date, today)}</h2>
              <ul>{d.items.map(row)}</ul>
            </div>
          ))
        )}
        {filtered && found.length > 0 && (
          <button type="button" className="sxp-btn sxp-btn-quiet my-3" onClick={clear}>
            Clear search and filters
          </button>
        )}
        <div className="pb-3">
          <More text={words.transactionsMore} link={words.fullApp} url={fullAppUrl} />
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------- the plate */

type PlateProps = {
  stage: Stage
  rect: Rect | null
  snap: boolean
  typed: string
  rolled: boolean
  wrong: boolean
  focused: boolean
  geo: Geo
  balance: number
  points: number[]
  today: string
  onAction: (action: SixpenceAction) => void
}

/**
 * One element plays three parts: the six code boxes, the joined bar, and the balance card.
 * Its box is set from outside while it travels (rect), and it fills its slot once open.
 */
function Plate({ stage, rect, snap, typed, rolled, wrong, focused, geo, balance, points, today, onAction }: PlateProps) {
  const bg = React.useRef<HTMLDivElement>(null)
  const open = stage === "open"
  const { extras, boxes } = layout(balance)
  const w = (px: number) => css({ "--w": `${px}px` })
  const vars = css({
    "--cw-l": `${geo.cw}px`,
    "--ch-l": `${geo.ch}px`,
    "--fs-l": `${geo.fsL}px`,
    "--g": `${geo.g}px`,
    "--r-l": `${geo.rL}px`,
    "--ch-o": `${geo.chO}px`,
    "--fs-o": `${geo.fsO}px`,
    "--pad": `${geo.pad}px`,
    "--fy-o": `${geo.fy}px`,
    "--r-o": `${geo.rO}px`,
  })
  const box: React.CSSProperties = open || !rect ? {} : { left: rect.left, top: rect.top, width: rect.width, height: rect.height }

  const cell = (i: number) => {
    const target = boxes[i]
    const typedDigit = typed[i]
    const filled = rolled || typedDigit !== undefined
    const index = rolled ? 10 + (target?.digit ?? 0) : Number(typedDigit ?? 0)
    const active = stage === "locked" && focused && i === Math.min(typed.length, 5) && typed.length < 6
    return (
      <React.Fragment key={i}>
        {target?.dot && (
          <span className="sxp-sep" style={w(geo.wDot)}>
            .
          </span>
        )}
        <span
          className="sxp-cell"
          data-pos={i === 0 ? "first" : i === 5 ? "last" : "mid"}
          data-filled={filled || undefined}
          data-empty={!target || undefined}
          data-fresh={(!rolled && typedDigit !== undefined) || undefined}
          data-active={active || undefined}
          style={css({ "--i": i, "--cw-digit": `${geo.dw[target?.digit ?? 0]}px` })}
        >
          <span className="sxp-reel" style={{ transform: `translateY(${-index * 5}%)` }}>
            {REEL.map((d, k) => (
              <span key={k}>{d}</span>
            ))}
          </span>
          {active && <span className="sxp-caret" />}
        </span>
        {target?.comma && (
          <span className="sxp-sep" style={w(geo.wComma)}>
            ,
          </span>
        )}
      </React.Fragment>
    )
  }

  const delta = balance - points[0]
  const Arrow = delta >= 0 ? ArrowUpRight : ArrowDownRight

  // the engraved line: a balance holds its value until the next movement
  const W = 600
  const H = 100
  const min = Math.min(...points)
  const max = Math.max(...points)
  const x = (i: number) => (i / Math.max(1, points.length - 1)) * W
  const y = (v: number) => H - 10 - ((v - min) / (max - min || 1)) * (H - 26)
  let d = `M0 ${y(points[0]).toFixed(1)}`
  points.forEach((v, i) => {
    if (i > 0) d += ` H${x(i).toFixed(1)} V${y(v).toFixed(1)}`
  })
  const lowAt = points.indexOf(min)
  const lowDay = lowAt === points.length - 1 ? "today" : `on ${shortDate(plusDays(today, lowAt - (points.length - 1)))}`

  return (
    <div
      className="sxp-plate"
      data-pending={(!open && !rect) || undefined}
      data-snap={snap || undefined}
      style={{ ...vars, ...box }}
      onPointerMove={(e) => {
        if (!open || e.pointerType !== "mouse" || !bg.current) return
        const r = e.currentTarget.getBoundingClientRect()
        bg.current.style.setProperty("--mx", `${e.clientX - r.left}px`)
        bg.current.style.setProperty("--my", `${e.clientY - r.top}px`)
      }}
    >
      <div ref={bg} className="sxp-plate-bg" />

      <div className="sxp-figure sxp-digits" aria-hidden="true" data-rolling={rolled || undefined} data-wrong={wrong || undefined}>
        <span className="sxp-sep sxp-dollar" style={w(geo.wDollar)}>
          $
        </span>
        {extras.map((e, j) => (
          <React.Fragment key={`x${extras.length - j}`}>
            <span className="sxp-sep" style={w(geo.dw[e.digit])}>
              {e.digit}
            </span>
            {e.comma && (
              <span className="sxp-sep" style={w(geo.wComma)}>
                ,
              </span>
            )}
          </React.Fragment>
        ))}
        {boxes.map((_, i) => cell(i))}
      </div>

      <div className="sxp-plate-body">
        <p className="sxp-on-metal-2 absolute text-[0.8125rem] font-[560]" style={{ left: geo.pad, top: geo.phone ? 20 : 26 }}>
          Available to spend
          <span className="sr-only" aria-live="polite">
            : {money(balance)}
          </span>
        </p>

        <p className="sxp-on-metal-2 absolute flex items-center gap-1.5 text-[0.8125rem] font-[560]" style={{ left: geo.pad, top: geo.fy + geo.chO + (geo.phone ? 4 : 8) }}>
          <Arrow size={15} strokeWidth={2.4} aria-hidden="true" />
          <span>
            <span className="sxp-on-metal">{money(Math.abs(delta))}</span> {delta >= 0 ? "more" : "less"} than a month ago
          </span>
        </p>

        <div className="absolute flex gap-2 @max-[639px]:gap-1.5 @max-[639px]:*:flex-auto @max-[639px]:*:px-2.5 @max-[359px]:[&_svg]:hidden" style={geo.phone ? { left: geo.pad, right: geo.pad, top: geo.fy + geo.chO + 40 } : { right: 22, top: 20 }}>
          <button type="button" className="sxp-btn sxp-btn-ink" onClick={() => onAction("send")}>
            <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
            Send
          </button>
          <button type="button" className="sxp-btn sxp-btn-etched" onClick={() => onAction("request")}>
            <ArrowDownLeft size={15} strokeWidth={2.4} aria-hidden="true" />
            Request
          </button>
          <button type="button" className="sxp-btn sxp-btn-etched" onClick={() => onAction("add")}>
            <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
            Add money
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0" style={{ height: geo.phone ? 62 : 96 }}>
          <p className="sxp-on-metal-2 absolute text-xs font-[560]" style={{ left: geo.pad, top: geo.phone ? -4 : 6 }}>
            {geo.phone ? `Last ${points.length} days` : `Last ${points.length} days, low of ${money(min)} ${lowDay}`}
          </p>
          <div className="absolute top-0 bottom-0" style={{ left: geo.pad, right: geo.pad + 8 }}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="sxp-engraved h-full w-full overflow-visible" aria-hidden="true">
              <path d={d} fill="none" className="sxp-engrave-hi" strokeWidth="1.5" vectorEffect="non-scaling-stroke" transform="translate(0 1.6)" />
              <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </svg>
            <span className="sxp-engraved-dot absolute -right-1.5 size-3 -translate-y-1/2 rounded-full bg-current" style={{ top: `${(y(balance) / H) * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- the component */

/**
 * A personal money dashboard that opens from its own sign-in screen. Type six digits:
 * the six code boxes join into one bar, the digits roll into the balance, and the bar grows into the balance card.
 * Overview is a full, working page. The other pages open a card that says what they do in the full app, beside a sketch.
 * It fills its parent, so give the parent a height.
 */
export function SixpenceDashboard({
  brand = "Sixpence",
  userName = "Maya Rahman",
  balance: startBalance = sample.balance,
  history = sample.history,
  today = sample.today,
  cards = sample.cards,
  months = sample.months,
  categories = sample.categories,
  transactions = sample.transactions,
  bills = sample.bills,
  goal = sample.goal,
  onVerify,
  onUnlock,
  onLock,
  onAction,
  onNavigate,
  fullAppUrl,
  pageNotes,
  demoCode,
  resendAfter = 30,
  onResend,
  autoFocus = false,
  defaultUnlocked = false,
  metal,
  colorIn,
  colorOut,
  colorSaved,
  colorExtra,
  copy,
  className,
}: SixpenceDashboardProps) {
  const words = { ...defaultCopy, ...copy }
  const ids = React.useId()

  /* ---- money: sample payments are kept on top of the transactions that came in ---- */
  const [moves, setMoves] = React.useState<SixpenceTransaction[]>([])
  const [fresh, setFresh] = React.useState<string | null>(null)
  const [openRow, setOpenRow] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ id: number; text: string } | null>(null)
  const [page, setPage] = React.useState<PageId>("overview")
  // true once a page was picked by hand, so the new page's panels rise in
  const [navigated, setNavigated] = React.useState(false)
  // cards: what is frozen, which one the Cards page shows, and each card's switches and limit
  const [frozen, setFrozen] = React.useState<Frozen>({})
  const [cardId, setCardId] = React.useState(cards[0]?.id ?? "")
  const [cardOptions, setCardOptions] = React.useState<Record<string, Partial<CardOptions>>>({})
  const freeze = (id: string) => setFrozen((f) => ({ ...f, [id]: !f[id] }))
  const txns = [...moves, ...transactions]
  const balance = startBalance + sum(moves.map((t) => t.amount))
  const thisMonth = txns.filter((t) => t.date.slice(0, 7) === today.slice(0, 7))
  const monthName = at(today).toLocaleDateString("en-US", { month: "long" })
  const flow = [
    ...months,
    {
      key: at(today).toLocaleDateString("en-US", { month: "short" }),
      name: monthName,
      partial: true,
      in: sum(thisMonth.filter((t) => t.amount > 0).map((t) => t.amount)),
      out: 0 - sum(thisMonth.filter((t) => t.amount < 0).map((t) => t.amount)),
    },
  ]
  // "0 -" and not a leading minus, so an empty list gives 0 and never -0
  const spending = categories.map((c) => ({ ...c, spent: 0 - sum(thisMonth.filter((t) => t.category === c.id).map((t) => t.amount)) }))
  const spentOn = (cardId: string) => 0 - sum(thisMonth.filter((t) => t.card === cardId && t.amount < 0).map((t) => t.amount))
  const toneOf = (t: SixpenceTransaction): SixpenceTone => (t.category === "in" ? "in" : (categories.find((c) => c.id === t.category)?.tone ?? "plain"))
  const paidWith = (t: SixpenceTransaction) => {
    const card = cards.find((c) => c.id === t.card)
    return card ? `${card.name} •• ${card.last4}` : "Everyday account"
  }
  // a limit is never under what was already spent on the card
  const optionsOf = (card: SixpenceCard): CardOptions => {
    const set = cardOptions[card.id] ?? {}
    return { online: set.online ?? true, contactless: set.contactless ?? card.kind !== "Virtual", limit: Math.max(set.limit ?? card.limit ?? 1000, Math.ceil(spentOn(card.id) / 100) * 100) }
  }
  const setOption = (card: SixpenceCard, change: Partial<CardOptions>) => setCardOptions((o) => ({ ...o, [card.id]: { ...o[card.id], ...change } }))
  const row = (t: SixpenceTransaction, showDay = true) => (
    <Row key={t.id} t={t} tone={toneOf(t)} today={today} paidWith={paidWith(t)} open={openRow === t.id} fresh={fresh === t.id} onToggle={() => setOpenRow(openRow === t.id ? null : t.id)} showDay={showDay} />
  )
  const points = [...history.slice(0, -1), balance]
  const initials = userName
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const say = (text: string) => setNotice((n) => ({ id: (n?.id ?? 0) + 1, text }))
  React.useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(t)
  }, [notice])
  React.useEffect(() => {
    if (!fresh) return
    const t = window.setTimeout(() => setFresh(null), 2000)
    return () => window.clearTimeout(t)
  }, [fresh])

  const act = (action: SixpenceAction) => {
    if (onAction) return onAction(action)
    const move = (who: string, category: string, label: string, amount: number, icon: SixpenceIcon) => {
      const id = `m${moves.length + 1}`
      setMoves((m) => [{ id, who, category, label, date: today, time: "Just now", amount, icon, card: null }, ...m])
      setFresh(id)
    }
    if (action === "add") {
      move("From savings", "in", "Added", 250, "bank")
      say(`Added ${money(250)}`)
    } else if (action === "send") {
      if (balance < 120) return say(`You have ${money(balance)} to spend.`)
      move("Lina Ortega", "transfer", "Sent", -120, "person")
      say(`Sent ${money(120)} to Lina Ortega`)
    } else say(`Asked Lina Ortega for ${money(48)}`)
  }

  /* ---- the opening ---- */
  const digits = Math.max(3, Math.round(balance * 100).toString().length)
  const [stage, setStage] = React.useState<Stage>(defaultUnlocked ? "open" : "locked")
  const [snap, setSnap] = React.useState(false)
  const [typed, setTyped] = React.useState("")
  const [rolled, setRolled] = React.useState(defaultUnlocked)
  const [wrong, setWrong] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [settled, setSettled] = React.useState(false)
  const [rect, setRect] = React.useState<Rect | null>(null)
  const [geo, setGeo] = React.useState<Geo>(() => computeGeo(1024, 700, 6, null))
  const [tick, setTick] = React.useState(0)
  const [wait, setWait] = React.useState(resendAfter)
  const [resent, setResent] = React.useState(false)

  const root = React.useRef<HTMLDivElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const anchor = React.useRef<HTMLDivElement>(null)
  const slot = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const timers = React.useRef<number[]>([])
  const busy = React.useRef(false)
  const before = React.useRef<Stage>(defaultUnlocked ? "open" : "locked")
  const live = stage === "opening" || stage === "open"
  // The plate lives on Overview, so that page is always the one behind the sign-in.
  const shown: PageId = stage === "open" ? page : "overview"
  const go = (id: PageId) => {
    if (id === page || stage !== "open") return
    setNavigated(true)
    setPage(id)
    scroller.current?.scrollTo(0, 0)
    onNavigate?.(id)
  }

  // measure again when the component changes size or the font arrives
  React.useEffect(() => {
    const bump = () => setTick((t) => t + 1)
    const watch = new ResizeObserver(bump)
    if (root.current) watch.observe(root.current)
    document.fonts?.ready.then(bump)
    return () => watch.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    if (!root.current || !slot.current) return
    const next = computeGeo(root.current.clientWidth, slot.current.offsetWidth, digits, root.current)
    setGeo((g) => (JSON.stringify(g) === JSON.stringify(next) ? g : next))
  }, [tick, stage, digits, shown])

  // The plate is placed in its slot's own coordinates, so the page around the component can scroll or move freely.
  React.useLayoutEffect(() => {
    const a = anchor.current?.getBoundingClientRect()
    const s = slot.current?.getBoundingClientRect()
    let next: Rect | null = null
    if (a && s) {
      if (stage === "locked" || stage === "accepted") next = { left: a.left - s.left, top: a.top - s.top, width: a.width, height: a.height }
      else if (stage === "fused" || stage === "closing") {
        const w = geo.cw * 6
        next = { left: a.left - s.left + (a.width - w) / 2, top: a.top - s.top, width: w, height: a.height }
      } else if (stage === "opening") next = { left: 0, top: 0, width: s.width, height: s.height }
    }
    setRect((r) => (r && next && r.left === next.left && r.top === next.top && r.width === next.width && r.height === next.height ? r : next))
  }, [stage, geo, tick, shown])

  React.useEffect(() => {
    let t = 0
    if (stage === "accepted") t = window.setTimeout(() => setStage("fused"), 280)
    else if (stage === "fused") t = window.setTimeout(() => setStage("opening"), 520)
    else if (stage === "opening" && !snap) t = window.setTimeout(() => setStage("open"), 920)
    else if (stage === "closing") t = window.setTimeout(() => setStage("locked"), 560)
    return () => window.clearTimeout(t)
  }, [stage, snap])

  React.useEffect(() => {
    let t = 0
    if (stage === "fused") t = window.setTimeout(() => setRolled(true), 150)
    if (stage === "locked") {
      setRolled(false)
      setTyped("")
      // after Lock, the cursor goes back to the code field; on first load only if asked
      if (before.current !== "locked" || autoFocus) input.current?.focus({ preventScroll: true })
      if (before.current !== "locked") onLock?.()
    }
    before.current = stage
    if (stage === "open") {
      onUnlock?.()
      t = window.setTimeout(() => setSettled(true), 2400)
    } else {
      setSettled(false)
      setNavigated(false)
    }
    return () => window.clearTimeout(t)
    // the callbacks are read when the stage changes, not watched
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  React.useEffect(() => {
    if (stage !== "locked" || wait <= 0) return
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000)
    return () => window.clearTimeout(t)
  }, [stage, wait])

  React.useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const type = (code: string) => {
    if (stage !== "locked" || busy.current) return
    setWrong(false)
    setTyped(code)
    if (code.length < 6) return
    busy.current = true
    Promise.resolve(onVerify ? onVerify(code) : code !== "000000")
      .catch(() => false)
      .then((ok) => {
        busy.current = false
        if (!ok) {
          setWrong(true)
          timers.current.push(window.setTimeout(() => setTyped(""), 620))
        } else if (reducedMotion()) {
          setRolled(true)
          setStage("open")
        } else setStage("accepted")
      })
  }

  const fillDemo = () => {
    if (stage !== "locked" || !demoCode) return
    timers.current.forEach(window.clearTimeout)
    setTyped("")
    timers.current = demoCode
      .slice(0, 6)
      .split("")
      .map((_, k) => window.setTimeout(() => type(demoCode.slice(0, k + 1)), 140 + k * 105))
  }

  const lock = () => {
    if (stage !== "open") return
    scroller.current?.scrollTo(0, 0)
    setNotice(null)
    if (reducedMotion()) {
      setPage("overview")
      return setStage("locked")
    }
    // Pin the plate where it sits, then let it travel back.
    flushSync(() => {
      setPage("overview")
      setNavigated(false)
      setSnap(true)
      setStage("opening")
    })
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setSnap(false)
        setStage("closing")
      }),
    )
  }

  const navItem = ({ id, label, icon: Icon }: (typeof NAV)[number]) => {
    const current = id === shown
    return (
      <button
        key={id}
        type="button"
        aria-current={current ? "page" : undefined}
        aria-label={FULL.includes(id) ? label : `${label}, a page of the full app`}
        onClick={() => go(id)}
        className={`relative flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[0.875rem] font-[560] transition-colors duration-200 @max-[1099px]:justify-center @max-[1099px]:px-0 ${current ? "text-foreground" : "text-foreground/80 hover:text-foreground"}`}
      >
        <Icon size={18} strokeWidth={current ? 2.3 : 2} aria-hidden="true" />
        <span className="@max-[1099px]:hidden">{label}</span>
        {!FULL.includes(id) && <Lock size={12} strokeWidth={2.4} className="ml-auto text-muted-foreground @max-[1099px]:hidden" aria-hidden="true" />}
      </button>
    )
  }

  const navIndex = NAV.findIndex((p) => p.id === shown)

  return (
    <div
      ref={root}
      className={[
        "sxp @container relative isolate h-full min-h-[600px] w-full overflow-hidden bg-background text-foreground",
        "[--sx-ground:var(--color-background)] [--sx-ink:var(--color-foreground)] [--sx-panel:var(--color-card)] [--sx-raised:var(--color-muted)]",
        "[--sx-line:var(--color-border)] [--sx-line-2:var(--color-input)] [--sx-ink-3:var(--color-muted-foreground)] [--sx-ring:var(--color-ring)] [--sx-bad:var(--color-destructive)]",
        "[--sx-metal:var(--color-primary)] [--sx-in:var(--color-chart-2,var(--color-primary))] [--sx-out:var(--color-chart-1,var(--color-primary))]",
        "[--sx-saved:var(--color-chart-3,var(--color-primary))] [--sx-extra:var(--color-chart-4,var(--color-primary))]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={css({ "--sx-metal": metal, "--sx-in": colorIn, "--sx-out": colorOut, "--sx-saved": colorSaved, "--sx-extra": colorExtra })}
      data-stage={stage}
      data-live={live || undefined}
      data-settled={settled || undefined}
    >
      <style>{STYLES}</style>

      {/* the words around the six boxes, and the one real input that sits on top of them */}
      <div className="sxp-signin" inert={stage !== "locked"}>
        <div className="flex w-full max-w-md flex-col items-center text-center">
          <Coin size={44} />
          <h1 className="mt-6 text-[1.75rem] leading-tight font-[640] tracking-[-0.02em] text-balance">{words.title}</h1>
          <p id={`${ids}help`} className="mt-2 text-[0.9375rem] text-foreground/80">
            {words.description}
          </p>

          <div ref={anchor} className="relative mt-9" style={{ width: geo.cw * 6 + geo.g * 5, height: geo.ch }}>
            <input
              ref={input}
              className="sxp-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              aria-label="Six-digit code"
              aria-describedby={`${ids}help ${ids}status`}
              aria-invalid={wrong || undefined}
              value={typed}
              onChange={(e) => type(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
          </div>

          <p id={`${ids}status`} role="status" className={`mt-6 min-h-5 text-[0.8125rem] font-[560] ${wrong ? "text-destructive" : "text-muted-foreground"}`}>
            {wrong ? words.wrong : resent ? words.resent : words.hint}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {demoCode && (
              <button type="button" className="sxp-btn sxp-btn-quiet" onClick={fillDemo}>
                {words.fill}
              </button>
            )}
            <button
              type="button"
              className="sxp-btn sxp-btn-quiet"
              disabled={wait > 0}
              onClick={() => {
                setWait(resendAfter)
                setResent(true)
                onResend?.()
              }}
            >
              {wait > 0 ? `${words.resend} in 0:${String(wait).padStart(2, "0")}` : words.resend}
            </button>
          </div>
        </div>
      </div>

      {/* No transform, filter, opacity or z-index on the wrappers down to the slot: the plate travels through them. */}
      <div inert={stage !== "open"}>
        <aside className="sxp-rise sxp-rail absolute inset-y-0 left-0 z-20 hidden w-[72px] flex-col px-3 py-5 @min-[640px]:flex @min-[1100px]:w-[232px] @min-[1100px]:px-4" style={css({ "--i": 0, "--rx": "-18px", "--ry": "0px" })}>
          <div className="flex h-9 items-center gap-2.5 px-1.5 @max-[1099px]:justify-center @max-[1099px]:px-0">
            <Coin size={28} />
            <span className="text-[1.0625rem] font-[680] tracking-[-0.02em] @max-[1099px]:hidden">{brand}</span>
          </div>
          <nav aria-label="Main" className="relative mt-7 flex flex-col gap-1">
            {/* one marker that slides to the page you are on */}
            <span className="sxp-nav-pill" style={{ transform: `translateY(${Math.max(0, navIndex) * 44}px)`, opacity: navIndex < 0 ? 0 : 1 }} aria-hidden="true" />
            {NAV.map(navItem)}
          </nav>
          <div className="mt-auto flex flex-col gap-1">
            <div className="relative">
              <span className="sxp-nav-pill" style={{ opacity: shown === "settings" ? 1 : 0 }} aria-hidden="true" />
              {navItem(SETTINGS)}
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl px-1.5 py-1.5 @max-[1099px]:justify-center @max-[1099px]:px-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-[680] ring-1 ring-input ring-inset">{initials}</span>
              <span className="min-w-0 leading-tight @max-[1099px]:hidden">
                <span className="block truncate text-[0.8125rem] font-[620]">{userName}</span>
                <span className="block text-xs text-muted-foreground">Personal</span>
              </span>
            </div>
          </div>
        </aside>

        <div ref={scroller} className="sxp-scroll @min-[640px]:pl-[72px] @min-[1100px]:pl-[232px]">
          <div className="mx-auto max-w-[1240px] px-4 @min-[640px]:px-7">
            <header className="sxp-rise flex h-16 items-center gap-2.5 @min-[640px]:h-[72px]" style={css({ "--i": 1, "--ry": "-14px" })}>
              {/* on phones the coin gives its place to the balance chip away from Overview */}
              {shown === "overview" && (
                <span className="@min-[640px]:hidden">
                  <Coin size={30} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h1 key={shown} className={`truncate text-[1.25rem] leading-tight font-[660] tracking-[-0.02em] ${navigated ? "sxp-title-in" : ""}`}>
                  {PAGE[shown].label}
                </h1>
                <p className="text-[0.8125rem] text-muted-foreground @max-[639px]:hidden">{at(today).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
              </div>
              {/* Away from Overview, the balance rides along here. Press it to go back. */}
              {shown !== "overview" && (
                <button type="button" className="sxp-balance sxp-metal" aria-label={`${money(balance)} available. Back to Overview`} onClick={() => go("overview")}>
                  <span className="sxp-figure">{money(balance)}</span>
                </button>
              )}
              <button type="button" className="sxp-btn sxp-btn-quiet @max-[639px]:w-9 @max-[639px]:px-0" onClick={lock} aria-label={`Lock ${brand}`}>
                <Lock size={15} strokeWidth={2.2} aria-hidden="true" />
                <span className="@max-[639px]:hidden">Lock</span>
              </button>
              {/* Phones have no rail, so Settings sits here. */}
              <button type="button" className="sxp-btn sxp-btn-quiet w-9 px-0 @min-[640px]:hidden" aria-label="Settings, a page of the full app" aria-current={shown === "settings" ? "page" : undefined} onClick={() => go("settings")}>
                <Settings size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </header>

            {/* key: a new page is a new element, so its panels play their entrance */}
            <main key={shown} className={`grid grid-cols-1 gap-4 pb-28 @min-[640px]:pb-10 @min-[900px]:grid-cols-12 ${navigated ? "sxp-page-enter" : ""}`}>
              {shown === "overview" ? (
                <>
                  <div ref={slot} className="relative h-[292px] @min-[640px]:h-[324px] @min-[900px]:col-span-8">
                    <Plate stage={stage} rect={rect} snap={snap} typed={typed} rolled={rolled} wrong={wrong} focused={focused} geo={geo} balance={balance} points={points} today={today} onAction={act} />
                  </div>
                  <div className="sxp-rise @min-[900px]:col-span-4" style={css({ "--i": 2 })}>
                    <CardStack cards={cards} spentOn={spentOn} frozen={frozen} onFreeze={freeze} />
                  </div>
                  <div className="sxp-rise @min-[900px]:col-span-7" style={css({ "--i": 3 })}>
                    <Flow months={flow} />
                  </div>
                  <div className="sxp-rise @min-[900px]:col-span-5" style={css({ "--i": 4 })}>
                    <Spending rows={spending} month={monthName} />
                  </div>
                  <div className="sxp-rise @min-[900px]:col-span-7" style={css({ "--i": 5 })}>
                    <section className="sxp-panel h-full p-5 pb-2" aria-label="Latest transactions">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className={title}>Latest</h2>
                        <button type="button" className={more} onClick={() => go("transactions")}>
                          All transactions
                        </button>
                      </div>
                      <ul className="mt-2">
                        {txns.slice(0, 6).map((t) => row(t))}
                      </ul>
                    </section>
                  </div>
                  <div className="sxp-rise flex flex-col gap-4 @min-[900px]:col-span-5" style={css({ "--i": 6 })}>
                    <Upcoming bills={bills} today={today} onAll={() => go("bills")} />
                    <GoalCard goal={goal} today={today} />
                  </div>
                </>
              ) : shown === "cards" ? (
                <CardsPage cards={cards} cardId={cardId} onPick={setCardId} frozen={frozen} onFreeze={freeze} options={optionsOf} onOption={setOption} spentOn={spentOn} month={monthName} txns={txns} row={(t) => row(t)} words={words} fullAppUrl={fullAppUrl} />
              ) : shown === "transactions" ? (
                <TransactionsPage txns={txns} categories={categories} today={today} month={monthName} row={(t) => row(t, false)} words={words} fullAppUrl={fullAppUrl} />
              ) : (
                <LockedPage page={shown} label={PAGE[shown].label} icon={PAGE[shown].icon} brand={brand} notes={pageNotes?.[shown] ?? defaultNotes[shown]} words={words} fullAppUrl={fullAppUrl} />
              )}
            </main>
          </div>
        </div>

        {/* phone navigation: a floating glass bar */}
        <nav aria-label="Main" className="sxp-rise sxp-tabbar absolute inset-x-4 bottom-3 z-20 flex h-[60px] items-center rounded-full px-2 @min-[640px]:hidden" style={css({ "--i": 7, "--ry": "24px" })}>
          <span className="sxp-tab-pill sxp-metal" style={{ transform: `translateX(${Math.max(0, navIndex) * 100}%)`, opacity: navIndex < 0 ? 0 : 1 }} aria-hidden="true" />
          {NAV.map(({ id, label, icon: Icon }) => {
            const current = id === shown
            return (
              <button
                key={id}
                type="button"
                aria-current={current ? "page" : undefined}
                aria-label={FULL.includes(id) ? label : `${label}, a page of the full app`}
                onClick={() => go(id)}
                className={`relative grid h-11 flex-1 place-items-center rounded-full transition-colors duration-200 ${current ? "sxp-on-metal" : "text-foreground/80"}`}
              >
                <Icon size={20} strokeWidth={current ? 2.4 : 2} aria-hidden="true" />
              </button>
            )
          })}
        </nav>
      </div>

      {notice && (
        <div
          role="status"
          key={notice.id}
          className="sxp-toast sxp-metal sxp-drop absolute bottom-24 left-1/2 z-50 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-[22px] py-2 pr-2 pl-4 text-[0.8125rem] font-[620] @min-[640px]:bottom-8"
        >
          <span className="py-0.5 pr-2">{notice.text}</span>
        </div>
      )}
    </div>
  )
}

export default SixpenceDashboard

/* ----------------------------------------------------------------- styles */

/**
 * The opening needs real CSS: one element changes shape through six stages.
 * Everything is scoped to .sxp and built from theme colors. Every shade of the metal is worked out from one color.
 */
const STYLES = `
@layer components {
  .sxp {
    --sx-ink-2: color-mix(in oklab, var(--sx-ink) 80%, var(--sx-ground));
    --sx-on-metal: oklch(from var(--sx-metal) clamp(0.2, (0.62 - l) * 1000, 0.965) min(c, 0.012) h);
    --sx-on-metal-2: color-mix(in oklab, var(--sx-on-metal) 76%, var(--sx-metal));
    --sx-metal-hi: oklch(from var(--sx-metal) calc(l + 0.08) c h);
    --sx-metal-lo: oklch(from var(--sx-metal) calc(l - 0.085) c h);
    --sx-edge: oklch(from var(--sx-metal) 1 0 0 / clamp(0.26, (l - 0.6) * 100, 0.95));
    --sx-under: oklch(from var(--sx-metal) 0 0 0 / clamp(0.28, (0.6 - l) * 100, 0.5));
    --sx-emboss: 0 1px 0 oklch(from var(--sx-metal) 1 0 0 / clamp(0, (l - 0.6) * 100, 0.7)), 0 -1px 0 oklch(from var(--sx-metal) 0 0 0 / clamp(0, (0.6 - l) * 100, 0.65));
    --sx-engrave: oklch(from var(--sx-metal) clamp(0, (l - 0.6) * 1000, 1) 0 0 / 0.65);
    --sx-streak: oklch(from var(--sx-metal) clamp(0, (0.6 - l) * 1000, 1) 0 0 / clamp(0.09, (l - 0.6) * 100, 0.3));
    --sx-sheen: oklch(from var(--sx-metal) 1 0 0 / clamp(0.3, (l - 0.6) * 100, 0.95));
    --sx-shade: oklch(from var(--sx-ground) 0 0 0 / clamp(0.3, (0.6 - l) * 100, 0.8));
    --sx-lift: 0 1px 2px oklch(0 0 0 / 0.06), 0 26px 40px -32px var(--sx-shade);
    --sx-drop: 0 22px 44px -22px var(--sx-shade), 0 4px 10px -4px oklch(0 0 0 / 0.3);
    --sx-in-text: color-mix(in oklab, var(--sx-in) 50%, var(--sx-ink));
    --sx-out-text: color-mix(in oklab, var(--sx-out) 50%, var(--sx-ink));
    --sx-brush: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1000' height='400'%3E%3Cfilter id='b' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.003 0.9' numOctaves='3' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.1 -0.36'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23b)'/%3E%3C/svg%3E");
    --sx-ease: cubic-bezier(0.23, 1, 0.32, 1);
    --t: 380ms;
    --e: cubic-bezier(0.3, 0.9, 0.3, 1);
    font-size: 0.875rem;
    line-height: 1.45;
    -webkit-font-smoothing: antialiased;
    caret-color: var(--sx-ink);
  }
  .sxp[data-stage="opening"] { --t: 880ms; --e: cubic-bezier(0.22, 0.94, 0.2, 1); }
  .sxp[data-stage="closing"] { --t: 520ms; --e: cubic-bezier(0.5, 0, 0.2, 1); }
  .sxp ::selection { background: var(--sx-in); color: oklch(from var(--sx-in) clamp(0.22, (0.6 - l) * 1000, 0.98) min(c, 0.03) h); }
  .sxp :focus-visible { outline: 2px solid var(--sx-ring); outline-offset: 2px; }
  .sxp button:not(:disabled) { cursor: pointer; }
  .sxp-figure { font-weight: 800; font-stretch: 122%; letter-spacing: -0.012em; }
  .sxp-text-in { color: var(--sx-in-text); }
  .sxp-text-out { color: var(--sx-out-text); }
  .sxp-on-metal { color: var(--sx-on-metal); }
  .sxp-on-metal-2 { color: var(--sx-on-metal-2); }

  /* a money color, and the text color that can be read on it */
  .sxp-fill { background: var(--c); color: oklch(from var(--c) clamp(0.22, (0.6 - l) * 1000, 0.98) min(c, 0.03) h); }
  .sxp-lit { box-shadow: inset 0 1px 0 oklch(1 0 0 / 0.3); }
  .sxp-dot { background: var(--c, var(--sx-ink-3)); }

  .sxp-scroll { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-gutter: stable; scrollbar-width: thin; scrollbar-color: var(--sx-line-2) transparent; }
  .sxp:not([data-stage="open"]) .sxp-scroll { overflow: hidden; }
  .sxp-rail { background: color-mix(in oklab, var(--sx-ground) 96%, var(--sx-ink)); box-shadow: inset -1px 0 0 var(--sx-line); }
  .sxp-panel { background: var(--sx-panel); border-radius: 22px; box-shadow: inset 0 0 0 1px var(--sx-line), var(--sx-lift); }
  .sxp-metal { color: var(--sx-on-metal); background: linear-gradient(180deg, var(--sx-metal-hi), var(--sx-metal) 46%, var(--sx-metal-lo)); box-shadow: inset 0 1px 0 var(--sx-edge), inset 0 -1px 0 var(--sx-under); }
  .sxp-metal.sxp-drop { box-shadow: inset 0 1px 0 var(--sx-edge), inset 0 -1px 0 var(--sx-under), var(--sx-drop); }

  .sxp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; height: 2.25rem; padding: 0 0.95rem; border-radius: 999px; font-size: 0.8125rem; font-weight: 620; white-space: nowrap; text-decoration: none; transition: transform 140ms var(--sx-ease), background-color 140ms, box-shadow 140ms, opacity 140ms; }
  .sxp-btn:active { transform: scale(0.97); }
  .sxp-btn:disabled { opacity: 0.6; }
  .sxp-btn-quiet { background: var(--sx-raised); color: var(--sx-ink); box-shadow: inset 0 0 0 1px var(--sx-line); }
  .sxp-btn-ink { background: var(--sx-on-metal); color: var(--sx-metal-hi); }
  .sxp-btn-etched { background: transparent; color: var(--sx-on-metal); box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--sx-on-metal) 26%, transparent); }
  .sxp-btn-metal { color: var(--sx-on-metal); background: linear-gradient(180deg, var(--sx-metal-hi), var(--sx-metal) 46%, var(--sx-metal-lo)); box-shadow: inset 0 1px 0 var(--sx-edge), inset 0 -1px 0 var(--sx-under), 0 8px 16px -10px var(--sx-shade); }
  .sxp-btn-ink:focus-visible, .sxp-btn-etched:focus-visible { outline-color: var(--sx-on-metal); }
  .sxp-btn-metal:focus-visible, .sxp-balance:focus-visible { outline-offset: 3px; }
  .sxp-etched { box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--sx-on-metal) 26%, transparent); }
  .sxp-knob { background: var(--sx-on-metal); }

  /* the balance, small, in the top bar of every page but Overview */
  .sxp-balance { display: inline-flex; align-items: center; height: 2.25rem; padding: 0 0.9rem; border-radius: 999px; font-size: 0.875rem; text-shadow: var(--sx-emboss); transition: transform 140ms var(--sx-ease); animation: sxp-chip-in 420ms cubic-bezier(0.16, 1, 0.3, 1) backwards; }
  .sxp-balance:active { transform: scale(0.97); }

  /* sketches of the full app's pages */
  .sxp-canvas { background: color-mix(in oklab, var(--sx-ink) 5%, transparent); }
  .sxp-sk { display: block; border-radius: 999px; background: color-mix(in oklab, var(--sx-ink) 11%, transparent); }
  .sxp-sk-2 { background: color-mix(in oklab, var(--sx-ink) 24%, transparent); }
  .sxp-brushed { overflow: hidden; }
  .sxp-brushed::before { content: ""; position: absolute; inset: 0; background: var(--sx-streak); -webkit-mask: var(--sx-brush) 0 0 / 1000px 400px; mask: var(--sx-brush) 0 0 / 1000px 400px; }
  @media (hover: hover) and (pointer: fine) {
    .sxp-btn-quiet:not(:disabled):hover { background: color-mix(in oklab, var(--sx-raised) 88%, var(--sx-ink)); box-shadow: inset 0 0 0 1px var(--sx-line-2); }
    .sxp-btn-ink:hover { background: color-mix(in oklab, var(--sx-on-metal) 86%, var(--sx-metal)); }
    .sxp-btn-etched:hover { background: color-mix(in oklab, var(--sx-on-metal) 9%, transparent); }
  }

  /* ---- the plate: six boxes, then one bar, then the balance card ---- */
  .sxp-plate {
    --cw: var(--cw-l); --ch: var(--ch-l); --fs: var(--fs-l); --fg: var(--g);
    --fx: 0px; --fy: 0px; --sep: 0; --pr: var(--r-l); --cellbg: 1;
    position: absolute; z-index: 40; pointer-events: none; color: var(--sx-on-metal);
    transition: left var(--t) var(--e), top var(--t) var(--e), width var(--t) var(--e), height var(--t) var(--e);
  }
  .sxp-plate[data-pending] { visibility: hidden; }
  .sxp:is([data-stage="fused"], [data-stage="closing"]) .sxp-plate { --fg: 0px; }
  .sxp:is([data-stage="opening"], [data-stage="open"]) .sxp-plate {
    --fg: 0px; --cw: var(--cw-o); --ch: var(--ch-o); --fs: var(--fs-o);
    --fx: var(--pad); --fy: var(--fy-o); --sep: 1; --pr: var(--r-o); --cellbg: 0;
  }
  .sxp[data-stage="open"] .sxp-plate { inset: 0; z-index: auto; pointer-events: auto; transition: none; }
  .sxp-plate[data-snap], .sxp-plate[data-snap] * { transition: none !important; }

  .sxp-plate-bg {
    position: absolute; inset: 0; overflow: hidden; border-radius: var(--pr); opacity: 0;
    background: linear-gradient(172deg, var(--sx-metal-hi), var(--sx-metal) 44%, var(--sx-metal-lo));
    box-shadow: inset 0 1px 0 var(--sx-edge), inset 0 -1px 0 var(--sx-under), var(--sx-drop);
    transition: border-radius var(--t) var(--e);
  }
  .sxp[data-stage="fused"] .sxp-plate-bg { opacity: 1; transition: opacity 90ms linear 340ms, border-radius var(--t) var(--e); }
  .sxp:is([data-stage="opening"], [data-stage="open"], [data-stage="closing"]) .sxp-plate-bg { opacity: 1; }
  /* brushed grain, in the color of the text on the metal */
  .sxp-plate-bg::before { content: ""; position: absolute; inset: 0; background: var(--sx-streak); -webkit-mask: var(--sx-brush) 0 0 / 1000px 400px; mask: var(--sx-brush) 0 0 / 1000px 400px; }
  /* a light that follows the pointer */
  .sxp-plate-bg::after {
    content: ""; position: absolute; inset: 0; opacity: 0; transition: opacity 500ms var(--sx-ease);
    background:
      radial-gradient(34rem circle at var(--mx, 18%) var(--my, -30%), var(--sx-sheen), transparent 58%),
      radial-gradient(60rem circle at var(--mx, 18%) var(--my, -30%), transparent 40%, oklch(0 0 0 / 0.14) 100%);
  }
  .sxp:is([data-stage="opening"], [data-stage="open"]) .sxp-plate-bg::after { opacity: 1; transition-delay: 300ms; }

  .sxp-digits { position: absolute; z-index: 2; left: var(--fx); top: var(--fy); display: flex; align-items: flex-start; text-shadow: var(--sx-emboss); line-height: 1; transition: left var(--t) var(--e), top var(--t) var(--e); }
  .sxp-cell {
    --rl: var(--r-l); --rr: var(--r-l);
    position: relative; flex: none; width: var(--cw); height: var(--ch); margin-left: var(--fg); font-size: var(--fs); overflow: hidden;
    border-radius: var(--rl) var(--rr) var(--rr) var(--rl);
    transition: width var(--t) var(--e), height var(--t) var(--e), margin-left var(--t) var(--e), font-size var(--t) var(--e), border-radius var(--t) var(--e), opacity 200ms linear;
  }
  .sxp-cell[data-pos="first"] { margin-left: 0; }
  /* once open, each digit takes its own width */
  .sxp:is([data-stage="opening"], [data-stage="open"]) .sxp-cell { width: var(--cw-digit); }
  /* a balance under $1,000.00 has fewer than six digits: the spare boxes close up */
  .sxp:is([data-stage="opening"], [data-stage="open"]) .sxp-cell[data-empty] { width: 0; opacity: 0; }
  .sxp:not([data-stage="locked"], [data-stage="accepted"]) .sxp-cell[data-pos="first"] { --rr: 0px; }
  .sxp:not([data-stage="locked"], [data-stage="accepted"]) .sxp-cell[data-pos="mid"] { --rl: 0px; --rr: 0px; }
  .sxp:not([data-stage="locked"], [data-stage="accepted"]) .sxp-cell[data-pos="last"] { --rl: 0px; }
  /* each box carries its own metal until the bar takes over */
  .sxp-cell::before {
    content: ""; position: absolute; inset: 0; border-radius: inherit; opacity: var(--cellbg); transition: opacity 100ms linear;
    background: linear-gradient(172deg, var(--sx-metal-hi), var(--sx-metal) 44%, var(--sx-metal-lo));
    box-shadow: inset 0 1px 0 var(--sx-edge), inset 0 -1px 0 var(--sx-under);
  }
  .sxp[data-stage="closing"] .sxp-cell::before { transition: opacity 100ms linear 420ms; }
  /* the seam between joined boxes, seen for a moment */
  .sxp-cell::after { content: ""; position: absolute; left: 0; top: 18%; bottom: 18%; width: 1px; background: color-mix(in oklab, var(--sx-on-metal) 22%, transparent); opacity: 0; transition: opacity 200ms linear; }
  .sxp[data-stage="fused"] .sxp-cell:not([data-pos="first"])::after { opacity: 1; transition-delay: 300ms; }
  .sxp-cell[data-active]::before { box-shadow: inset 0 0 0 2px var(--sx-on-metal), inset 0 1px 0 var(--sx-edge); }
  .sxp-cell[data-fresh] { animation: sxp-tap 220ms var(--sx-ease); }
  .sxp-reel { position: absolute; inset: 0 0 auto 0; height: 2000%; display: flex; flex-direction: column; opacity: 0; transition: opacity 140ms linear; }
  .sxp-reel > span { flex: 1 1 0; display: grid; place-items: center; }
  .sxp-cell:not([data-filled]) .sxp-reel { transition: none; }
  .sxp-cell[data-filled] .sxp-reel { opacity: 1; }
  .sxp-digits[data-rolling] .sxp-reel { transition: opacity 140ms linear, transform 760ms cubic-bezier(0.18, 0.86, 0.22, 1) calc(var(--i) * 46ms); }
  .sxp-cell[data-filled][data-fresh] .sxp-reel > span { animation: sxp-digit 160ms var(--sx-ease); }
  .sxp-caret { position: absolute; left: 50%; top: 30%; bottom: 30%; width: 2px; margin-left: -1px; border-radius: 2px; background: var(--sx-on-metal); animation: sxp-blink 1s steps(2, jump-none) infinite; }
  .sxp-sep {
    flex: none; display: grid; place-items: center; overflow: hidden; height: var(--ch); width: calc(var(--sep) * var(--w)); opacity: var(--sep); font-size: var(--fs);
    transition: width var(--t) var(--e), height var(--t) var(--e), font-size var(--t) var(--e), margin var(--t) var(--e), opacity 300ms linear 200ms;
  }
  .sxp-dollar { color: var(--sx-on-metal-2); font-size: calc(var(--fs) * 0.5); height: calc(var(--ch) * 0.5); margin-top: calc(var(--sep) * var(--fs) * 0.085); margin-right: calc(var(--sep) * var(--fs) * 0.06); }
  .sxp:is([data-stage="closing"], [data-stage="locked"]) .sxp-sep { transition: width var(--t) var(--e), height var(--t) var(--e), font-size var(--t) var(--e), margin var(--t) var(--e), opacity 120ms linear; }

  /* accepted: the boxes take the press, one after another. wrong: one shake, before anything else moves */
  .sxp[data-stage="accepted"] .sxp-cell { animation: sxp-press 260ms var(--sx-ease) calc(var(--i) * 22ms) both; }
  .sxp-digits[data-wrong] { animation: sxp-shake 380ms cubic-bezier(0.36, 0.07, 0.19, 0.97); }
  .sxp-digits[data-wrong] .sxp-cell::before { box-shadow: inset 0 0 0 2px var(--sx-bad), inset 0 1px 0 var(--sx-edge); }

  .sxp-plate-body { position: absolute; inset: 0; z-index: 1; opacity: 0; visibility: hidden; transition: opacity 120ms linear, visibility 0s linear 120ms; }
  .sxp:is([data-stage="opening"], [data-stage="open"]) .sxp-plate-body { opacity: 1; visibility: visible; transition: opacity 420ms linear 430ms; }
  .sxp-engrave-hi { stroke: var(--sx-engrave); }
  .sxp-engraved { clip-path: inset(-12px 100% -12px 0); transition: clip-path 0s linear 220ms; }
  .sxp[data-live] .sxp-engraved { clip-path: inset(-12px -12px -12px 0); transition: clip-path 1100ms cubic-bezier(0.4, 0, 0.2, 1) 760ms; }
  .sxp-engraved-dot { opacity: 0; scale: 0.4; box-shadow: 0 1px 0 var(--sx-engrave); transition: top 300ms var(--sx-ease); }
  .sxp[data-live] .sxp-engraved-dot { opacity: 1; scale: 1; transition: opacity 200ms linear 1780ms, scale 320ms var(--sx-ease) 1780ms, top 300ms var(--sx-ease); }

  /* everything that is not the plate rises in behind it */
  .sxp-rise { opacity: 0; transform: translate(var(--rx, 0px), var(--ry, 18px)); filter: blur(10px); transition: opacity 160ms linear, transform 0s linear 160ms, filter 0s linear 160ms; }
  .sxp[data-live] .sxp-rise {
    opacity: 1; transform: none; filter: none;
    transition: opacity 480ms linear calc(300ms + var(--i, 0) * 55ms), transform 700ms cubic-bezier(0.2, 0.9, 0.2, 1) calc(300ms + var(--i, 0) * 55ms), filter 520ms linear calc(300ms + var(--i, 0) * 55ms);
  }
  .sxp[data-stage="open"][data-settled] .sxp-rise { transition: none; }
  .sxp-bar { transform: scaleY(0); transform-origin: bottom; transition: transform 0s linear 220ms; }
  .sxp[data-live] .sxp-bar { transform: none; transition: transform 700ms cubic-bezier(0.2, 0.9, 0.2, 1) calc(900ms + var(--b, 0) * 45ms); }
  .sxp[data-stage="open"][data-settled] .sxp-bar { transition: height 300ms var(--sx-ease); }
  .sxp-grow { transform: scaleX(0); transform-origin: left; transition: transform 0s linear 220ms; }
  .sxp[data-live] .sxp-grow { transform: none; transition: transform 800ms cubic-bezier(0.2, 0.9, 0.2, 1) calc(1000ms + var(--b, 0) * 60ms); }
  .sxp[data-stage="open"][data-settled] .sxp-grow { transition: width 300ms var(--sx-ease), opacity 150ms linear; }

  /* sign-in words around the boxes */
  .sxp-signin { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 1.5rem; transition: opacity 240ms linear 120ms, transform 420ms var(--sx-ease) 120ms, visibility 0s; }
  .sxp:not([data-stage="locked"], [data-stage="accepted"]) .sxp-signin { opacity: 0; visibility: hidden; transform: translateY(-10px); transition: opacity 160ms linear, transform 300ms var(--sx-ease), visibility 0s linear 300ms; }
  .sxp-otp { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); opacity: 0; font-size: 16px; border: 0; cursor: text; }

  /* payment cards: the button holds the place in the stack, the face inside it carries the look */
  .sxp-paycard { position: absolute; inset: 0 0 auto 0; padding: 0; text-align: left; transform: translateY(var(--y, 0px)) scale(var(--s, 1)); transform-origin: top center; border-radius: 16px; transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1); }
  .sxp-face { position: absolute; inset: 0; display: block; overflow: hidden; border-radius: 16px; box-shadow: inset 0 1px 0 oklch(1 0 0 / 0.35), inset 0 0 0 1px oklch(0 0 0 / 0.08), 0 -10px 22px -14px oklch(0 0 0 / 0.55); transition: transform 220ms var(--sx-ease), filter 500ms linear; }
  .sxp-chip { background: linear-gradient(90deg, transparent 47%, currentColor 47% 53%, transparent 53%), linear-gradient(0deg, transparent 46%, currentColor 46% 54%, transparent 54%); box-shadow: inset 0 0 0 1.5px currentColor; opacity: 0.5; }
  /* pulled to the front: up and out from behind, then down on top */
  .sxp-paycard[data-pulled] { animation: sxp-pull 620ms both; }
  /* frozen: the color drains and one band of frost crosses the card */
  :is(.sxp-paycard, .sxp-bigcard)[data-frozen] .sxp-face { filter: saturate(0.1) brightness(1.12) contrast(0.92); }
  .sxp-face::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; background: linear-gradient(115deg, transparent 38%, oklch(1 0 0 / 0.75) 50%, transparent 62%) 130% 0 / 300% 100% no-repeat; }
  :is(.sxp-paycard, .sxp-bigcard)[data-frozen] .sxp-face::after { animation: sxp-frost 800ms cubic-bezier(0.3, 0, 0.3, 1); }
  @media (hover: hover) and (pointer: fine) {
    .sxp-paycard[aria-pressed="false"]:hover .sxp-face { transform: translateY(-8px); }
  }

  /* the Cards page: one card, large */
  .sxp-bigcard { animation: sxp-card-swap 420ms cubic-bezier(0.16, 1, 0.3, 1); }
  .sxp-bigcard .sxp-face { border-radius: 22px; box-shadow: inset 0 1px 0 oklch(1 0 0 / 0.35), inset 0 0 0 1px oklch(0 0 0 / 0.08), var(--sx-drop); }

  /* switches, picks, the search box and the limit slider */
  .sxp-switch { position: relative; width: 2.75rem; height: 1.625rem; border-radius: 999px; background: var(--sx-raised); box-shadow: inset 0 0 0 1px var(--sx-line-2); transition: background-color 160ms; }
  .sxp-switch > span { position: absolute; top: 3px; left: 3px; width: 1.25rem; height: 1.25rem; border-radius: 999px; background: var(--sx-ink-3); transition: transform 180ms var(--sx-ease), width 180ms var(--sx-ease), background-color 160ms; }
  .sxp-switch[aria-checked="true"] { background: linear-gradient(180deg, var(--sx-metal-hi), var(--sx-metal) 46%, var(--sx-metal-lo)); box-shadow: inset 0 1px 0 var(--sx-edge), inset 0 -1px 0 var(--sx-under); }
  .sxp-switch[aria-checked="true"] > span { transform: translateX(1.125rem); background: var(--sx-on-metal); }
  .sxp-switch:active > span { width: 1.5rem; }
  .sxp-switch[aria-checked="true"]:active > span { transform: translateX(0.875rem); }
  .sxp-pick { flex: none; height: 2rem; padding: 0 0.8rem; border-radius: 999px; background: var(--sx-raised); color: var(--sx-ink-2); font-size: 0.8125rem; font-weight: 600; white-space: nowrap; box-shadow: inset 0 0 0 1px var(--sx-line); transition: color 150ms, background-color 150ms, box-shadow 150ms; }
  .sxp-pick[aria-pressed="true"] { background: var(--sx-ink); color: var(--sx-ground); box-shadow: none; }
  .sxp-input { width: 100%; height: 2.75rem; padding: 0 2.5rem; border-radius: 12px; background: var(--sx-raised); color: var(--sx-ink); font-size: 16px; box-shadow: inset 0 0 0 1px var(--sx-line-2); }
  .sxp-input::placeholder { color: var(--sx-ink-3); opacity: 1; }
  .sxp-input::-webkit-search-cancel-button { display: none; }
  .sxp-range { accent-color: var(--sx-ink); }
  .sxp-seg-thumb { position: absolute; top: 0.25rem; bottom: 0.25rem; left: 0.25rem; border-radius: 999px; transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1); }
  @container (min-width: 640px) { .sxp-input { font-size: 0.875rem; } }

  /* navigation markers */
  .sxp-nav-pill { position: absolute; inset: 0 0 auto 0; height: 2.5rem; border-radius: 12px; background: var(--sx-raised); box-shadow: inset 0 0 0 1px var(--sx-line); transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms linear; }
  .sxp-tab-pill { position: absolute; top: 8px; left: 8px; width: calc((100% - 16px) / 5); height: 44px; border-radius: 999px; transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms linear; }

  /* a page picked from the menu: its panels rise one after another, bars grow, the title steps in */
  .sxp-page-enter .sxp-rise { animation: sxp-panel-in 480ms cubic-bezier(0.16, 1, 0.3, 1) backwards; animation-delay: calc(40ms + var(--i, 0) * 50ms); }
  .sxp-page-enter .sxp-bar { animation: sxp-bar-in 640ms cubic-bezier(0.2, 0.9, 0.2, 1) backwards; animation-delay: calc(220ms + var(--b, 0) * 30ms); }
  .sxp-page-enter .sxp-grow { animation: sxp-grow-in 720ms cubic-bezier(0.2, 0.9, 0.2, 1) backwards; animation-delay: calc(240ms + var(--b, 0) * 55ms); }
  .sxp-title-in { animation: sxp-title-in 320ms cubic-bezier(0.16, 1, 0.3, 1) backwards; }
  /* the phone tab bar is the one glass surface */
  .sxp-tabbar { background: var(--sx-raised); box-shadow: inset 0 0 0 1px var(--sx-line-2), var(--sx-drop); }
  @supports (backdrop-filter: blur(1px)) {
    .sxp-tabbar { background: color-mix(in oklab, var(--sx-raised) 68%, transparent); backdrop-filter: blur(22px) saturate(1.7); }
  }
  @media (prefers-reduced-transparency: reduce) {
    .sxp-tabbar { background: var(--sx-raised); backdrop-filter: none; }
  }

  /* a note: in, stay, out. A row that was just added says so once. */
  .sxp-toast { animation: sxp-toast 3200ms both; }
  .sxp-row-new { animation: sxp-row 1100ms cubic-bezier(0.16, 1, 0.3, 1) backwards; }

  @keyframes sxp-panel-in { from { opacity: 0; transform: translateY(18px) scale(0.985); filter: blur(6px); } }
  @keyframes sxp-bar-in { from { transform: scaleY(0); } }
  @keyframes sxp-grow-in { from { transform: scaleX(0); } }
  @keyframes sxp-title-in { from { opacity: 0; transform: translateY(8px); filter: blur(3px); } }
  @keyframes sxp-card-swap { from { opacity: 0; transform: translateY(14px) rotate(-2deg) scale(0.97); } }
  @keyframes sxp-chip-in { from { opacity: 0; transform: translateY(8px) scale(0.9); } }
  @keyframes sxp-tap { 0% { transform: translateY(3px) scale(0.95); } }
  @keyframes sxp-digit { from { transform: scale(0.7); opacity: 0; } }
  @keyframes sxp-blink { 50% { opacity: 0; } }
  @keyframes sxp-press { 40% { transform: translateY(3px) scale(0.965); } }
  @keyframes sxp-shake { 15% { transform: translateX(-9px); } 35% { transform: translateX(8px); } 55% { transform: translateX(-6px); } 75% { transform: translateX(4px); } 90% { transform: translateX(-2px); } }
  @keyframes sxp-pull {
    0% { transform: translateY(var(--y0)) scale(var(--s0)); z-index: -1; animation-timing-function: cubic-bezier(0.5, 0, 0.3, 1); }
    44% { transform: translateY(-76px) scale(1.01) rotate(-3deg); z-index: -1; }
    45% { z-index: 9; animation-timing-function: cubic-bezier(0.2, 0.9, 0.3, 1); }
    100% { transform: translateY(var(--y)) scale(var(--s)); z-index: 9; }
  }
  @keyframes sxp-frost { 0% { opacity: 1; background-position: 130% 0; } 100% { opacity: 1; background-position: -30% 0; } }
  @keyframes sxp-toast {
    0% { opacity: 0; transform: translateY(10px) scale(0.96); animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }
    8%, 90% { opacity: 1; transform: none; }
    100% { opacity: 0; transform: translateY(4px); }
  }
  @keyframes sxp-row {
    0% { opacity: 0; transform: translateY(-12px); background-color: color-mix(in oklab, var(--sx-in) 26%, transparent); }
    35% { opacity: 1; transform: none; background-color: color-mix(in oklab, var(--sx-in) 26%, transparent); }
    100% { background-color: transparent; }
  }

  /* Reduced motion: things stop moving, but they still fade and change color so every action is answered. */
  @media (prefers-reduced-motion: reduce) {
    .sxp *, .sxp *::before, .sxp *::after {
      animation-duration: 1ms !important; animation-delay: 0ms !important;
      transition-property: opacity, color, background-color, box-shadow, visibility !important; transition-duration: 160ms !important; transition-delay: 0ms !important;
    }
    .sxp-toast { animation: none !important; }
  }
}
`
