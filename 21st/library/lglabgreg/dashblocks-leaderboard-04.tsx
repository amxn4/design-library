"use client"

import { Card, CardContent } from "@/components/ui/card"
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, LoaderCircleIcon } from "lucide-react"
import { Children, Fragment, createContext, createElement, startTransition, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ComponentType, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { Button } from "@/components/ui/button"

// ---- inlined from registry/components/dashboardblocks/block-state.tsx ----
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn(
        'bg-muted animate-pulse rounded-md motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}

function SkeletonText({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      className={cn(
        'bg-muted inline-block h-[0.8em] max-w-full animate-pulse rounded-sm align-middle motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}

type BlockStatus = 'loading' | 'error'

type BlockState = BlockStatus | 'empty'

type BlockData = readonly unknown[] | string | number | object | null | undefined

interface BlockStateProps {
  /**
   * Shown under "Couldn’t load" while `status` is `'error'`: one sentence for people on
   * what went wrong and what to do, such as `The query took too long. Try a shorter range.`
   * Never the raw error.
   */
  errorMessage?: string
  status?: BlockStatus
}

const BlockStateContext = createContext<{ errorMessage?: string; state?: BlockState }>({})

/** `data` is empty when it's left out, `null`, `''` or `[]`. */
function getBlockState(status: BlockStatus | undefined, data: BlockData) {
  if (status) return status
  const empty =
    data === undefined ||
    data === null ||
    data === '' ||
    (Array.isArray(data) && data.length === 0)
  return empty ? ('empty' as const) : undefined
}

interface BlockStateProviderProps {
  children: ReactNode
  errorMessage?: string
  state?: BlockState
}

function BlockStateProvider({ children, errorMessage, state }: BlockStateProviderProps) {
  const outer = useContext(BlockStateContext)
  const message = errorMessage ?? outer.errorMessage
  const value = useMemo(() => ({ errorMessage: message, state }), [message, state])
  return <BlockStateContext.Provider value={value}>{children}</BlockStateContext.Provider>
}

function useBlockState() {
  return useContext(BlockStateContext).state
}

const blockStateMessages = {
  empty: 'No data',
  error: 'Couldn’t load',
}

interface BlockStateTextProps {
  className?: string
  /** Says what belongs here when there's nothing yet, in place of "No data". */
  emptyMessage?: ReactNode
  /** Shows this state instead of the block's own. */
  state?: BlockState
  /** `short` sizes the loading placeholder to fit beside a title. @default 'sentence' */
  variant?: 'sentence' | 'short'
}

function BlockStateText({
  className,
  emptyMessage,
  state: shown,
  variant = 'sentence',
}: BlockStateTextProps) {
  const { errorMessage, state: blockState } = useContext(BlockStateContext)
  const state = shown ?? blockState
  if (!state) return null

  if (state === 'loading') {
    return (
      <span data-slot='block-state-text' className={cn('block', className)}>
        <SkeletonText className={variant === 'short' ? 'w-16' : 'w-48'} />
        <span className='sr-only'>Loading</span>
      </span>
    )
  }

  return (
    <span
      data-slot='block-state-text'
      className={cn(
        'block',
        state === 'error' ? 'text-red-700 dark:text-red-400' : 'text-muted-foreground',
        className,
        'text-xl font-light tracking-normal',
      )}
    >
      {state === 'error' && errorMessage ? (
        <>
          <span className='block'>{blockStateMessages.error}</span>
          <span className='text-muted-foreground mt-1 block max-w-prose text-sm font-normal text-pretty whitespace-normal'>
            {errorMessage}
          </span>
        </>
      ) : state === 'empty' && emptyMessage ? (
        emptyMessage
      ) : (
        blockStateMessages[state]
      )}
    </span>
  )
}

interface BlockReadyProps {
  children: ReactNode
  /** Sizes the placeholder line shown while loading, such as `text-xs`. */
  className?: string
}

function BlockReady({ children, className }: BlockReadyProps) {
  const state = useBlockState()
  if (!state) return children
  if (state !== 'loading') return null
  return (
    <span className={cn('block', className)}>
      <SkeletonText className='w-2/3' />
    </span>
  )
}

interface BlockStateRowsProps {
  className?: string
  /** Says what belongs here when there's nothing yet, in place of "No data". */
  emptyMessage?: ReactNode
  /** How many rows to sketch while loading. @default 4 */
  rows?: number
  /** Drawn while loading in place of the default rows: the block's own rows and headings in outline, which lay themselves out, so the list keeps its shape when they arrive. `className` then styles only the message. */
  skeleton?: ReactNode
}

function BlockStateRows({
  className,
  emptyMessage,
  rows = 4,
  skeleton,
}: BlockStateRowsProps) {
  const state = useBlockState()
  if (!state) return null

  if (state !== 'loading') {
    return (
      <BlockStateText
        className={cn('py-2.5 text-sm', className)}
        emptyMessage={emptyMessage}
      />
    )
  }

  if (skeleton) {
    return (
      <div data-slot='block-state-rows'>
        <span className='sr-only'>Loading</span>
        <div aria-hidden>{skeleton}</div>
      </div>
    )
  }

  return (
    <div data-slot='block-state-rows' className={className}>
      <span className='sr-only'>Loading</span>
      <ul aria-hidden className='flex flex-col'>
        {Array.from({ length: rows }, (_, index) => (
          <li
            key={index}
            className='flex items-center gap-4 border-b py-2.5 text-sm last:border-b-0'
          >
            <SkeletonText className='w-1/3' />
            <SkeletonText className='ml-auto w-16' />
          </li>
        ))}
      </ul>
    </div>
  )
}

interface BlockBusyProps {
  busy: boolean
  children: ReactNode
  className?: string
  label: string
}

function BlockBusy({ busy, children, className, label }: BlockBusyProps) {
  return (
    <>
      <div
        aria-busy={busy}
        inert={busy}
        className={cn(
          'transition-opacity duration-200 motion-reduce:transition-none',
          busy && 'opacity-50',
          className,
        )}
      >
        {children}
      </div>
      {/* Outside the aria-busy element, whose changes screen readers hold back. */}
      <span role='status' className='sr-only'>
        {busy ? `${label}…` : ''}
      </span>
    </>
  )
}

function BlockBusyIndicator({
  className,
  label = 'Updating',
}: {
  className?: string
  label?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'text-muted-foreground inline-flex items-center gap-1.5 text-xs',
        className,
      )}
    >
      <LoaderCircleIcon
        className='size-3.5 animate-spin motion-reduce:animate-none'
      />
      {label}
    </span>
  )
}

interface BlockMessageProps {
  action?: ReactNode
  className?: string
  description?: ReactNode
  icon?: ReactNode
  title: string
  tone?: 'default' | 'error'
}

function BlockMessage({
  action,
  className,
  description,
  icon,
  title,
  tone = 'default',
}: BlockMessageProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-6 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(
            'flex size-10 items-center justify-center rounded-full [&_svg]:size-5',
            tone === 'error'
              ? 'bg-destructive/10 text-destructive'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {icon}
        </span>
      )}
      <div className='flex max-w-xs flex-col gap-1'>
        <p className='text-sm font-medium'>{title}</p>
        {description && (
          <p className='text-muted-foreground text-sm text-pretty'>{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

type LoadStatus = 'idle' | 'loading' | 'refreshing' | 'success' | 'error'

function useBlockData<T>(load: () => Promise<T>, { keepData = true } = {}) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<unknown>(undefined)
  const [status, setStatus] = useState<LoadStatus>('idle')
  const hasData = useRef(false)
  const loadRef = useRef(load)

  useEffect(() => {
    loadRef.current = load
  }, [load])

  const reload = useCallback(
    async (options: { clear?: boolean } = {}) => {
      const refresh = keepData && hasData.current && !options.clear
      if (options.clear) {
        hasData.current = false
        setData(undefined)
      }
      setStatus(refresh ? 'refreshing' : 'loading')
      setError(undefined)
      try {
        const next = await loadRef.current()
        hasData.current = true
        startTransition(() => {
          setData(next)
          setStatus('success')
        })
      } catch (caught) {
        startTransition(() => {
          setError(caught)
          setStatus('error')
        })
      }
    },
    [keepData],
  )

  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    void reload()
  }, [reload])

  return { data, error, reload, status }
}

export { BlockBusy, BlockBusyIndicator, BlockMessage, BlockReady, BlockStateProvider, BlockStateRows, BlockStateText, Skeleton, SkeletonText, getBlockState, useBlockData, useBlockState };

export type { BlockBusyProps, BlockData, BlockMessageProps, BlockReadyProps, BlockState, BlockStateProps, BlockStateProviderProps, BlockStateRowsProps, BlockStateTextProps, BlockStatus, LoadStatus };

// ---- inlined from registry/components/dashboardblocks/change-amount.tsx ----
interface ChangeAmountProps extends ComponentProps<'span'> {
  /** Positive for a rise, negative for a fall. Zero shows `No change`. */
  change: number
}

function ChangeAmount({ change, children, className, ...props }: ChangeAmountProps) {
  if (change === 0) {
    return (
      <span data-slot='change-amount' className={className} {...props}>
        No change
      </span>
    )
  }

  return (
    <span
      data-slot='change-amount'
      className={cn(
        'inline-flex items-baseline gap-0.5 [&_svg]:size-3.5 [&_svg]:self-center',
        className,
      )}
      {...props}
    >
      {change > 0 ? (
        <ArrowUpIcon
          aria-hidden
        />
      ) : (
        <ArrowDownIcon
          aria-hidden
        />
      )}
      <span className='sr-only'>{change > 0 ? 'Up' : 'Down'} </span>
      {children}
    </span>
  )
}

export { ChangeAmount };
export type { ChangeAmountProps };

// ---- inlined from registry/hooks/use-in-view.tsx ----
interface UseInViewOptions {
  /** From 0 to 1, 1 by default. */
  threshold?: number
  /** @default '0px' */
  rootMargin?: string
}

export function useInView(options: UseInViewOptions = {}) {
  const { rootMargin = '0px', threshold = 1.0 } = options

  const ref = useRef<HTMLElement | null>(null)
  const [isInView, setIsInView] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries.at(-1)
        if (latest) setIsInView(latest.isIntersecting)
      },
      { threshold, rootMargin },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [rootMargin, threshold])

  return {
    isInView,
    ref,
  }
}

// ---- inlined from registry/hooks/use-reveal.tsx ----
/** `revealed` turns true the frame after the element scrolls into view, so a bar can animate from zero; it starts true when `animated` is off. */
function useReveal<T extends HTMLElement = HTMLDivElement>(animated: boolean) {
  const { isInView, ref } = useInView({ threshold: 0.3 })
  const [revealed, setRevealed] = useState(!animated)

  useEffect(() => {
    if (!animated || !isInView) return
    const frame = requestAnimationFrame(() => setRevealed(true))
    return () => cancelAnimationFrame(frame)
  }, [animated, isInView])

  return { ref: ref as RefObject<T>, revealed }
}

export { useReveal };

// ---- inlined from registry/components/dashboardblocks/leaderboard.tsx ----
const itemVariants = cva('relative isolate flex items-center rounded-md text-sm', {
  variants: {
    size: {
      default: 'gap-3 px-2 py-1.5',
      lg: 'gap-3 px-2 py-2',
      sm: 'gap-2 px-1.5 py-1',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

const rankVariants = cva(
  'inline-flex shrink-0 items-center justify-center text-xs font-medium tabular-nums',
  {
    variants: {
      variant: {
        badge: 'size-6 rounded-full bg-muted text-foreground',
        plain: 'w-5 text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'plain',
    },
  },
)

const medalStyles: Record<number, string> = {
  1: 'bg-[color-mix(in_oklab,var(--color-chart-2)_35%,transparent)] text-foreground',
  2: 'bg-[color-mix(in_oklab,var(--color-chart-2)_20%,transparent)] text-foreground',
  3: 'bg-[color-mix(in_oklab,var(--color-chart-2)_10%,transparent)] text-foreground',
}

type LeaderboardProps = {
  children: ReactNode
  className?: string
}

type LeaderboardItemProps = {
  children: ReactNode
  className?: string
  size?: VariantProps<typeof itemVariants>['size']
}

interface LeaderboardRankProps extends VariantProps<typeof rankVariants> {
  className?: string
  medal?: boolean
  rank: number
}

type LeaderboardBarProps = {
  animated?: boolean
  className?: string
  delay?: number
  value: number
}

type LeaderboardRankChangeProps = {
  change: number | 'new'
  className?: string
}

function Leaderboard({ children, className }: LeaderboardProps) {
  return <ol className={cn('flex flex-col gap-1', className)}>{children}</ol>
}

function LeaderboardItem({
  children,
  className,
  size = 'default',
}: LeaderboardItemProps) {
  return <li className={cn(itemVariants({ size }), className)}>{children}</li>
}

function LeaderboardRank({
  className,
  medal = false,
  rank,
  variant = 'plain',
}: LeaderboardRankProps) {
  return (
    <span
      className={cn(
        rankVariants({ variant }),
        medal && variant === 'badge' && medalStyles[rank],
        className,
      )}
    >
      <span className='sr-only'>Rank </span>
      {rank}
    </span>
  )
}

function LeaderboardBar({
  animated = true,
  className,
  delay = 0,
  value,
}: LeaderboardBarProps) {
  const { ref, revealed } = useReveal(animated)

  const safeValue = Number.isFinite(value) ? value : 0
  const normalized = Math.min(100, Math.max(0, safeValue))

  return (
    <div
      ref={ref}
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]'
    >
      <div
        className={cn(
          'h-full rounded-[inherit] bg-[color-mix(in_oklab,var(--color-chart-2)_18%,transparent)] transition-[width] duration-1000 ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none',
          className,
        )}
        style={{
          transitionDelay: animated ? `${delay}ms` : undefined,
          width: `${!animated || revealed ? normalized : 0}%`,
        }}
      />
    </div>
  )
}

function LeaderboardLabel({ children, className }: LeaderboardProps) {
  return <div className={cn('min-w-0 flex-1', className)}>{children}</div>
}

function LeaderboardValue({ children, className }: LeaderboardProps) {
  return (
    <div className={cn('shrink-0 text-end font-medium tabular-nums', className)}>
      {children}
    </div>
  )
}

function LeaderboardRankChange({ change, className }: LeaderboardRankChangeProps) {
  if (change === 'new') {
    return (
      <span
        className={cn('text-sm font-medium text-sky-700 dark:text-sky-400', className)}
      >
        New
      </span>
    )
  }

  if (change === 0) {
    return (
      <span
        className={cn(
          'text-sm font-medium whitespace-nowrap text-muted-foreground',
          className,
        )}
      >
        No change
      </span>
    )
  }

  const isUp = change > 0

  return (
    <ChangeAmount
      change={change}
      className={cn(
        'text-sm font-medium whitespace-nowrap tabular-nums',
        isUp
          ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-red-700 dark:text-red-400',
        className,
      )}
    >
      {Math.abs(change)}
      <span className='sr-only'> {Math.abs(change) === 1 ? 'place' : 'places'}</span>
    </ChangeAmount>
  )
}

export { Leaderboard, LeaderboardBar, LeaderboardItem, LeaderboardLabel, LeaderboardRank, LeaderboardRankChange, LeaderboardValue, rankVariants };
export type { LeaderboardBarProps, LeaderboardItemProps, LeaderboardRankChangeProps, LeaderboardRankProps };

// ---- inlined from registry/components/dashboardblocks/details.tsx ----
function Details({ children, className, ...props }: ComponentProps<'span'>) {
  const parts = Children.toArray(children)

  return (
    <span data-slot='details' className={cn(className)} {...props}>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              {' '}
              <span aria-hidden>·</span>
              {' '}
            </>
          )}
          {part}
        </Fragment>
      ))}
    </span>
  )
}

export { Details };

// ---- inlined from registry/components/dashboardblocks/link.tsx ----
type LinkProps = ComponentProps<'a'> & { href: string }

/** A link that takes anchor props with a string `href`, such as Next.js's `Link`. */
type LinkComponent = ComponentType<LinkProps>

const LinkContext = createContext<LinkComponent | 'a'>('a')

const NavigateContext = createContext<((href: string) => void) | undefined>(undefined)

interface LinkProviderProps {
  children: ReactNode
  component: LinkComponent
  /** Opens an in-app href with your router, for links that must not prefetch, such as one a model wrote. Leave out for a full page load. */
  navigate?: (href: string) => void
}

function LinkProvider({ children, component, navigate }: LinkProviderProps) {
  return (
    <LinkContext.Provider value={component}>
      <NavigateContext.Provider value={navigate}>{children}</NavigateContext.Provider>
    </LinkContext.Provider>
  )
}

/** The router's `navigate` from `LinkProvider`, if it has one. */
function useLinkNavigate() {
  return useContext(NavigateContext)
}

/** A primary click with no modifier key, which opens a link in place rather than in a new tab or window. */
function isPlainClick(
  event: Pick<MouseEvent, 'altKey' | 'button' | 'ctrlKey' | 'metaKey' | 'shiftKey'>,
) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

function Link({ children, href, ...props }: Omit<LinkProps, 'href'> & { href?: string }) {
  const Component = useContext(LinkContext)
  if (href === undefined) return <a {...props}>{children}</a>
  // Not JSX: eslint-plugin-react-hooks reads a component from context as one created during render (static-components), though it's the same one on every render.
  return createElement(Component, { href, ...props }, children)
}

export { isPlainClick, Link, LinkProvider, useLinkNavigate };

export type { LinkComponent, LinkProps, LinkProviderProps };

// ---- inlined from registry/lib/dashboardblocks/format.ts ----
const LOCALE = 'en-US'
const MINUS = '−'

const cache = new Map<string, Intl.NumberFormat>()

function numberFormat(options: Intl.NumberFormatOptions) {
  const key = JSON.stringify(options)
  let format = cache.get(key)
  if (!format) {
    format = new Intl.NumberFormat(LOCALE, options)
    cache.set(key, format)
  }
  return format
}

interface FormatOptions {
  /** @default 1 */
  maximumFractionDigits?: number
  /** @default 0 */
  minimumFractionDigits?: number
}

function formatNumber(value: number, options: FormatOptions = {}) {
  return numberFormat({ maximumFractionDigits: 1, ...options }).format(value)
}

/** A whole count, such as a balance of credits, with a real minus below 0: `−1,250`. */
function formatCount(value: number) {
  const rounded = Math.round(value)
  const text = numberFormat({ maximumFractionDigits: 0 }).format(Math.abs(rounded))
  return rounded < 0 ? `${MINUS}${text}` : text
}

function formatCompact(value: number) {
  return numberFormat({ maximumFractionDigits: 1, notation: 'compact' }).format(value)
}

/**
 * How many decimals a money metric shows. It's chosen for the metric, never for the value, so a column never mixes `$49.00` with `$2,240`.
 * - `whole`: `$48,290`, for totals, MRR and KPIs.
 * - `exact`: the currency's minor units, `$49.00` (`¥4,900`), for an amount someone pays, is owed or is charged: invoices, payments, prices, line items.
 * - `fine`: `exact`, with amounts under one unit to two significant digits (`$0.42`, `$0.0042`), for per-request costs.
 */
type CurrencyPrecision = 'whole' | 'exact' | 'fine'

interface CurrencyOptions {
  /** `$48K` instead of `$48,290`. */
  compact?: boolean
  /** Rounds a compact amount to this many significant digits, `3` for `$3.58M` and `$437K`, in place of one decimal. */
  significant?: number
  /** @default 'USD' */
  currency?: string
  /** @default 'whole' */
  precision?: CurrencyPrecision
}

function getCurrencyDigits(currency = 'USD') {
  return (
    numberFormat({ currency, style: 'currency' }).resolvedOptions()
      .maximumFractionDigits ?? 2
  )
}

/** A money value in the currency's smallest unit, rounded half away from zero: $1.005 is 101 cents. */
function toMinorUnits(value: number, currency = 'USD') {
  const scale = 10 ** getCurrencyDigits(currency)
  // The epsilon keeps 1.005 from rounding down because it's stored as 1.00499…
  return Math.sign(value) * Math.round(Math.abs(value) * scale + 1e-6)
}

/** The symbol written before an amount: `$` for USD, `€` for EUR, `£` for GBP. */
function getCurrencySymbol(currency = 'USD') {
  return (
    numberFormat({ currency, currencyDisplay: 'narrowSymbol', style: 'currency' })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value ?? currency
  )
}

function currencyDigits(value: number, currency: string, precision: CurrencyPrecision) {
  if (precision === 'whole') return 0
  const digits = getCurrencyDigits(currency)
  const rounded = Math.abs(Number(value.toPrecision(2)))
  if (precision === 'exact' || rounded === 0 || rounded >= 1) return digits
  return Math.max(digits, 1 - Math.floor(Math.log10(rounded)))
}

function formatCurrency(value: number, options: CurrencyOptions = {}) {
  const { compact = false, currency = 'USD', precision = 'whole', significant } = options
  if (compact) {
    return numberFormat({
      currency,
      notation: 'compact',
      style: 'currency',
      ...(significant
        ? { maximumSignificantDigits: significant }
        : { maximumFractionDigits: 1, minimumFractionDigits: 0 }),
    }).format(value)
  }
  const digits = currencyDigits(value, currency, precision)
  return numberFormat({
    currency,
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    style: 'currency',
  }).format(value)
}

const ordinalRules = new Intl.PluralRules(LOCALE, { type: 'ordinal' })
const ordinalSuffixes: Record<Intl.LDMLPluralRule, string> = {
  few: 'rd',
  many: 'th',
  one: 'st',
  other: 'th',
  two: 'nd',
  zero: 'th',
}

/** `1st`, `2nd`, `23rd`. */
function formatOrdinal(value: number) {
  return `${formatNumber(value, { maximumFractionDigits: 0 })}${ordinalSuffixes[ordinalRules.select(value)]}`
}

const listFormat = new Intl.ListFormat(LOCALE, { style: 'long', type: 'conjunction' })
const orListFormat = new Intl.ListFormat(LOCALE, { style: 'long', type: 'disjunction' })

/** `Ada`, `Ada and Lin`, `Ada, Lin, and Sam`. */
/** Joins with "and", or with "or" for choices: `formatList(['Germany', 'France'], 'or')`. */
function formatList(items: string[], joiner: 'and' | 'or' = 'and') {
  return (joiner === 'or' ? orListFormat : listFormat).format(items)
}

/** Takes a ratio: `0.125` is `12.5%`. */
function formatPercent(ratio: number, options: FormatOptions = {}) {
  return numberFormat({ maximumFractionDigits: 1, style: 'percent', ...options }).format(
    ratio,
  )
}

/** One part's share of a whole: `<0.1%` for a sliver, and a second decimal between 99% and 100%, where `99.5%` can't tell `99.46%` from `99.54%`. */
function formatShare(ratio: number) {
  if (ratio > 0 && ratio < 0.001) return `<${formatPercent(0.001)}`
  return formatPercent(ratio, {
    maximumFractionDigits: ratio > 0.99 && ratio < 1 ? 2 : 1,
  })
}

/** A difference with its sign, written with a real minus: `+12`, `−3.5`, `0`. */
function formatSigned(value: number, format: (value: number) => string = formatNumber) {
  if (value === 0) return format(0)
  return `${value > 0 ? '+' : MINUS}${format(Math.abs(value))}`
}

/** Percentage points: `1.2 pts`, `1 pt`. */
function formatPoints(value: number, options: FormatOptions = {}) {
  const text = formatNumber(value, options)
  return `${text} ${Math.abs(value) === 1 ? 'pt' : 'pts'}`
}

const dateCache = new Map<string, Intl.DateTimeFormat>()

function dateFormat(options: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify(options)
  let format = dateCache.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(LOCALE, options)
    dateCache.set(key, format)
  }
  return format
}

