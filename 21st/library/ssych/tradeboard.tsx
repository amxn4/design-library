import { useEffect, useState, type ReactNode } from 'react'
import { Menu, X as Close } from 'lucide-react'
import { Pop } from '@/components/lab/screen/Pop'
import TradeboardMark from '@/components/trade/TradeboardMark'
import { AccountMenu } from '@/components/lab/screen/AccountMenu'

type ShellAccount = { name: string; value?: string }
import { Tip } from '@/components/lab/account/accountKit'
import { FIELD, ICON_BUTTON, THUMB } from '@/components/library/controls'
import {
  ArrowDownUp,
  ArrowLeftRight,
  Bell,
  CandlestickChart,
  Gift,
  Globe,
  History,
  /* the JS global of the same name is shadowed by a bare import; alias it */
  Infinity as InfinityIcon,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Percent,
  PieChart,
  Scale,
  Search,
  Settings,
  TrendingUp,
  UserPlus,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

/**
 * The chrome a trading screen sits in: a flush left rail and a top bar.
 *
 * This exists so the SOLD screen and its DEMO are the same object. The lab
 * wraps these pages in TradeShell, which is a workbench — it drags, it
 * right-clicks to delete, it talks to dev-only endpoints — and none of that can
 * ship to a buyer. Previewing the bare page instead made the demo look like a
 * fragment, and a dashboard with no navigation reads as unfinished.
 *
 * So: the same anatomy, none of the machinery. Every row is a plain <a> with a
 * real href of your choosing, nothing fetches, nothing persists, and there is
 * no review, comment or edit affordance anywhere in it.
 *
 * It ships INSIDE the bundle (see scripts/dashboards.mjs) precisely so nothing
 * in the demo is something the buyer does not receive.
 */

export type ShellRow = { label: string; href?: string; icon: LucideIcon; active?: boolean }
export type ShellGroup = { eyebrow: string; rows: ShellRow[] }

/**
 * The default set: the navigation a trading app needs.
 *
 * Every row is a job a trader comes back for (the portfolio, the markets, the
 * orders, funding and the account), which is why it reads as a trading app
 * instead of a dashboard that happens to show prices.
 *
 * Nothing here navigates — the rows are the anatomy, `groups` replaces them
 * wholesale when the screen belongs to an app with its own IA.
 */
export const DEFAULT_GROUPS: ShellGroup[] = [
  // Portfolio leads deliberately: what you hold is the first question, and it makes
  // the no-activeLabel fallback (first row of first group) land on Overview rather
  // than on a market list nobody navigated to.
  {
    eyebrow: 'Portfolio',
    rows: [
      { label: 'Overview', icon: LayoutDashboard },
      { label: 'Balances', icon: Wallet },
      { label: 'Allocation', icon: PieChart },
      { label: 'Performance', icon: TrendingUp },
      { label: 'History', icon: History },
    ],
  },
  {
    eyebrow: 'Trade',
    rows: [
      { label: 'Markets', icon: Globe },
      { label: 'Spot terminal', icon: CandlestickChart },
      { label: 'Convert', icon: ArrowLeftRight },
      { label: 'Margin', icon: Scale },
      // 2026-11-30: Options took Perpetuals (no crypto anywhere public); the ∞ icon stays
      // so Performance above is still not the second row wearing the same trend arrow
      { label: 'Options', icon: InfinityIcon },
      { label: 'Orders', icon: ListChecks },
    ],
  },
  {
    eyebrow: 'Earn',
    rows: [
      { label: 'Interest', icon: Percent }, // Staking until 2026-11-30
      { label: 'Rewards', icon: Gift },
      { label: 'Referrals', icon: UserPlus },
    ],
  },
  {
    eyebrow: 'Account',
    rows: [
      { label: 'Transfers', icon: ArrowDownUp },
      { label: 'API keys', icon: KeyRound },
      { label: 'Settings', icon: Settings },
    ],
  },
]


/** The minimal rail (his call, 2026-10-01): five places and Settings at the foot, no group
 *  headings (rulebook 1.11 caps a rail at five). One row per Tradeboard screen, so the rail
 *  is the product's own map: book, accounts, allocation, markets, the terminal. */
export const MINIMAL_ROWS: ShellRow[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Accounts', icon: Wallet },
  { label: 'Allocation', icon: PieChart },
  { label: 'Markets', icon: Globe },
  { label: 'Trade', icon: CandlestickChart },
]

function MinimalShell({ children, activeLabel, fill, links = {}, rows = MINIMAL_ROWS, onPick, accounts }: { children: ReactNode; activeLabel?: string; fill: boolean; links?: Record<string, string>; rows?: ShellRow[]; onPick?: (label: string) => void; accounts?: ShellAccount[] }) {
  const lit = activeLabel ?? rows[0].label
  /* below md the rail is a sheet behind a menu button, and below sm search folds to an icon
     that opens a full-width field under the bar (his call, 2026-10-01: dashboards on phones) */
  const [sheet, setSheet] = useState(false)
  const [search, setSearch] = useState(false)
  useEffect(() => {
    if (!sheet) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [sheet])
  const item = (r: ShellRow) => {
    const on = r.label === lit
    const Icon = r.icon
    return (
      <a
        aria-current={on ? 'page' : undefined}
        className={`flex h-9 items-center gap-2.5 rounded-[13.5px] px-3 text-[13px] transition-colors ${on ? `${THUMB} text-foreground` : 'text-foreground/60 hover:bg-foreground/[0.03] hover:text-foreground/90'}`}
        href={links[r.label] ?? r.href ?? '#'}
        key={r.label}
        onClick={onPick ? (e) => { e.preventDefault(); onPick(r.label); setSheet(false) } : undefined}
      >
        <Icon className="h-4 w-4 shrink-0" strokeWidth={on ? 2 : 1.75} />
        {r.label}
      </a>
    )
  }
  return (
    <div className={`quiet-focus dark:[--background:#000000] flex bg-background text-foreground ${fill ? 'h-full min-h-0' : 'min-h-screen'}`}>
      <aside data-no-slot className="sticky top-0 hidden h-screen w-[200px] shrink-0 flex-col px-3 pb-4 md:flex">
        <div className="flex h-[56px] shrink-0 items-center gap-2.5 px-2">
          <TradeboardMark className="h-5 w-5" />
          <span className="text-[13.5px] font-medium text-foreground/90">Tradeboard</span>
        </div>
        <nav aria-label="Sections" className="mt-2 flex flex-col gap-0.5">
          {rows.map(item)}
        </nav>
        <div className="mt-auto">{item({ label: 'Settings', icon: Settings })}</div>
      </aside>
      <div className={`flex min-w-0 flex-1 flex-col ${fill ? 'min-h-0' : ''}`}>
        <div className="flex h-[56px] shrink-0 items-center gap-2 pl-3 pr-3 md:pr-4">
          <button aria-expanded={sheet} aria-label="Menu" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full md:hidden ${ICON_BUTTON}`} onClick={() => setSheet(true)} type="button">
            <Menu className="h-[18px] w-[18px]" />
          </button>
          <TradeboardMark className="h-5 w-5 shrink-0 md:hidden" />
          <button aria-expanded={search} aria-label="Search" className={`ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-full sm:hidden ${ICON_BUTTON}`} onClick={() => setSearch((v) => !v)} type="button">
            <Search className="h-4 w-4" />
          </button>
          <label className="relative hidden w-full max-w-[300px] sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/45" />
            <input aria-label="Search assets" className={`h-9 w-full pl-8 pr-3 text-[12.5px] outline-none ${FIELD}`} placeholder="Search assets" />
          </label>
          <div className="flex items-center gap-1.5 sm:ml-auto">
            <Tip side="bottom" tip="Notifications">
              <button aria-label="Notifications" className={`grid h-9 w-9 place-items-center rounded-full ${ICON_BUTTON}`} type="button">
                <Bell className="h-4 w-4" />
              </button>
            </Tip>
            <AccountMenu accounts={accounts} />
          </div>
        </div>
        {search && (
          <div className="px-3 pb-2 sm:hidden">
            <label className="relative block rounded-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/45" />
              <input aria-label="Search assets" autoFocus className={`h-10 w-full pl-8 pr-3 text-[13px] outline-none ${FIELD}`} placeholder="Search assets" />
            </label>
          </div>
        )}
        <main className={`min-w-0 flex-1 ${fill ? 'min-h-0' : ''}`}>{children}</main>
      </div>

      {/* the phone rail: the same five rows and Settings, as a sheet from the left */}
      <Pop className="fixed inset-0 z-[75] bg-black/40 backdrop-blur-sm md:hidden" kind="backdrop" show={sheet}>
        <div aria-hidden className="h-full w-full" onClick={() => setSheet(false)} />
      </Pop>
      <Pop className="fixed inset-y-2 left-2 z-[76] w-[260px] md:hidden" kind="sheetLeft" show={sheet}>
        <nav aria-label="Sections" className="flex h-full flex-col rounded-[18px] border border-foreground/[0.08] bg-background p-3 [--background:#ffffff] dark:[--background:#141414]">
          <div className="flex h-11 items-center gap-2.5 pl-2">
            <TradeboardMark className="h-5 w-5" />
            <span className="flex-1 text-[13.5px] font-medium text-foreground/90">Tradeboard</span>
            <button aria-label="Close menu" className={`grid h-10 w-10 place-items-center rounded-full ${ICON_BUTTON}`} onClick={() => setSheet(false)} type="button">
              <Close className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex flex-col gap-0.5 [&>a]:h-11">{rows.map(item)}</div>
          <div className="mt-auto [&>a]:h-11">{item({ label: 'Settings', icon: Settings })}</div>
        </nav>
      </Pop>
    </div>
  )
}

export function ScreenShell({
  children,
  groups = DEFAULT_GROUPS,
  brand = 'Tradeboard',
  /** the balance the top bar states; omit to hide that cluster entirely */
  total,
  /** the row to light. Defaults to the first row of the first group. */
  activeLabel,
  topBar = true,
  topBarSlot,
  brandSlot,
  fill = false,
  minimal = false,
  links,
  rows,
  onPick,
  accounts,
}: {
  children: ReactNode
  groups?: ShellGroup[]
  brand?: string
  total?: string
  activeLabel?: string
  topBar?: boolean
  /** Replace the built-in bar with a live one. The lab passes its interactive
   *  top bar (⌘K search, wallet, notifications) so the workbench keeps its
   *  tools; the sold demo uses the presentational default. Same anatomy either
   *  way, which is the point — the sidebar and the bar are always in the same
   *  places whichever context the screen is being looked at in. */
  topBarSlot?: ReactNode
  /** Replace the mark AND the wordmark wholesale.
   *
   *  WHOSE SURFACE IS THIS. The same shell serves two different things and they
   *  are not the same brand: /preview/<slug> is the Tradeboard product a buyer
   *  is looking at, and the lab is Savva's own workbench that happens to have
   *  Tradeboard screens open inside it. The default stays Tradeboard because
   *  the sold demo is the case that must never be wrong; the lab passes its own
   *  lockup. */
  brandSlot?: ReactNode
  /** Bound the shell to its PARENT's height instead of the viewport's.
   *
   *  `min-h-screen` is correct when this is the page root (/preview/<slug>):
   *  the document scrolls and the screenshot pipeline captures the full page.
   *  It is wrong inside the lab, where the parent is a fixed `h-screen` box
   *  with `contain: paint` — the shell grew past it, the inner scroller's
   *  `h-full` resolved against a growing column so it never clamped, and the
   *  overflow was clipped with nothing able to scroll it. That is the broken
   *  scrolling on every trading lab page. */
  fill?: boolean
  /** the minimal shell: five rows, Settings at the foot, search and the account menu on top */
  minimal?: boolean
  /** minimal only: where each row goes, by label (the demo links its own screens) */
  links?: Record<string, string>
  /** minimal only: the rail's own rows (a product with other screens, such as the free Tradeboard) */
  rows?: ShellRow[]
  /** minimal only: a row switches the screen in place instead of following its link */
  onPick?: (label: string) => void
  /** the account menu's accounts (default: the crypto book's); the stock portfolio boards pass theirs (2026-11-27) */
  accounts?: ShellAccount[]
}) {
  if (minimal) return <MinimalShell accounts={accounts} activeLabel={activeLabel} fill={fill} links={links} onPick={onPick} rows={rows}>{children}</MinimalShell>
  const fallback = groups[0]?.rows[0]?.label
  const lit = activeLabel ?? fallback

  return (
    /* the GPU dashboard's pure black, applied to the SHELL too (user call,
       2026-09-12) — the token is scoped here so the rail, top bar and every
       var(--background) fade inside them sit on the same ground as the page */
    <div className={`dark:[--background:#000000] flex bg-background text-foreground ${fill ? 'h-full min-h-0' : 'min-h-screen'}`}>
      <aside data-no-slot className="sticky top-0 hidden h-screen w-[212px] shrink-0 flex-col md:flex">
        <div className="flex h-[44px] shrink-0 items-center gap-2.5 px-4">
          {/* The real chrome T, not a letter in a box.
              Every one of these screens is a Tradeboard surface, and each was
              wearing a generic square with its initial in it — six dashboards
              that looked like six products. The mark is the same component the
              landing pages use, so the screenshots on the board and the pages
              selling them finally show one brand.
              A non-Tradeboard brand still falls back to the initial. */}
          {brandSlot ?? (
            <>
              {brand === 'Tradeboard' ? (
                <TradeboardMark className="h-5 w-5" />
              ) : (
                <span className="grid h-5 w-5 place-items-center rounded-[3px] bg-foreground text-[11px] font-bold text-background">
                  {brand.slice(0, 1)}
                </span>
              )}
              <span className="text-[12.5px] font-medium text-foreground/85">{brand}</span>
            </>
          )}
        </div>

        <nav className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-2 py-3" aria-label="Sections">
          {groups.map((g) => (
            <div className="mb-3" key={g.eyebrow}>
              {/* sentence case, not caps (Savva). A rail is a list of places,
                  and shouting each group's name treats a section header as a
                  label to be decoded rather than a word to be read.
                  muted-foreground, not foreground/35: at 35% the eyebrow
                  composited to ~3.3:1 on dark and ~2.3:1 on light, under the
                  4.5:1 AA floor for text this size. The token clears it in both
                  themes (6.8:1 / 6.1:1) and is the same value the row icons
                  already use, so the rail's secondary tone is now one colour. */}
              <p className="px-2.5 pb-1 text-[11px] font-medium text-muted-foreground">{g.eyebrow}</p>
              <ul className="flex flex-col">
                {g.rows.map((r) => {
                  const on = r.active ?? r.label === lit
                  const Icon = r.icon
                  return (
                    <li key={r.label}>
                      <a
                        href={r.href ?? '#'}
                        aria-current={on ? 'page' : undefined}
                        className={`flex items-center gap-2.5 rounded-[3px] px-2 py-[7px] text-[12.5px] transition-colors ${
                          on
                            ? 'bg-foreground/[0.06] text-foreground/90'
                            : 'text-foreground/60 hover:bg-foreground/[0.03] hover:text-foreground/90'
                        }`}
                      >
                        {/* solid, static: an icon that animates while you read
                            its label is noise, and inherited translucent colour
                            lets hairlines show through overlapping strokes */}
                        <Icon
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.75}
                          style={{ color: on ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                        />
                        <span className="truncate">{r.label}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className={`flex min-w-0 flex-1 flex-col ${fill ? 'min-h-0' : ''}`}>
        {topBarSlot ?? (topBar && (
          <div className="flex h-[44px] shrink-0 items-center gap-2 px-3">
            <div className="relative w-full max-w-[340px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/30" />
              <input
                readOnly
                placeholder="Search assets and screens"
                className="h-[30px] w-full rounded-[4.5px] border border-foreground/[0.07] bg-foreground/[0.02] pl-8 pr-10 text-[12px] outline-none placeholder:text-foreground/30"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-[3px] border border-foreground/[0.08] px-1 text-[9px] text-foreground/30">
                ⌘K
              </kbd>
            </div>
            <div className="ml-auto flex items-center gap-1">
              {total && (
                <span className="mr-1 hidden items-center gap-1.5 px-2 py-1 text-[12px] tabular-nums sm:flex">
                  <span className="text-foreground/45">Book</span>
                  <span className="font-medium text-foreground/90">{total}</span>
                </span>
              )}
              <span className="grid h-8 w-8 place-items-center rounded-[4.5px] text-foreground/50">
                <Bell className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-[4.5px] text-foreground/50">
                <Settings className="h-4 w-4" />
              </span>
              <span className="ml-0.5 h-6 w-6 rounded-full bg-foreground/[0.12]" />
            </div>
          </div>
        ))}
        {/* min-h-0 when filling: a `flex-1` item in a column flex container
            defaults to `min-height: auto`, which refuses to shrink below its
            content — so this grew to the page's full height and the scroller
            inside it inherited an unbounded box. That one missing rule was the
            broken scrolling; everything above it was already correct. */}
        <main className={`min-w-0 flex-1 ${fill ? 'min-h-0' : ''}`}>{children}</main>
      </div>
    </div>
  )
}

export default ScreenShell
