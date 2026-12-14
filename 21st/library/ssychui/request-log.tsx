"use client"

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import type { KeyboardEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Activity, ArrowUp, Check, Copy, Search, SearchX, X } from "lucide-react"
import { cn } from "@/lib/utils"

/** Request Log: an API log explorer in the Stripe/Supabase register. Status filter chips with
 *  live counts, path search, a latency bar per row, a live tail that holds new requests while you
 *  inspect, and an inline detail panel (Request / Response / Timing waterfall, Copy as cURL).
 *  Light and dark via shadcn theme tokens. All content comes in through props. */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS"
export type StatusFilter = "all" | "2xx" | "3xx" | "4xx" | "5xx"
export type DetailTab = "request" | "response" | "timing"

/** Milliseconds spent in each phase. The panel rescales these so they sum exactly to `ms`. */
export type RequestTiming = { dns: number; connect: number; tls: number; server: number; transfer: number }

export type RequestLogEntry = {
  id: string
  status: number
  method: HttpMethod
  /** Path with query string, e.g. "/v1/emails?limit=20". */
  path: string
  /** Total round trip in milliseconds. */
  ms: number
  /** A preformatted label ("09:41:02"), or a Date / epoch ms formatted as HH:MM:SS. */
  time: string | number | Date
  request?: { headers?: Record<string, string>; body?: string }
  response?: { body?: string }
  timing?: Partial<RequestTiming>
}

export type RequestLogProps = {
  /** Requests, newest first. */
  logs?: RequestLogEntry[]
  /** Origin for the full URL and the cURL command. Falls back to the request's Host header. */
  baseUrl?: string
  /** Live tail source, called with 0, 1, 2… every `interval` ms. Omit for a static log. */
  generate?: (seq: number) => RequestLogEntry
  interval?: number
  /** Newest rows kept in memory. */
  maxRows?: number
  /** Rows visible at once; fixes the list height so nothing jumps. */
  visibleRows?: number
  /** Latency at or above this gets the amber bar. */
  slowMs?: number
  defaultFilter?: StatusFilter
  defaultTab?: DetailTab
  onSelect?: (entry: RequestLogEntry | null) => void
  onCopy?: (curl: string, entry: RequestLogEntry) => void
  className?: string
}

const EASE = [0.16, 1, 0.3, 1] as const
/** the segmented thumb and tab line glide on a plain 250ms tween, no spring */
const GLIDE = { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const }
const GREEN = "var(--chart-up, #34c28a)"
const AMBER = "var(--chart-amber, #e8b45a)"
const RED = "var(--chart-down, #e06a6a)"
const BLUE = "#4790e4"
/** A hue as TEXT: 60% hue, 40% foreground, so small coloured text clears 4.5:1 on any shadcn theme. */
const ink = (c: string) => `color-mix(in oklab, ${c} 60%, var(--foreground))`
const tint = (c: string, p: number) => `color-mix(in srgb, ${c} ${p}%, transparent)`
const fg = (p: number) => `color-mix(in oklab, var(--foreground) ${p}%, transparent)`
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-ring"
/** the one tag shape: a 6px pill on a 2% wash with a 3% hairline; status tags recolour it (tagStyle) */
const PILL = "rounded-[6px] border border-foreground/[0.03] bg-foreground/[0.02] px-1.5 py-0.5 text-[10px] leading-[15px] tabular-nums"
/** scrolling areas keep their scroll but never show a bar */
const NO_BAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
const ROW_H = 42 // 41px row + 1px divider
const EMPTY: RequestLogEntry[] = []