/** An instant (a `Date`, a timestamp in milliseconds or an ISO string), or a `YYYY-MM-DD` calendar day. */
type DateInput = Date | number | string

const isCalendarDay = (date: DateInput): date is string =>
  typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)

/** A `YYYY-MM-DD` string is that calendar day, at midnight UTC; any other date string is an instant. */
function toDate(date: DateInput) {
  if (date instanceof Date) return date
  if (typeof date === 'number') return new Date(date)
  return new Date(isCalendarDay(date) ? `${date}T00:00:00Z` : date)
}

interface ZonedParts {
  day: number
  hour: number
  minute: number
  /** 1 to 12. */
  month: number
  second: number
  year: number
}

/** The wall-clock reading of an instant in `timeZone`, for date math. A `YYYY-MM-DD` string is that day in every zone. */
function zonedParts(date: DateInput, timeZone: string): ZonedParts {
  const parts = dateFormat({
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    minute: 'numeric',
    month: 'numeric',
    second: 'numeric',
    timeZone: isCalendarDay(date) ? 'UTC' : timeZone,
    year: 'numeric',
  }).formatToParts(toDate(date))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((candidate) => candidate.type === type)?.value)
  return {
    day: part('day'),
    hour: part('hour'),
    minute: part('minute'),
    month: part('month'),
    second: part('second'),
    year: part('year'),
  }
}

