"use client"

import * as React from "react"
import { useCallback, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from registry/gooseui/hooks/use-now.ts ----
type Ticker = {
  now: number
  listeners: Set<() => void>
  timer: ReturnType<typeof setInterval> | null
}

// One ticker per interval, shared by every component that asks for it.
const tickers = new Map<number, Ticker>()

function getTicker(interval: number): Ticker {
  let ticker = tickers.get(interval)
  if (!ticker) {
    ticker = { now: Date.now(), listeners: new Set(), timer: null }
    tickers.set(interval, ticker)
  }
  return ticker
}

function tick(ticker: Ticker) {
  ticker.now = Date.now()
  for (const listener of ticker.listeners) listener()
}

// Background tabs throttle timers, so refresh as soon as the tab is visible again.
function onVisibilityChange() {
  if (document.visibilityState !== "visible") return
  for (const ticker of tickers.values()) {
    if (ticker.listeners.size > 0) tick(ticker)
  }
}

let activeTickers = 0

function subscribeTo(interval: number, listener: () => void) {
  const ticker = getTicker(interval)
  ticker.listeners.add(listener)
  if (ticker.timer === null) {
    ticker.now = Date.now()
    ticker.timer = setInterval(() => tick(ticker), interval)
    activeTickers += 1
    if (activeTickers === 1) {
      document.addEventListener("visibilitychange", onVisibilityChange)
    }
  }
  return () => {
    ticker.listeners.delete(listener)
    if (ticker.listeners.size > 0 || ticker.timer === null) return
    clearInterval(ticker.timer)
    ticker.timer = null
    tickers.delete(interval)
    activeTickers -= 1
    if (activeTickers === 0) {
      document.removeEventListener("visibilitychange", onVisibilityChange)
    }
  }
}

const getServerSnapshot = () => null

/**
 * Current time in milliseconds, refreshed every `interval` ms.
 * Returns `null` on the server and during hydration, so the markup always matches.
 */
export function useNow(interval = 1000): number | null {
  const safeInterval = Math.max(16, Math.round(interval))
  // Stable subscribe: a new function every render would restart the timer on each render.
  const subscribe = useCallback(
    (listener: () => void) => subscribeTo(safeInterval, listener),
    [safeInterval],
  )
  return useSyncExternalStore(
    subscribe,
    () => getTicker(safeInterval).now,
    getServerSnapshot,
  )
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 86_400_000],
  ["month", 30 * 86_400_000],
  ["week", 7 * 86_400_000],
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
  ["second", 1000],
]

/** Picks the largest unit that fits and formats the difference. */
export function formatRelativeTime(
  date: Date,
  now: number,
  formatter: Intl.RelativeTimeFormat,
): string {
  const diff = date.getTime() - now
  const abs = Math.abs(diff)
  if (abs < 45_000) return formatter.format(0, "second")
  for (const [unit, ms] of UNITS) {
    if (abs >= ms || unit === "second") {
      return formatter.format(Math.round(diff / ms), unit)
    }
  }
  return formatter.format(0, "second")
}

export type RelativeTimeProps = Omit<
  React.ComponentProps<"time">,
  "dateTime" | "children"
> & {
  date: Date | string | number
  /** BCP 47 locale for Intl, e.g. "en" or "de". */
  locale?: string
  /** After this many ms in the past the value is marked as stale. */
  staleAfter?: number
  /** How often to refresh, in ms. */
  updateInterval?: number
  numeric?: Intl.RelativeTimeFormatNumeric
  formatStyle?: Intl.RelativeTimeFormatStyle
  /** Format of the absolute time in the tooltip. */
  titleFormat?: Intl.DateTimeFormatOptions
  staleClassName?: string
}

const DEFAULT_TITLE_FORMAT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
}

export function RelativeTime({
  date,
  locale = "en",
  staleAfter,
  updateInterval = 15_000,
  numeric = "auto",
  formatStyle = "long",
  titleFormat = DEFAULT_TITLE_FORMAT,
  staleClassName = "text-destructive",
  className,
  title,
  ...props
}: RelativeTimeProps) {
  const now = useNow(updateInterval)
  const value = date instanceof Date ? date : new Date(date)
  const valid = !Number.isNaN(value.getTime())

  if (!valid) {
    return <time className={className} {...props} />
  }

  const iso = value.toISOString()
  // Before hydration there is no "now": show a UTC date so server and client agree.
  if (now === null) {
    return (
      <time dateTime={iso} className={className} {...props}>
        {new Intl.DateTimeFormat(locale, {
          dateStyle: "medium",
          timeZone: "UTC",
        }).format(value)}
      </time>
    )
  }

  const formatter = new Intl.RelativeTimeFormat(locale, {
    numeric,
    style: formatStyle,
  })
  const stale = staleAfter !== undefined && now - value.getTime() > staleAfter

  return (
    <time
      dateTime={iso}
      title={
        title ?? new Intl.DateTimeFormat(locale, titleFormat).format(value)
      }
      data-stale={stale ? "" : undefined}
      className={cn("tabular-nums", className, stale && staleClassName)}
      {...props}
    >
      {formatRelativeTime(value, now, formatter)}
    </time>
  )
}

export default RelativeTime