type Klass = "2xx" | "3xx" | "4xx" | "5xx"
const klass = (s: number): Klass => (s >= 500 ? "5xx" : s >= 400 ? "4xx" : s >= 300 ? "3xx" : "2xx")
const HUE: Record<Klass, string | null> = { "2xx": GREEN, "3xx": null, "4xx": AMBER, "5xx": RED }
const FILTERS: { key: StatusFilter; label: string; hue: string | null }[] = [
  { key: "all", label: "All", hue: null },
  { key: "2xx", label: "2xx", hue: GREEN },
  { key: "3xx", label: "3xx", hue: null },
  { key: "4xx", label: "4xx", hue: AMBER },
  { key: "5xx", label: "5xx", hue: RED },
]
const TABS: { key: DetailTab; label: string }[] = [
  { key: "request", label: "Request" },
  { key: "response", label: "Response" },
  { key: "timing", label: "Timing" },
]
const REASON: Record<number, string> = {
  200: "OK", 201: "Created", 202: "Accepted", 204: "No Content", 301: "Moved Permanently", 302: "Found",
  304: "Not Modified", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found",
  409: "Conflict", 422: "Unprocessable Entity", 429: "Too Many Requests", 500: "Internal Server Error",
  502: "Bad Gateway", 503: "Service Unavailable", 504: "Gateway Timeout",
}

/** A coloured status tag shows its hue in its fill (14%) and outline (45%), with the code as ink
 *  so it clears 4.5:1; a hue carried by the text alone reads as near-black (house rule H22).
 *  3xx and 404 are neutral, outline only: nothing went wrong, the thing just is not there. */
const tagStyle = (s: number) => {
  const hue = s === 404 ? null : HUE[klass(s)]
  return hue
    ? { color: ink(hue), background: tint(hue, 14), borderColor: tint(hue, 45) }
    : { color: "var(--muted-foreground)", background: "transparent", borderColor: fg(16) }
}

const PHASES: { key: keyof RequestTiming; label: string; color: string }[] = [
  { key: "dns", label: "DNS", color: fg(22) },
  { key: "connect", label: "Connect", color: fg(34) },
  { key: "tls", label: "TLS", color: fg(46) },
  { key: "server", label: "Server", color: BLUE },
  { key: "transfer", label: "Transfer", color: GREEN },
]
const WEIGHTS: RequestTiming = { dns: 4, connect: 8, tls: 12, server: 64, transfer: 12 }

/** Split `total` ms across the five phases. Given phases are used as weights; every phase but
 *  server is floored and server takes the remainder, so the parts always add up to `total`. */
function splitTiming(total: number, given?: Partial<RequestTiming>): RequestTiming {
  const w: RequestTiming = given
    ? { dns: given.dns ?? 0, connect: given.connect ?? 0, tls: given.tls ?? 0, server: given.server ?? 0, transfer: given.transfer ?? 0 }
    : WEIGHTS
  const sum = w.dns + w.connect + w.tls + w.server + w.transfer
  if (sum <= 0) return { dns: 0, connect: 0, tls: 0, server: total, transfer: 0 }
  const k = total / sum
  const dns = Math.floor(w.dns * k), connect = Math.floor(w.connect * k), tls = Math.floor(w.tls * k), transfer = Math.floor(w.transfer * k)
  return { dns, connect, tls, transfer, server: total - dns - connect - tls - transfer }
}

const pad = (n: number) => String(n).padStart(2, "0")
const clock = (t: RequestLogEntry["time"]) => {
  if (typeof t === "string") return t
  const d = t instanceof Date ? t : new Date(t)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
const msOf = (e: RequestLogEntry) => Math.max(0, Math.round(e.ms))
const uniq = (list: RequestLogEntry[]) => {
  const seen = new Set<string>()
  return list.filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)))
}
const headerOf = (e: RequestLogEntry, name: string) =>
  Object.entries(e.request?.headers ?? {}).find(([k]) => k.toLowerCase() === name)?.[1]
const originOf = (e: RequestLogEntry, baseUrl?: string) => {
  if (baseUrl) return baseUrl.replace(/\/+$/, "")
  const host = headerOf(e, "host")
  return host ? `https://${host}` : ""
}
const shq = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
function toCurl(e: RequestLogEntry, origin: string) {
  const url = origin + e.path
  const parts = [e.method === "GET" ? `curl ${shq(url)}` : `curl -X ${e.method} ${shq(url)}`]
  for (const [k, v] of Object.entries(e.request?.headers ?? {})) if (k.toLowerCase() !== "host") parts.push(`-H ${shq(`${k}: ${v}`)}`)
  if (e.request?.body) parts.push(`--data ${shq(e.request.body)}`)
  return parts.join(" \\\n  ")
}
function legacyCopy(text: string) {
  if (typeof document === "undefined") return false
  const back = document.activeElement as HTMLElement | null
  const ta = document.createElement("textarea")
  ta.value = text
  ta.setAttribute("readonly", "")
  ta.style.position = "fixed"
  ta.style.opacity = "0"
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try { ok = document.execCommand("copy") } catch { ok = false }
  ta.remove()
  back?.focus()
  return ok
}