const pad = (value: number) => String(value).padStart(2, '0')

/** The `YYYY-MM-DD` day an instant falls on in `timeZone`. */
function dayIn(date: DateInput, timeZone: string) {
  const { day, month, year } = zonedParts(date, timeZone)
  return `${year}-${pad(month)}-${pad(day)}`
}

/** The canonical IANA name for `timeZone` (`America/New_York`), or `null` when this runtime doesn't know it. Without one, the runtime's own zone. */
function resolveTimeZone(timeZone?: string) {
  try {
    return dateFormat(timeZone === undefined ? {} : { timeZone }).resolvedOptions()
      .timeZone
  } catch {
    return null
  }
}

type HourCycle = 'h12' | 'h23'

/**
 * The clock `locale` reads: `h23` for 15:42, `h12` for 3:42 PM. Without one, the runtime's own
 * locale, which differs between a server and a browser: read it after hydration.
 */
function resolveHourCycle(locale?: string): HourCycle {
  const cycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
    .hourCycle
  return cycle === 'h11' || cycle === 'h12' ? 'h12' : 'h23'
}

/** Whether `timeZone` is an IANA name this runtime knows, such as `Europe/London`. */
function isTimeZone(timeZone: string) {
  return resolveTimeZone(timeZone) !== null
}