const LINE = /^(\s*)(?:("(?:\\.|[^"\\])*")(\s*:\s*))?(.*)$/
/** Colour of a JSON value: every value reads in the body's one blue (as ink), brackets stay muted.
 *  The trailing comma rides along with its value. */
const valueColor = (v: string) => {
  const s = v.replace(/,$/, "")
  return /^[\]{}[]*$/.test(s) ? undefined : ink(BLUE)
}
/** Mono JSON, one row per line: indent, muted key, then the value in its own box so a long
 *  value wraps under itself instead of back under the key. */
function JsonView({ text }: { text: string }) {
  const lines = useMemo(() => {
    let pretty = text
    try { pretty = JSON.stringify(JSON.parse(text), null, 2) } catch { pretty = text }
    return pretty.split("\n").map((line) => {
      const m = LINE.exec(line)
      return { indent: m?.[1]?.length ?? 0, key: m?.[2], value: m?.[4] ?? line }
    })
  }, [text])
  return (
    <div className="font-mono text-[11px] leading-relaxed text-muted-foreground">
      {lines.map((l, i) => (
        <div key={i} className="flex" style={{ paddingLeft: `${l.indent}ch` }}>
          {l.key && <span className="shrink-0 whitespace-pre">{`${l.key}: `}</span>}
          <span className="min-w-0 whitespace-pre-wrap break-all" style={{ color: valueColor(l.value) }}>{l.value}</span>
        </div>
      ))}
    </div>
  )
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[2px] text-foreground" style={{ background: tint(AMBER, 30) }}>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

function RequestView({ entry, origin }: { entry: RequestLogEntry; origin: string }) {
  const headers = Object.entries(entry.request?.headers ?? {})
  return (
    <div className="space-y-2.5">
      <div>
        <div className="flex items-start gap-2">
          <span className={cn(PILL, "shrink-0 text-muted-foreground")}>{entry.method}</span>
          <span className="min-w-0 break-all font-mono text-[11px] leading-5 text-foreground">{origin + entry.path}</span>
        </div>
        <div className="mt-1 font-mono text-[10px] tabular-nums text-muted-foreground">{`${entry.id} · ${clock(entry.time)}`}</div>
      </div>
      {headers.length > 0 ? (
        <dl className="grid grid-cols-[minmax(0,108px)_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-[11px] leading-[18px]">
          {headers.map(([k, v]) => (
            <Fragment key={k}>
              <dt title={k} className="truncate text-muted-foreground">{k}</dt>
              <dd title={v} className="truncate font-mono text-foreground/80">{v}</dd>
            </Fragment>
          ))}
        </dl>
      ) : (
        <p className="text-[11px] text-muted-foreground">No headers captured</p>
      )}
      {entry.request?.body && (
        <div>
          <div className="mb-1.5 text-[9px] tracking-[0.1em] text-muted-foreground">Body</div>
          <JsonView text={entry.request.body} />
        </div>
      )}
    </div>
  )
}

function ResponseView({ entry }: { entry: RequestLogEntry }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-[11px]">
        <span className={PILL} style={tagStyle(entry.status)}>{entry.status}</span>
        <span className="truncate text-foreground/80">{REASON[entry.status] ?? "Response"}</span>
        <span className="ml-auto shrink-0 tabular-nums text-muted-foreground">{msOf(entry)}ms</span>
      </div>
      {entry.response?.body ? <JsonView text={entry.response.body} /> : <p className="text-[11px] text-muted-foreground">No response body</p>}
    </div>
  )
}

function TimingView({ entry, reduced }: { entry: RequestLogEntry; reduced: boolean }) {
  const total = msOf(entry)
  const t = splitTiming(total, entry.timing)
  const sum = `${PHASES.map((p) => `${p.label} ${t[p.key]}`).join(" + ")} = ${total} ms`
  let at = 0
  const rows = PHASES.map((p) => {
    const v = t[p.key]
    const row = { ...p, v, left: total ? (at / total) * 100 : 0, width: total ? (v / total) * 100 : 0 }
    at += v
    return row
  })
  return (
    <div title={sum} className="grid grid-cols-[56px_minmax(0,1fr)_48px] items-center gap-x-3 gap-y-1.5 text-[11px] leading-4">
      {rows.map((r, i) => (
        <Fragment key={r.key}>
          <span className="text-muted-foreground">{r.label}</span>
          <span className="relative h-2 rounded-[2px]" style={{ background: fg(5) }}>
            {r.v > 0 && (
              <motion.span
                className="absolute inset-y-0 origin-left rounded-[2px]"
                style={{ left: `min(${r.left}%, calc(100% - 2px))`, width: `max(${r.width}%, 2px)`, background: r.color }}
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduced ? { duration: 0 } : { duration: 0.45, delay: i * 0.05, ease: EASE }}
              />
            )}
          </span>
          <span className="text-right tabular-nums text-foreground/80">{r.v}ms</span>
        </Fragment>
      ))}
      <span className="mt-0.5 border-t border-foreground/[0.04] pt-1.5 text-muted-foreground">Total</span>
      <span title={sum} className="mt-0.5 truncate border-t border-foreground/[0.04] pt-1.5 text-right font-mono text-[10px] tabular-nums text-muted-foreground">
        {`${rows.map((r) => r.v).join(" + ")} =`}
      </span>
      <span className="mt-0.5 border-t border-foreground/[0.04] pt-1.5 text-right tabular-nums text-foreground">{total}ms</span>
    </div>
  )
}