/** The zone's offset from GMT at `date`: `GMT-5`, `GMT+5:30`, `GMT`. */
function formatTimeZoneOffset(date: DateInput, timeZone: string) {
  const offset = dateFormat({ timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(toDate(date))
    .find((part) => part.type === 'timeZoneName')?.value
  // ICU 78 (Node 26, Chrome 153) writes a zero offset as `GMT+0`, earlier versions as `GMT`.
  return !offset || offset === 'GMT+0' ? 'GMT' : offset
}

/** `Dec 14` in `now`'s year, `Dec 14, 2026` in another or without `now`. An instant is read in `timeZone`; a `YYYY-MM-DD` string is that day. */
function formatDay(date: DateInput, now?: DateInput, timeZone = 'UTC') {
  const zone = isCalendarDay(date) ? 'UTC' : timeZone
  const year = (value: DateInput) => dayIn(toDate(value), zone).slice(0, 4)
  const sameYear = now !== undefined && year(date) === year(now)
  return formatDate(date, sameYear ? 'day' : 'date', zone)
}

const DATE_STYLES = {
  /** `15:42:07`, a 24-hour clock with seconds, for logs, traces and audit trails. */
  clock: { hour: '2-digit', hourCycle: 'h23', minute: '2-digit', second: '2-digit' },
  /** `15:42:07 UTC` */
  'clock-zone': {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  },
  /** `Dec 14, 2026` */
  date: { day: 'numeric', month: 'short', year: 'numeric' },
  /** `Dec 14, 2026, 15:42:07 UTC`, an event in a log someone may compare with another system's. */
  'date-clock-zone': {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
    second: '2-digit',
    timeZoneName: 'short',
    year: 'numeric',
  },
  /** `Dec 14, 2026, 3:42 PM` */
  'date-time': {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    year: 'numeric',
  },
  /** `Dec 14` */
  day: { day: 'numeric', month: 'short' },
  /** `Dec 14, 15:42`, a log line from another day. */
  'day-clock': {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
  },
  /** `Dec 14, 3:42 PM` */
  'day-time': { day: 'numeric', hour: 'numeric', minute: '2-digit', month: 'short' },
  /** `3 PM`, an hour of the day on its own, such as a bar in a chart of the day's hours. */
  hour: { hour: 'numeric' },
  /** `Oct` */
  month: { month: 'short' },
  /** `October` */
  'month-long': { month: 'long' },
  /** `October 2026` */
  'month-long-year': { month: 'long', year: 'numeric' },
  /** `Oct 2026` */
  'month-year': { month: 'short', year: 'numeric' },
  /** `3:42 PM` */
  time: { hour: 'numeric', minute: '2-digit' },
  /** `15:42`, for someone who reads a 24-hour clock. */
  'time-24': { hour: '2-digit', hourCycle: 'h23', minute: '2-digit' },
  /** `15:42 UTC`, an incident or a log line read across zones. */
  'time-24-zone': {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    timeZoneName: 'short',
  },
  /** `3:42 PM UTC` */
  'time-zone': { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' },
  /** `Mon` */
  weekday: { weekday: 'short' },
  /** `Mon, Dec 14` */
  'weekday-day': { day: 'numeric', month: 'short', weekday: 'short' },
  /** `Mon, 3:42 PM`, a time later this week. */
  'weekday-time': { hour: 'numeric', minute: '2-digit', weekday: 'short' },
  /** `Mon, Dec 14, 2026` */
  'weekday-date': { day: 'numeric', month: 'short', weekday: 'short', year: 'numeric' },
  /** `Mon, Dec 14, 3:42 PM` */
  'weekday-day-time': {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    weekday: 'short',
  },
  /** `Mon, Dec 14, 3:42 PM UTC`, a handover or a deadline people in other zones read. */
  'weekday-day-time-zone': {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    timeZoneName: 'short',
    weekday: 'short',
  },
  /** `Dec 14, 15:42 UTC` */
  'day-clock-zone': {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
    timeZoneName: 'short',
  },
  /** `Monday` */
  'weekday-long': { weekday: 'long' },
  /** `Monday, Dec 14` */
  'weekday-long-day': { day: 'numeric', month: 'short', weekday: 'long' },
  /** `M` */
  'weekday-narrow': { weekday: 'narrow' },
  /** `2026` */
  year: { year: 'numeric' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

type DateStyle = keyof typeof DATE_STYLES

/** Writes a date in one of the library's styles, read in `timeZone`. A `YYYY-MM-DD` string is that day in any zone. */
function formatDate(date: DateInput, style: DateStyle, timeZone = 'UTC') {
  return (
    dateFormat({
      ...DATE_STYLES[style],
      timeZone: isCalendarDay(date) ? 'UTC' : timeZone,
    })
      .format(toDate(date))
      // Some ICU versions put a narrow no-break space before AM and PM; the server's and the browser's text must match.
      .replace(/\u202f/g, ' ')
  )
}

interface DateRangeOptions {
  /** `' to '` in a sentence. @default ' – ' */
  joiner?: string
  /** @default 'UTC' */
  timeZone?: string
  /** Ends a range within one year with it too: `Mar 3 – 9, 2026`. */
  year?: boolean
}

/** `Mar 3 – 9`, `Mar 28 – Apr 3`, `Dec 28, 2025 – Jan 3, 2026`. */
function formatDateRange(
  { end, start }: { end: Date; start: Date },
  { joiner = ' – ', timeZone = 'UTC', year = false }: DateRangeOptions = {},
) {
  const from = zonedParts(start, timeZone)
  const to = zonedParts(end, timeZone)
  if (from.year !== to.year) {
    return `${formatDate(start, 'date', timeZone)}${joiner}${formatDate(end, 'date', timeZone)}`
  }
  const first = formatDate(start, 'day', timeZone)
  const range =
    from.month !== to.month
      ? `${first}${joiner}${formatDate(end, 'day', timeZone)}`
      : from.day !== to.day
        ? `${first}${joiner}${to.day}`
        : first
  return year ? `${range}, ${to.year}` : range
}

/** Two times of day joined by an en dash, such as `16:00 – 17:00`, each in `style`. */
function formatTimeRange(
  { end, start }: { end: DateInput; start: DateInput },
  style: 'time' | 'time-24',
  timeZone = 'UTC',
) {
  return `${formatDate(start, style, timeZone)} – ${formatDate(end, style, timeZone)}`
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const relativeCache = new Map<string, Intl.RelativeTimeFormat>()

function relativeFormat(style: Intl.RelativeTimeFormatStyle) {
  let format = relativeCache.get(style)
  if (!format) {
    format = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto', style })
    relativeCache.set(style, format)
  }
  return format
}

/** Calendar days from `now` to `date` in `timeZone`: `-1` is yesterday. A `YYYY-MM-DD` string is that day wherever the reader is. */
function daysBetween(now: DateInput, date: DateInput, timeZone: string) {
  return Math.round(
    (Date.parse(dayIn(date, timeZone)) - Date.parse(dayIn(now, timeZone))) / DAY,
  )
}

/** A count of calendar days from today: `today`, `tomorrow`, `in 12 days`, `3 days ago`. */
function formatRelativeDays(days: number, style: Intl.RelativeTimeFormatStyle = 'long') {
  return relativeFormat(style).format(days, 'day')
}

/** A heading for a day of a list or an agenda: `Today`, `Yesterday`, `Tomorrow`, then `Monday, Dec 14`. */
function formatDayHeading(date: DateInput, now: Date, timeZone = 'UTC') {
  const days = daysBetween(now, toDate(date), isCalendarDay(date) ? 'UTC' : timeZone)
  if (days === 0) return 'Today'
  if (days === -1) return 'Yesterday'
  if (days === 1) return 'Tomorrow'
  return formatDate(date, 'weekday-long-day', timeZone)
}

/**
 * When something starts again, to follow "resets": `at 4:00 PM` today, `Wednesday at 1:00 PM` in
 * the next six days, then `Nov 13 at 1:00 PM`, where a weekday would read as today.
 * Pass a fixed `now`, so the server and the browser write the same text.
 */
function formatResetTime(date: DateInput, now: Date, timeZone = 'UTC') {
  const time = formatDate(date, 'time', timeZone)
  const days = daysBetween(now, date, timeZone)
  if (days <= 0) return `at ${time}`
  const day = formatDate(date, days < 7 ? 'weekday-long' : 'day', timeZone)
  return `${day} at ${time}`
}

interface RelativeTimeOptions {
  /** Counts the last minute in seconds, `12 sec. ago`, for something that updates live, such as when data last arrived. `just now` stays for the first 5. */
  seconds?: boolean
  /** @default 'short' */
  style?: Intl.RelativeTimeFormatStyle
  /** @default 'UTC' */
  timeZone?: string
}

/**
 * How long ago or how soon, past or future: `just now`, `5 min. ago`, `in 3 hr.`, `3:42 PM` earlier today, `yesterday`, `in 3 days`, then the day (`Oct 6`).
 * Pass a fixed `now`, so the server and the browser write the same text.
 */
function formatRelativeTime(
  date: DateInput,
  now: Date,
  { seconds = false, style = 'short', timeZone = 'UTC' }: RelativeTimeOptions = {},
) {
  const instant = toDate(date)
  const difference = instant.getTime() - now.getTime()
  const sign = difference < 0 ? -1 : 1
  const elapsed = Math.abs(difference)
  const format = relativeFormat(style)
  if (seconds && difference <= 0 && elapsed >= 5000 && elapsed < MINUTE)
    return format.format(-Math.floor(elapsed / 1000), 'second')
  if (elapsed < MINUTE) return difference <= 0 ? 'just now' : format.format(1, 'minute')
  if (elapsed < HOUR) return format.format(sign * Math.floor(elapsed / MINUTE), 'minute')
  if (elapsed < 12 * HOUR) return format.format(sign * Math.floor(elapsed / HOUR), 'hour')
  const days = daysBetween(now, instant, timeZone)
  if (days === 0) return formatDate(instant, 'time', timeZone)
  if (Math.abs(days) < 7) return format.format(days, 'day')
  return formatDay(instant, now, timeZone)
}

interface DurationOptions {
  /** `minute` drops the seconds, for time tracked on work: `2 h 59 min`, `0 min`. @default 'millisecond' */
  smallest?: 'millisecond' | 'minute'
  /** `rough` gives one unit up to days, with one decimal under 10, for a typical wait such as a median: `6 min`, `4.5 h`, `1.8 days`. @default 'exact' */
  style?: 'exact' | 'rough'
}

function roughDuration(ms: number) {
  const units: [number, string, string][] = [
    [86_400_000, 'day', 'days'],
    [3_600_000, 'h', 'h'],
    [60_000, 'min', 'min'],
    [1000, 's', 's'],
  ]
  const [size, one, many] = units.find(([size]) => ms >= size) ?? units[units.length - 1]
  const amount = ms / size
  const value = amount < 10 ? Math.floor(amount * 10) / 10 : Math.floor(amount)
  return `${value}\u00a0${value === 1 ? one : many}`
}

/** A length of time from milliseconds, for thinking, tool calls and runs: `640 ms`, `4.2 s`, `2 min 5 s`, `1 h 20 min`; or roughly, `1.8 days`. */
function formatDuration(
  ms: number,
  { smallest = 'millisecond', style = 'exact' }: DurationOptions = {},
) {
  if (style === 'rough') return roughDuration(ms)
  const unit = (value: number, name: string) => `${value}\u00a0${name}`
  if (smallest === 'minute' && ms < 60_000) return unit(0, 'min')
  if (ms < 1000) return unit(Math.floor(ms), 'ms')
  if (ms < 10_000) return unit(Math.floor(ms / 100) / 10, 's')
  const seconds = Math.floor(ms / 1000)
  if (seconds < 60) return unit(seconds, 's')
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    const rest = smallest === 'minute' ? 0 : seconds % 60
    return rest ? `${unit(minutes, 'min')} ${unit(rest, 's')}` : unit(minutes, 'min')
  }
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${unit(hours, 'h')} ${unit(rest, 'min')}` : unit(hours, 'h')
}

/** A running timer from milliseconds, hours first: `0:04:09`, `2:59:58`, `12:00:00`. */
function formatTimer(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(seconds / 3600)
  return `${hours}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`
}

/** Time left on a countdown, rounded up to the second so it reaches `0:00` only when the time is up: `4:12`, `0:09`, `1:04:09`. */
function formatCountdown(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const rest = pad(seconds % 60)
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`
}

/** Joins the parts that are set with ` · `. */
function joinDetails(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' · ')
}

export { formatCount, dayIn, daysBetween, formatCompact, formatCountdown, formatCurrency, formatDate, formatDateRange, formatDay, formatDayHeading, formatDuration, formatList, formatNumber, formatOrdinal, formatPercent, formatShare, formatPoints, formatRelativeDays, formatRelativeTime, formatResetTime, formatSigned, formatTimeRange, formatTimer, formatTimeZoneOffset, getCurrencyDigits, getCurrencySymbol, isTimeZone, joinDetails, resolveHourCycle, resolveTimeZone, toMinorUnits, zonedParts };

export type { CurrencyOptions, DateRangeOptions, CurrencyPrecision, DateInput, DateStyle, DurationOptions, FormatOptions, HourCycle, RelativeTimeOptions, ZonedParts };

// ---- inlined from registry/components/dashboardblocks/table.tsx ----
/* oxlint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role -- explicit roles keep the table's semantics when a class changes its display */



type DataTableDensity = 'default' | 'compact'

interface DataTableProps extends ComponentProps<'table'> {
  /** Read by screen readers only, and names the table's scrolling region. */
  caption?: ReactNode
  /** `'compact'` fits a small table inside a headline block: rows `py-2.5`, no fixed row height. @default 'default' */
  density?: DataTableDensity
  /** `false` leaves out the scrolling wrapper, for a parent that scrolls the table itself (a virtual list). @default true */
  scroll?: boolean
}

function useOverflows() {
  const ref = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)

  useEffect(() => {
    const container = ref.current
    if (!container) return
    const observer = new ResizeObserver(() => {
      container.style.setProperty(
        '--data-table-visible-width',
        `${container.clientWidth}px`,
      )
      setOverflows(container.scrollWidth > container.clientWidth)
    })
    observer.observe(container)
    if (container.firstElementChild) observer.observe(container.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return [ref, overflows] as const
}

function DataTable({
  caption,
  children,
  className,
  density = 'default',
  scroll = true,
  ...props
}: DataTableProps) {
  const captionId = useId()
  const [containerRef, overflows] = useOverflows()

  const table = (
    <table
      role='table'
      data-slot='data-table'
      className={cn(
        'w-full border-collapse text-sm',
        density === 'compact' &&
          '[--data-table-cell-height:auto] [--data-table-cell-py:0.625rem] [--data-table-head-height:2rem]',
        className,
      )}
      {...props}
    >
      {caption && (
        <caption id={captionId} className='sr-only'>
          {caption}
        </caption>
      )}
      {children}
    </table>
  )

  if (!scroll) return table

  return (
    <div
      ref={containerRef}
      data-slot='data-table-container'
      role={overflows && caption ? 'region' : undefined}
      aria-labelledby={overflows && caption ? captionId : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than its box scrolls, and keyboard users need to reach the columns that don't fit
      tabIndex={overflows ? 0 : undefined}
      className='focus-visible:ring-ring/50 relative isolate w-full overflow-x-auto outline-none [scrollbar-width:thin] focus-visible:ring-3 focus-visible:ring-inset'
    >
      {table}
    </div>
  )
}

function DataTableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead role='rowgroup' className={cn('border-b', className)} {...props} />
}

function DataTableBody(props: ComponentProps<'tbody'>) {
  return <tbody role='rowgroup' {...props} />
}

function DataTableFooter({ className, ...props }: ComponentProps<'tfoot'>) {
  return (
    <tfoot role='rowgroup' className={cn('border-t font-medium', className)} {...props} />
  )
}

interface DataTableRowProps extends ComponentProps<'tr'> {
  highlighted?: boolean
}

const OPEN_ITEM =
  'data-open:bg-muted/50 data-open:relative data-open:before:absolute data-open:before:inset-y-0 data-open:before:start-0 data-open:before:w-0.5 data-open:before:bg-foreground'

// A table row can't hold a positioned ::before, which the browser lays out as a cell.
const OPEN_ROW =
  'data-open:bg-muted/50 data-open:[&>:first-child]:shadow-[inset_2px_0_0_var(--color-foreground)] rtl:data-open:[&>:first-child]:shadow-[inset_-2px_0_0_var(--color-foreground)]'

const ROW_HOST =
  'has-data-[slot=data-table-row-trigger]:not-data-highlighted:not-data-open:hover:bg-muted/50 has-data-[slot=data-table-row-trigger]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox],[role=radiogroup]):not([data-slot=data-table-row-trigger])]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox],[role=radiogroup]):not([data-slot=data-table-row-trigger])]:z-10 transition-colors'

function DataTableRow({ className, highlighted, ...props }: DataTableRowProps) {
  return (
    <tr
      role='row'
      data-highlighted={highlighted || undefined}
      className={cn(
        'group/data-table-row data-[state=selected]:bg-muted/50 data-highlighted:bg-muted border-b last:border-b-0',
        ROW_HOST,
        OPEN_ROW,
        className,
      )}
      {...props}
    />
  )
}

/** A list row that a `DataTableRowLink` or `DataTableRowTrigger` inside it opens as a whole. A row someone ticked takes `data-state='selected'`, as a table row does. */
function DataTableListItem({ className, ...props }: ComponentProps<'li'>) {
  return (
    <li
      data-slot='data-table-list-item'
      className={cn(
        'data-[state=selected]:bg-muted/50 px-[var(--data-table-inset,0.75rem)]',
        ROW_HOST,
        OPEN_ITEM,
        className,
      )}
      {...props}
    />
  )
}

const ROW_TRIGGER =
  'focus-visible:after:ring-ring/50 block max-w-full cursor-pointer text-start font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-inset'

interface RowTriggerOptions {
  /**
   * Cuts a long name with an ellipsis. Pass `false` to let it wrap.
   * @default true
   */
  truncate?: boolean
}

/** Makes the whole row open what this button opens. Other controls in the row stay above it. */
function DataTableRowTrigger({
  className,
  truncate = true,
  ...props
}: ComponentProps<'button'> & RowTriggerOptions) {
  return (
    <button
      data-slot='data-table-row-trigger'
      type='button'
      className={cn(ROW_TRIGGER, truncate && 'truncate', className)}
      {...props}
    />
  )
}

/** Makes the whole row go where this link goes. Other controls in the row stay above it. */
function DataTableRowLink({
  className,
  truncate = true,
  ...props
}: LinkProps & RowTriggerOptions) {
  return (
    <Link
      data-slot='data-table-row-trigger'
      className={cn(ROW_TRIGGER, truncate && 'truncate', className)}
      {...props}
    />
  )
}

type Align = 'start' | 'center' | 'end'

const EDGES =
  'first:ps-[var(--data-table-inset,0.75rem)] last:pe-[var(--data-table-inset,0.75rem)]'

const STICKY =
  'sticky start-0 z-10 bg-[var(--data-table-surface,var(--color-background))] transition-colors group-data-highlighted/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-data-[state=selected]/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-has-data-[slot=data-table-row-trigger]/data-table-row:group-hover/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))]'

const ALIGN: Record<Align, string> = {
  center: 'text-center',
  end: 'text-end',
  start: 'text-start',
}

interface DataTableHeadProps extends Omit<ComponentProps<'th'>, 'align'> {
  /** @default 'start' */
  align?: Align
  /** Keeps the column in view while the table scrolls sideways. */
  sticky?: boolean
}

function DataTableHead({
  align = 'start',
  className,
  sticky = false,
  ...props
}: DataTableHeadProps) {
  return (
    <th
      role='columnheader'
      scope='col'
      className={cn(
        'text-muted-foreground h-[var(--data-table-head-height,2.5rem)] px-3 align-middle text-xs font-medium whitespace-nowrap',
        EDGES,
        ALIGN[align],
        sticky && STICKY,
        className,
      )}
      {...props}
    />
  )
}

interface DataTableCellProps extends Omit<ComponentProps<'td'>, 'align'> {
  /** @default 'start' */
  align?: Align
  primary?: boolean
  /** Cuts long text with an ellipsis and gives the column the room the others leave. */
  truncate?: boolean
}

function cellClassName({
  align = 'start',
  primary = false,
  truncate = false,
}: Pick<DataTableCellProps, 'align' | 'primary' | 'truncate'>) {
  return cn(
    'h-[var(--data-table-cell-height,3rem)] px-3 py-[var(--data-table-cell-py,0.5rem)] align-middle',
    EDGES,
    ALIGN[align],
    align === 'end' && 'whitespace-nowrap tabular-nums',
    truncate && 'w-full max-w-0 min-w-32 truncate',
    primary && 'font-medium',
  )
}

function DataTableCell({
  align,
  className,
  primary,
  truncate,
  ...props
}: DataTableCellProps) {
  return (
    <td
      role='cell'
      className={cn(cellClassName({ align, primary, truncate }), className)}
      {...props}
    />
  )
}

interface DataTableRowHeadProps extends Omit<ComponentProps<'th'>, 'align' | 'scope'> {
  /** @default 'start' */
  align?: Align
  primary?: boolean
  /** Keeps the column in view while the table scrolls sideways. */
  sticky?: boolean
  /** Cuts long text with an ellipsis and gives the column the room the others leave. */
  truncate?: boolean
}

function DataTableRowHead({
  align,
  className,
  primary,
  sticky = false,
  truncate,
  ...props
}: DataTableRowHeadProps) {
  return (
    <th
      role='rowheader'
      scope='row'
      className={cn(
        'font-normal',
        cellClassName({ align, primary, truncate }),
        sticky && STICKY,
        className,
      )}
      {...props}
    />
  )
}

interface DataTableGroupHeadProps extends Omit<ComponentProps<'th'>, 'scope'> {
  colSpan: number
}

/** Goes in the first row of the `DataTableBody` whose rows it names. */
function DataTableGroupHead({ children, className, ...props }: DataTableGroupHeadProps) {
  return (
    <th
      role='rowheader'
      scope='rowgroup'
      className={cn(
        'text-muted-foreground px-3 pt-4 pb-1.5 text-start text-xs font-medium',
        EDGES,
        className,
      )}
      {...props}
    >
      <span className='sticky start-[var(--data-table-inset,0.75rem)]'>{children}</span>
    </th>
  )
}

interface DataTableSpacerRowProps {
  colSpan: number
  /** The height, in pixels, of the rows a virtual list leaves out. */
  height: number
}

function DataTableSpacerRow({ colSpan, height }: DataTableSpacerRowProps) {
  return (
    <tr aria-hidden>
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- an empty, hidden cell that holds the height of rows not rendered */}
      <td colSpan={colSpan} style={{ height }} className='p-0' />
    </tr>
  )
}

/**
 * Holds what spans a whole row (a message, a panel opened under a row) to the table's visible
 * width, so it stays in view and wraps there while the table scrolls sideways.
 */
function DataTableInView({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='data-table-in-view'
      className={cn(
        'sticky start-[var(--data-table-inset,0.75rem)] w-[calc(var(--data-table-visible-width,100%)_-_2*var(--data-table-inset,0.75rem))]',
        className,
      )}
      {...props}
    />
  )
}

interface DataTableStateRowsProps {
  colSpan: number
  /** Sketches one cell per column while loading, aligned as listed, the first being the row's name, so the rows keep the loaded rows' columns. */
  columns?: ('start' | 'end')[]
  /** Sketches a smaller second line under the name, for rows whose name has a detail line under it. */
  detail?: boolean
  /** What the empty row says, such as `Nobody matches these conditions.` */
  emptyMessage?: string
  /** How many rows to sketch while loading. @default 5 */
  rows?: number
}

function DataTableStateRows({
  colSpan,
  columns,
  detail = false,
  emptyMessage,
  rows = 5,
}: DataTableStateRowsProps) {
  const state = useBlockState()
  if (!state) return null

  if (state !== 'loading') {
    return (
      <DataTableRow>
        <DataTableCell colSpan={colSpan}>
          <DataTableInView>
            <BlockStateText emptyMessage={emptyMessage} />
          </DataTableInView>
        </DataTableCell>
      </DataTableRow>
    )
  }

  if (columns) {
    return Array.from({ length: rows }, (_, index) => (
      <DataTableRow key={index} aria-hidden={index > 0 || undefined}>
        {columns.map((align, column) =>
          column === 0 ? (
            <DataTableCell key={column}>
              <span className='flex flex-col'>
                {index === 0 && <span className='sr-only'>Loading</span>}
                <span className='text-sm'>
                  <SkeletonText className='w-32' />
                </span>
                {detail && (
                  <span className='text-xs'>
                    <SkeletonText className='w-24' />
                  </span>
                )}
              </span>
            </DataTableCell>
          ) : (
            <DataTableCell key={column} align={align}>
              <SkeletonText className='w-14' />
            </DataTableCell>
          ),
        )}
      </DataTableRow>
    ))
  }

  return Array.from({ length: rows }, (_, index) => (
    <DataTableRow key={index} aria-hidden={index > 0 || undefined}>
      <DataTableCell colSpan={colSpan}>
        <span className='flex w-full items-center gap-4'>
          {index === 0 && <span className='sr-only'>Loading</span>}
          <SkeletonText className='w-1/4' />
          <SkeletonText className='ms-auto w-16' />
          <SkeletonText className='w-16' />
        </span>
      </DataTableCell>
    </DataTableRow>
  ))
}

interface DataTablePagerProps {
  /** Controls before Previous and Next, such as a page size menu. */
  children?: ReactNode
  className?: string
  /** A fact after the range on the same line, such as `3 selected`. */
  detail?: ReactNode
  /** The first row on the page, counted from 1. */
  from: number
  onNext: () => void
  onPrevious: () => void
  /** The last row on the page. */
  to: number
  total: number
}

function DataTablePager({
  children,
  className,
  detail,
  from,
  onNext,
  onPrevious,
  to,
  total,
}: DataTablePagerProps) {
  const state = useBlockState()
  const previousRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const pressed = useRef<HTMLButtonElement | null>(null)
  const loading = state === 'loading'
  const canPrevious = !loading && from > 1
  const canNext = !loading && to < total

  useEffect(() => {
    const button = pressed.current
    if (!button || loading) return
    pressed.current = null
    if (!button.disabled) {
      if (document.activeElement !== button) button.focus()
      return
    }
    const other = button === previousRef.current ? nextRef.current : previousRef.current
    other?.focus()
  })

  if (state === 'empty' || state === 'error') return null

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-x-4 gap-y-2',
        className,
      )}
    >
      <p
        className='text-muted-foreground text-xs whitespace-nowrap tabular-nums'
        aria-live='polite'
      >
        {loading ? (
          <SkeletonText className='w-24' />
        ) : (
          <Details>
            {`${formatNumber(total === 0 ? 0 : from)}–${formatNumber(to)} of ${formatNumber(total)}`}
            {detail}
          </Details>
        )}
      </p>
      <div className='flex flex-wrap items-center gap-2'>
        {children}
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            ref={previousRef}
            disabled={!canPrevious}
            onClick={() => {
              pressed.current = previousRef.current
              onPrevious()
            }}
          >
            <ChevronLeftIcon
              data-icon='inline-start'
            />
            Previous
          </Button>
          <Button
            variant='outline'
            size='sm'
            ref={nextRef}
            disabled={!canNext}
            onClick={() => {
              pressed.current = nextRef.current
              onNext()
            }}
          >
            Next
            <ChevronRightIcon
              data-icon='inline-end'
            />
          </Button>
        </div>
      </div>
    </div>
  )
}

interface DataTableBarProps {
  className?: string
  /** @default 'var(--color-chart-2)' */
  color?: string
  /** Colours the fill with classes, such as a status tone's, instead of `color`. */
  fillClassName?: string
  max: number
  value: number
}

function DataTableBar({
  className,
  color = 'var(--color-chart-2)',
  fillClassName,
  max,
  value,
}: DataTableBarProps) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  return (
    <span
      aria-hidden
      className={cn(
        'bg-muted block h-1.5 w-full overflow-hidden rounded-full',
        className,
      )}
    >
      <span
        className={cn('block h-full rounded-full', fillClassName)}
        style={{
          backgroundColor: fillClassName ? undefined : color,
          width: `${share * 100}%`,
        }}
      />
    </span>
  )
}

export { DataTable, DataTableBar, DataTableBody, DataTableCell, DataTableFooter, DataTableGroupHead, DataTableHead, DataTableHeader, DataTableInView, DataTableListItem, DataTablePager, DataTableRow, DataTableRowHead, DataTableRowLink, DataTableRowTrigger, DataTableSpacerRow, DataTableStateRows };

export type { DataTableBarProps, DataTableCellProps, DataTableDensity, DataTableGroupHeadProps, DataTableHeadProps, DataTablePagerProps, DataTableProps, DataTableRowHeadProps, DataTableRowProps, DataTableSpacerRowProps, DataTableStateRowsProps };

interface Product {
  category: string
  /** Places moved since the last period, or `new` for a first entry. */
  change: number | 'new'
  id: number
  name: string
  revenue: number
  unitsSold: number
}

interface Leaderboard4Props extends BlockStateProps {
  currency?: string
  /** Defaults to a sentence about the biggest climber and new entries. */
  description?: string
  /** Names the last period in the sentence, such as `last week`. */
  period?: string
  /** Leave out, or pass none, to show the empty state. */
  products?: Product[]
  title: string
}

const exampleProps: Leaderboard4Props = {
  currency: 'USD',
  period: 'last week',
  products: [
    {
      id: 1,
      name: 'Studio Monitor 27"',
      category: 'Displays',
      revenue: 48_920,
      unitsSold: 112,
      change: 1,
    },
    {
      id: 2,
      name: 'Wireless Headphones',
      category: 'Audio',
      revenue: 41_370,
      unitsSold: 287,
      change: -1,
    },
    {
      id: 3,
      name: 'Ergonomic Chair',
      category: 'Furniture',
      revenue: 36_540,
      unitsSold: 84,
      change: 0,
    },
    {
      id: 4,
      name: 'Mechanical Keyboard',
      category: 'Peripherals',
      revenue: 22_815,
      unitsSold: 169,
      change: 3,
    },
    {
      id: 5,
      name: 'Desk Lamp Pro',
      category: 'Lighting',
      revenue: 14_260,
      unitsSold: 203,
      change: 'new',
    },
    {
      id: 6,
      name: 'Precision Mouse',
      category: 'Peripherals',
      revenue: 9_880,
      unitsSold: 152,
      change: -2,
    },
  ],
  title: 'Top products',
}

function summarize(products: Product[], period: string) {
  const climber = products
    .map((product, index) => ({ ...product, rank: index + 1 }))
    .filter((product) => typeof product.change === 'number' && product.change > 0)
    .sort((a, b) => (b.change as number) - (a.change as number))[0]
  const fresh = products.filter((product) => product.change === 'new')
  const parts = [
    climber &&
      `${climber.name} climbed ${climber.change} ${climber.change === 1 ? 'place' : 'places'} to ${formatOrdinal(climber.rank)}`,
    fresh.length === 1 && `${fresh[0].name} is new`,
    fresh.length > 1 && `${fresh.length} products are new`,
  ].filter(Boolean)
  return parts.length > 0
    ? `${parts.join(' and ')} since ${period}.`
    : `No changes in the ranking since ${period}.`
}

const Leaderboard4 = (props: Leaderboard4Props) => {
  const {
    currency = 'USD',
    period = 'the last period',
    products = [],
    errorMessage,
    status,
    title,
  } = props
  const state = getBlockState(status, products)
  const { description = summarize(products, period) } = props

  return (
    <Card>
      <CardContent>
        <BlockStateProvider errorMessage={errorMessage} state={state}>
          <section className='@container flex flex-col gap-3'>
            <header className='flex flex-col gap-0.5'>
              <h2 className='font-semibold tracking-tight'>{title}</h2>
              <BlockReady className='text-sm'>
                <p className='text-muted-foreground text-sm'>{description}</p>
              </BlockReady>
            </header>
            <DataTable caption={title} className='border-t'>
              <DataTableHeader>
                <DataTableRow>
                  <DataTableHead className='w-10'>#</DataTableHead>
                  <DataTableHead>Product</DataTableHead>
                  <DataTableHead align='end'>Revenue</DataTableHead>
                  <DataTableHead align='end' className='w-20'>
                    Move
                  </DataTableHead>
                </DataTableRow>
              </DataTableHeader>
              <DataTableBody>
                <DataTableStateRows colSpan={4} rows={6} />
                {!state &&
                  products.map((product, index) => (
                    <DataTableRow key={product.id}>
                      <DataTableCell className='pe-0'>
                        <LeaderboardRank rank={index + 1} />
                      </DataTableCell>
                      <DataTableRowHead primary truncate>
                        <span className='block truncate'>{product.name}</span>
                        <span className='text-muted-foreground block truncate text-xs font-normal'>
                          {joinDetails(
                            product.category,
                            `${formatNumber(product.unitsSold)} sold`,
                          )}
                        </span>
                      </DataTableRowHead>
                      <DataTableCell align='end' className='font-medium'>
                        {formatCurrency(product.revenue, { currency })}
                      </DataTableCell>
                      <DataTableCell align='end'>
                        <LeaderboardRankChange change={product.change} />
                      </DataTableCell>
                    </DataTableRow>
                  ))}
              </DataTableBody>
            </DataTable>
          </section>
        </BlockStateProvider>
      </CardContent>
    </Card>
  )
}

export { Leaderboard4, exampleProps as leaderboard4ExampleProps, type Leaderboard4Props, type Product };

export default Leaderboard4