export default function RequestLog({
  logs = EMPTY,
  baseUrl,
  generate,
  interval = 2800,
  maxRows = 100,
  visibleRows = 8,
  slowMs = 800,
  defaultFilter = "all",
  defaultTab = "response",
  onSelect,
  onCopy,
  className,
}: RequestLogProps) {
  const reduced = useReducedMotion() === true
  const uid = useId()
  const rootRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const rowRefs = useRef(new Map<string, HTMLButtonElement>())
  const freshRef = useRef(new Map<string, number>())
  const seqRef = useRef(0)
  const genRef = useRef(generate)
  const copyTimer = useRef<number | undefined>(undefined)

  const [feed, setFeed] = useState<RequestLogEntry[]>([])
  const [pending, setPending] = useState<RequestLogEntry[]>([])
  const [filter, setFilter] = useState<StatusFilter>(defaultFilter)
  const [query, setQuery] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const [tab, setTab] = useState<DetailTab>(defaultTab)
  const [copied, setCopied] = useState<"idle" | "done" | "fail">("idle")
  const [compact, setCompact] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const all = useMemo(() => uniq([...feed, ...logs]).slice(0, maxRows), [feed, logs, maxRows])
  const q = query.trim().toLowerCase()
  const searched = useMemo(
    () => (q ? all.filter((e) => e.path.toLowerCase().includes(q) || e.id.toLowerCase().includes(q)) : all),
    [all, q],
  )
  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = { all: searched.length, "2xx": 0, "3xx": 0, "4xx": 0, "5xx": 0 }
    for (const e of searched) c[klass(e.status)] += 1
    return c
  }, [searched])
  /* the 3xx chip shows whenever the log holds a redirect or a 304, so the chips always
     add up to All; it follows the whole log, not the search, so it never flickers */
  const hasRedirects = useMemo(() => all.some((e) => klass(e.status) === "3xx"), [all])
  const chips = FILTERS.filter((f) => f.key !== "3xx" || hasRedirects || filter === "3xx")
  const view = useMemo(() => (filter === "all" ? searched : searched.filter((e) => klass(e.status) === filter)), [searched, filter])
  const slowest = useMemo(() => view.reduce((m, e) => Math.max(m, msOf(e)), 1), [view])

  const running = !!generate && !reduced
  const held = (openId !== null && view.some((e) => e.id === openId)) || scrolled
  const heldRef = useRef(held)
  const openRef = useRef(openId)
  useEffect(() => { heldRef.current = held }, [held])
  useEffect(() => { openRef.current = openId }, [openId])
  useEffect(() => { genRef.current = generate }, [generate])
  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  // compact layout below 480px of own width: stacked toolbar, no time column
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < 480))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // live tail: new requests land on top, or wait in `pending` while a row is open or the list is scrolled
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => {
      const make = genRef.current
      if (!make) return
      const e = make(seqRef.current++)
      const now = Date.now()
      for (const [id, at] of freshRef.current) if (now - at > 4000) freshRef.current.delete(id)
      freshRef.current.set(e.id, now)
      if (heldRef.current) setPending((p) => uniq([e, ...p]).slice(0, maxRows))
      else setFeed((f) => uniq([e, ...f]).slice(0, maxRows))
    }, Math.max(400, interval))
    return () => window.clearInterval(t)
  }, [running, interval, maxRows])

  const flush = useCallback(() => {
    if (!pending.length) return
    const now = Date.now()
    for (const e of pending) freshRef.current.set(e.id, now)
    setFeed((f) => uniq([...pending, ...f]).slice(0, maxRows))
    setPending([])
  }, [pending, maxRows])
  useEffect(() => { if (!held && pending.length) flush() }, [held, pending.length, flush])

  const toTop = () => {
    viewportRef.current?.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
  }
  const pick = (f: StatusFilter) => {
    setFilter(f)
    if (viewportRef.current) viewportRef.current.scrollTop = 0
  }
  const clearAll = () => {
    setQuery("")
    setFilter("all")
    searchRef.current?.focus()
  }
  const toggle = (e: RequestLogEntry) => {
    const next = openId === e.id ? null : e.id
    setOpenId(next)
    setCopied("idle")
    onSelect?.(next ? e : null)
  }
  // after a row opens, scroll just enough to show the whole panel, landing on a row edge so the
  // top of the list never shows half a row
  const reveal = (id: string) => {
    const vp = viewportRef.current
    const li = rowRefs.current.get(id)?.parentElement
    if (!vp || !li || openRef.current !== id) return
    const top = li.offsetTop
    const bottom = top + li.offsetHeight
    let to = vp.scrollTop
    if (bottom > to + vp.clientHeight) {
      const need = bottom - vp.clientHeight
      to = Math.max(0, top - Math.floor((top - need) / ROW_H) * ROW_H)
    }
    if (top < to) to = top
    if (Math.abs(to - vp.scrollTop) > 1) vp.scrollTo({ top: to, behavior: reduced ? "auto" : "smooth" })
  }
  const copy = async (e: RequestLogEntry) => {
    const text = toCurl(e, originOf(e, baseUrl))
    let ok = false
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!ok) ok = legacyCopy(text)
    setCopied(ok ? "done" : "fail")
    if (ok) onCopy?.(text, e)
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied("idle"), 1600)
  }

  const focusRow = (i: number) => {
    const e = view[Math.max(0, Math.min(view.length - 1, i))]
    if (e) rowRefs.current.get(e.id)?.focus()
  }
  const onRowKey = (ev: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const k = ev.key
    if (k === "ArrowDown" || k === "j") focusRow(i + 1)
    else if (k === "ArrowUp" || k === "k") (i === 0 ? searchRef.current?.focus() : focusRow(i - 1))
    else if (k === "Home") focusRow(0)
    else if (k === "End") focusRow(view.length - 1)
    else if (k === "Escape" && openId) {
      setOpenId(null)
      onSelect?.(null)
    } else return
    ev.preventDefault()
  }
  const onSearchKey = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "ArrowDown") {
      ev.preventDefault()
      focusRow(0)
    } else if (ev.key === "Escape" && query) {
      ev.preventDefault()
      setQuery("")
    }
  }
  const onTabKey = (ev: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return
    ev.preventDefault()
    const next = TABS[(i + (ev.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length]
    setTab(next.key)
    document.getElementById(`${uid}-tab-${next.key}`)?.focus()
  }
  const onRootKey = (ev: KeyboardEvent<HTMLElement>) => {
    if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return
    const t = ev.target as HTMLElement
    if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return
    ev.preventDefault()
    searchRef.current?.focus()
  }
  const onScroll = () => {
    const s = (viewportRef.current?.scrollTop ?? 0) > 8
    if (s !== scrolled) setScrolled(s)
  }

  const cols = compact
    ? "grid-cols-[44px_44px_minmax(0,1fr)_82px] gap-2.5"
    : "grid-cols-[44px_52px_minmax(0,1fr)_92px_58px] gap-3"
  const glide = reduced ? { duration: 0 } : GLIDE
  const filterLabel = filter === "all" ? "" : `${filter} `
  const now = Date.now()

  return (
    <section ref={rootRef} aria-label="Request log" onKeyDown={onRootKey} className={cn("w-full max-w-xl text-foreground antialiased", className)}>
      {/* the controls sit above the table as their own row; the card holds only the table */}
      <div className={cn("mb-3 flex gap-2", compact ? "flex-col" : "items-center")}>
        <div
          role="group"
          aria-label="Filter by status"
          className={cn("gap-0.5", compact ? "grid" : "inline-flex shrink-0 items-center")}
          style={compact ? { gridTemplateColumns: `repeat(${chips.length}, minmax(0, 1fr))` } : undefined}
        >
          {chips.map((f) => {
            const active = filter === f.key
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => pick(f.key)}
                className={cn(
                  "relative isolate inline-flex h-7 items-center justify-center gap-1.5 rounded-full text-[11px] transition-colors duration-200",
                  compact ? "px-1" : "px-3",
                  RING,
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-chip`}
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-full"
                    style={{ background: fg(8), boxShadow: `inset 0 1px 0 0 ${fg(6)}` }}
                    transition={glide}
                  />
                )}
                {f.key !== "all" && (
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 shrink-0 rounded-full border"
                    style={f.hue ? { background: f.hue, borderColor: f.hue } : { borderColor: "var(--muted-foreground)" }}
                  />
                )}
                <span>{f.label}</span>
                <span className="tabular-nums">{counts[f.key]}</span>
              </button>
            )
          })}
        </div>
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchRef}
            type="text"
            inputMode="search"
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            onKeyDown={onSearchKey}
            placeholder="Search path or request id"
            aria-label="Search requests by path or id"
            spellCheck={false}
            autoComplete="off"
            className={cn(
              "h-7 w-full rounded-full bg-foreground/[0.02] pl-[30px] text-[11px] text-ellipsis text-foreground placeholder:text-muted-foreground transition-[background-color,box-shadow] duration-150 hover:bg-foreground/[0.03]",
              query ? "pr-8" : "pr-3",
              RING,
            )}
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(""); searchRef.current?.focus() }}
              aria-label="Clear search"
              className={cn("absolute right-1 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground", RING)}
            >
              <X aria-hidden className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div
        className="overflow-hidden rounded-[12px] border border-foreground/[0.04]"
        style={{ background: "var(--card)", boxShadow: `inset 0 1px 0 0 ${fg(4)}` }}
      >
        {/* held arrivals dock in the header row, centred between the Path and Latency labels, so the pill
            never sits on top of a row or a column label */}
        <div className="relative">
          <div
            aria-hidden
            className={cn("grid h-[30px] items-center border-b border-foreground/[0.04] px-4 text-[9px] tracking-[0.1em] text-muted-foreground", cols)}
          >
            <span>Status</span>
            <span>Method</span>
            <span>Path</span>
            <span className="text-right">Latency</span>
            {!compact && <span className="text-right">Time</span>}
          </div>
          <AnimatePresence>
            {pending.length > 0 && (
              <motion.div
                key="pending"
                className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 grid h-[30px] items-center px-4", cols)}
                initial={reduced ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={reduced ? { duration: 0 } : { duration: 0.2, ease: EASE }}
              >
                <button
                  type="button"
                  onClick={() => { flush(); toTop() }}
                  className={cn(
                    "pointer-events-auto col-start-3 col-end-5 inline-flex h-[22px] items-center gap-1.5 justify-self-center rounded-full border border-foreground/[0.05] px-2.5 text-[11px] text-foreground/80 transition-colors duration-150 hover:bg-foreground/[0.03]",
                    RING,
                  )}
                  style={{ background: "var(--card)" }}
                >
                  <ArrowUp aria-hidden className="h-3 w-3 text-muted-foreground" />
                  <span className="tabular-nums">{pending.length}</span>
                  <span className="text-muted-foreground">new</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative overflow-hidden" style={{ height: visibleRows * ROW_H }}>
          <motion.div
            ref={viewportRef}
            layoutScroll
            onScroll={onScroll}
            className={cn("relative h-full overflow-y-auto overscroll-contain", NO_BAR)}
          >
            {view.length > 0 ? (
              <ul role="list" aria-label={`${view.length} requests`}>
                {view.map((e, i) => {
                  const on = openId === e.id
                  const ms = msOf(e)
                  const fresh = !reduced && now - (freshRef.current.get(e.id) ?? 0) < 900
                  const panelId = `${uid}-panel-${e.id}`
                  const origin = originOf(e, baseUrl)
                  return (
                    <motion.li
                      key={e.id}
                      initial={fresh ? { height: 0 } : false}
                      animate={{ height: "auto" }}
                      transition={reduced ? { duration: 0 } : { duration: 0.34, ease: EASE }}
                      className={cn("border-b border-foreground/[0.04]", fresh && "overflow-hidden")}
                    >
                      <button
                        ref={(el) => {
                          if (el) rowRefs.current.set(e.id, el)
                          else rowRefs.current.delete(e.id)
                        }}
                        type="button"
                        aria-expanded={on}
                        aria-controls={on ? panelId : undefined}
                        onClick={() => toggle(e)}
                        onKeyDown={(ev) => onRowKey(ev, i)}
                        className={cn(
                          "relative isolate grid h-[41px] w-full items-center px-4 text-left transition-colors duration-150 focus-visible:ring-inset",
                          cols,
                          RING,
                          on ? "bg-foreground/[0.03]" : "hover:bg-foreground/[0.02]",
                        )}
                      >
                        {/* a new arrival gets a live-green edge that fades; the text itself never dims */}
                        {fresh && (
                          <motion.span
                            aria-hidden
                            className="pointer-events-none absolute inset-y-0 left-0 w-0.5"
                            style={{ background: GREEN }}
                            initial={{ opacity: 1 }}
                            animate={{ opacity: 0 }}
                            transition={{ duration: 1.6, delay: 0.4, ease: "easeOut" }}
                          />
                        )}
                        {on && <span aria-hidden className="absolute inset-y-0 left-0 -z-10 w-0.5" style={{ background: fg(20) }} />}
                        <span className={cn(PILL, "text-center")} style={tagStyle(e.status)}>
                          {e.status}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{e.method}</span>
                        {/* the path truncates in a narrow frame, so the full path is on hover */}
                        <span title={e.path} className="truncate text-[11px] text-foreground/80">
                          <Highlight text={e.path} q={q} />
                        </span>
                        <span className="flex min-w-0 items-center gap-2" title={`${ms}ms, ${Math.round((ms / slowest) * 100)}% of the slowest in view (${slowest}ms)`}>
                          <span aria-hidden className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full" style={{ background: fg(4) }}>
                            <span
                              className="block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
                              style={{ width: `${Math.max(3, (ms / slowest) * 100)}%`, background: ms >= slowMs ? AMBER : fg(22) }}
                            />
                          </span>
                          <span className="w-[46px] shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">{ms}ms</span>
                        </span>
                        {!compact && <span className="text-right text-[10px] tabular-nums text-muted-foreground">{clock(e.time)}</span>}
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            key="panel"
                            id={panelId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={reduced ? { duration: 0 } : { duration: 0.35, ease: EASE }}
                            onAnimationComplete={() => reveal(e.id)}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-foreground/[0.04] bg-background/30 px-4">
                              <div className="flex h-9 items-center justify-between gap-2 border-b border-foreground/[0.04]">
                                <div role="tablist" aria-label="Request details" className="flex h-full items-stretch gap-4">
                                  {TABS.map((t, ti) => {
                                    const sel = tab === t.key
                                    return (
                                      <button
                                        key={t.key}
                                        id={`${uid}-tab-${t.key}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={sel}
                                        aria-controls={`${uid}-tabpanel`}
                                        onClick={() => setTab(t.key)}
                                        onKeyDown={(ev) => onTabKey(ev, ti)}
                                        className={cn(
                                          "relative inline-flex items-center px-0.5 text-[11px] transition-colors duration-150 focus-visible:ring-inset",
                                          RING,
                                          sel ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                                        )}
                                      >
                                        {t.label}
                                        {sel && (
                                          <motion.span
                                            layoutId={`${uid}-tab-line-${e.id}`}
                                            aria-hidden
                                            className="absolute inset-x-0 -bottom-px h-px"
                                            style={{ background: "var(--foreground)" }}
                                            transition={glide}
                                          />
                                        )}
                                      </button>
                                    )
                                  })}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => copy(e)}
                                  className={cn(
                                    "-mr-1.5 inline-flex h-6 shrink-0 items-center rounded-[6px] px-1.5 text-[10px] text-muted-foreground transition-colors duration-150 hover:text-foreground",
                                    RING,
                                  )}
                                >
                                  <span className="grid" aria-live="polite">
                                    <span className={cn("col-start-1 row-start-1 inline-flex items-center gap-1.5", copied === "idle" ? "visible" : "invisible")}>
                                      <Copy aria-hidden className="h-3 w-3" />
                                      Copy as cURL
                                    </span>
                                    <span className={cn("col-start-1 row-start-1 inline-flex items-center gap-1.5", copied === "done" ? "visible" : "invisible")} style={{ color: ink(GREEN) }}>
                                      <Check aria-hidden className="h-3 w-3" />
                                      Copied
                                    </span>
                                    <span className={cn("col-start-1 row-start-1 inline-flex items-center gap-1.5", copied === "fail" ? "visible" : "invisible")} style={{ color: ink(RED) }}>
                                      <X aria-hidden className="h-3 w-3" />
                                      Copy failed
                                    </span>
                                  </span>
                                </button>
                              </div>
                              <div
                                id={`${uid}-tabpanel`}
                                role="tabpanel"
                                aria-labelledby={`${uid}-tab-${tab}`}
                                tabIndex={0}
                                className={cn("h-[176px] overflow-y-auto py-3 focus-visible:ring-inset", NO_BAR, RING)}
                              >
                                {tab === "request" ? (
                                  <RequestView entry={e} origin={origin} />
                                ) : tab === "response" ? (
                                  <ResponseView entry={e} />
                                ) : (
                                  <TimingView entry={e} reduced={reduced} />
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  )
                })}
              </ul>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1.5 px-6 text-center">
                <span className="mb-1 text-muted-foreground">
                  {all.length ? <SearchX aria-hidden className="h-4 w-4" /> : <Activity aria-hidden className="h-4 w-4" />}
                </span>
                <p className="text-[12px] text-foreground/80">{all.length ? "No matching requests" : "No requests yet"}</p>
                <p className="max-w-full break-all text-[11px] text-muted-foreground">
                  {all.length
                    ? q
                      ? `No ${filterLabel}requests match “${query.trim()}”`
                      : `No ${filterLabel}responses in this window`
                    : running
                      ? "Listening for traffic"
                      : "Requests show up here as they arrive"}
                </p>
                {all.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className={cn("mt-2 inline-flex h-7 items-center rounded-full border border-foreground/[0.06] bg-foreground/[0.02] px-3 text-[11px] text-foreground transition-colors duration-150 hover:bg-foreground/[0.04]", RING)}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export { RequestLog as Component }
