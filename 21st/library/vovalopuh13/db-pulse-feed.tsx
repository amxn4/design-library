"use client"
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { CheckCheck, ChevronDown, FileUp, Inbox, MessageSquare, Moon, Pause, Pencil, Play, Sun, UserPlus } from "lucide-react"
import { cn } from "@/lib/utils"

export type FeedKind = "comment" | "upload" | "edit" | "approve" | "invite"
export interface FeedEvent { id: string; actor: string; kind: FeedKind; target: string; at: number }
export type NewEvent = Omit<FeedEvent, "id" | "at">
export interface PulseFeedProps {
  events?: FeedEvent[]
  /** Subscribe to live events. Call push for each new one; return an unsubscribe function. */
  subscribe?: (push: (e: NewEvent) => void) => () => void
  title?: string
  defaultTheme?: "light" | "dark" | "system"
  className?: string
}

/* Per-actor avatar hues: content-differentiation colors, not UI chrome, so they keep their own values via these CSS variables. */
const CSS = `
.pfd{--a0:#d4202c;--a1:#1d2230;--a2:#e8700c;--a3:#a3265f;--a4:#2456c9;--afg:#fff}
.pfd.dark{--a0:#ff4d57;--a1:#9aa6c9;--a2:#ffa24a;--a3:#ff7aa8;--a4:#6e9bff;--afg:#1a0508}
`
const ICONS: Record<FeedKind, React.ComponentType<{ size?: number }>> = { comment: MessageSquare, upload: FileUp, edit: Pencil, approve: CheckCheck, invite: UserPlus }
const VERB: Record<FeedKind, string> = { comment: "commented on", upload: "uploaded to", edit: "edited", approve: "approved", invite: "invited people to" }
const KIND_LABEL: Record<FeedKind, string> = { comment: "Comments", upload: "Uploads", edit: "Edits", approve: "Approvals", invite: "Invites" }
const ALL_KINDS = Object.keys(ICONS) as FeedKind[]
const hue = (n: string) => n.charCodeAt(0) % 5
const ago = (ms: number, now: number) => { const s = Math.max(0, Math.round((now - ms) / 1000)); return s < 5 ? "just now" : s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h` }

interface Group { key: string; kind: FeedKind; target: string; items: FeedEvent[] }
function group(evs: FeedEvent[]): Group[] {
  const out: Group[] = []
  for (const e of evs) { // newest first
    const g = out[out.length - 1]
    if (g && g.kind === e.kind && g.target === e.target) g.items.push(e)
    else out.push({ key: "", kind: e.kind, target: e.target, items: [e] })
  }
  out.forEach((g) => (g.key = g.items[g.items.length - 1].id))
  return out
}
const names = (items: FeedEvent[]) => {
  const u = [...new Set(items.map((i) => i.actor))]
  return u.length === 1 ? u[0] : u.length === 2 ? `${u[0]} and ${u[1]}` : `${u[0]}, ${u[1]} and ${u.length - 2} other${u.length - 2 > 1 ? "s" : ""}`
}
function Avatar({ name, i }: { name: string; i: number }) {
  return <motion.span layout initial={{ scale: 0, x: -8 }} animate={{ scale: 1, x: 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }} aria-hidden title={name} className="grid h-8 w-8 place-items-center rounded-full border-2 border-card text-[11px] font-semibold text-white" style={{ background: `var(--a${hue(name)})`, marginLeft: i ? -10 : 0, zIndex: 10 - i, color: "var(--afg)" }}>{name[0]}</motion.span>
}

const T = (m: number) => Date.now() - m * 60000
const E0: FeedEvent[] = [
  { id: "e6", actor: "Ana", kind: "comment", target: "Pricing deck", at: T(2) },
  { id: "e5", actor: "Leo", kind: "comment", target: "Pricing deck", at: T(4) },
  { id: "e4", actor: "Priya", kind: "approve", target: "Launch checklist", at: T(11) },
  { id: "e3", actor: "Ben", kind: "upload", target: "Brand assets", at: T(19) },
  { id: "e2", actor: "Sam", kind: "edit", target: "Roadmap Q1", at: T(47) },
  { id: "e1", actor: "Ana", kind: "invite", target: "Design workspace", at: T(95) },
]

export function PulseFeed({ events = E0, subscribe, title = "Team activity", defaultTheme = "system", className }: PulseFeedProps) {
  const reduce = useReducedMotion()
  const spring = reduce ? { duration: 0.12 } : { type: "spring" as const, stiffness: 420, damping: 34 }
  const [theme, setTheme] = React.useState<"light" | "dark">(defaultTheme === "dark" ? "dark" : "light")
  React.useEffect(() => { if (defaultTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark") }, [defaultTheme])
  const [evs, setEvs] = React.useState(events)
  const [queue, setQueue] = React.useState<FeedEvent[]>([])
  const [hold, setHold] = React.useState(false)
  const [manual, setManual] = React.useState(false)
  const [open, setOpen] = React.useState<string | null>(null)
  const [flash, setFlash] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => Date.now())
  const [live, setLive] = React.useState("")
  const [filter, setFilter] = React.useState<Set<FeedKind> | null>(null)
  const paused = hold || manual
  const pausedRef = React.useRef(paused); pausedRef.current = paused
  const seq = React.useRef(100)

  React.useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const apply = React.useCallback((list: FeedEvent[]) => {
    setEvs((cur) => {
      const next = [...list, ...cur]
      const g = group(next)[0]
      if (g) { setFlash(g.key); setTimeout(() => setFlash(null), 1100) }
      return next
    })
    const l = list[0]; if (l) setLive(`${l.actor} ${VERB[l.kind]} ${l.target}`)
  }, [])
  React.useEffect(() => {
    if (!subscribe) return
    return subscribe((e) => {
      const ev: FeedEvent = { ...e, id: "e" + seq.current++, at: Date.now() }
      if (pausedRef.current) setQueue((q) => [ev, ...q]); else apply([ev])
    })
  }, [subscribe, apply])
  const flush = () => { if (queue.length) { apply(queue); setQueue([]) } }
  React.useEffect(() => { if (!paused && queue.length) flush() /* eslint-disable-next-line */ }, [paused])

  const counts = React.useMemo(() => {
    const m: Partial<Record<FeedKind, number>> = {}
    evs.forEach((e) => { m[e.kind] = (m[e.kind] ?? 0) + 1 })
    return m
  }, [evs])
  const kindsPresent = ALL_KINDS.filter((k) => counts[k])
  const toggleFilter = (k: FeedKind) => setFilter((f) => { const s = new Set(f ?? []); if (s.has(k)) s.delete(k); else s.add(k); return s.size ? s : null })
  const allGroups = group(evs)
  const groups = allGroups.filter((g) => !filter || filter.has(g.kind))
  return (
    <div className={cn("pfd relative w-full max-w-[560px] overflow-hidden rounded-3xl border border-border bg-background text-foreground shadow-xl", theme === "dark" && "dark", className)}
      onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}>
      <style>{CSS}</style>
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className="relative grid h-3 w-3 place-items-center" aria-hidden>
          <span className={cn("absolute inline-flex h-full w-full rounded-full bg-primary", !paused && !reduce && "animate-ping opacity-60")} />
          <span className={cn("relative h-2 w-2 rounded-full", paused ? "bg-muted-foreground" : "bg-primary")} />
        </span>
        <h2 className="flex-1 text-lg font-semibold tracking-tight">{title}</h2>
        <button onClick={() => setManual(!manual)} aria-pressed={manual} aria-label={manual ? "Resume live updates" : "Pause live updates"} className="grid h-11 w-11 place-items-center rounded-full border border-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{manual ? <Play size={16} /> : <Pause size={16} />}</button>
        <button aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="grid h-11 w-11 place-items-center rounded-full border border-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
      </header>
      {kindsPresent.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-2.5" role="group" aria-label="Filter by activity type">
          <button type="button" onClick={() => setFilter(null)} aria-pressed={!filter}
            className={cn("min-h-11 rounded-full border px-3 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring", !filter ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted")}>
            All <span className="tabular-nums opacity-80">({evs.length})</span>
          </button>
          {kindsPresent.map((k) => {
            const Icon = ICONS[k]
            const active = !!filter?.has(k)
            return (
              <button key={k} type="button" onClick={() => toggleFilter(k)} aria-pressed={active} aria-label={`${active ? "Remove" : "Add"} ${KIND_LABEL[k]} filter`}
                className={cn("flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted")}>
                <Icon size={12} />{KIND_LABEL[k]} <span className="tabular-nums opacity-80">({counts[k]})</span>
              </button>
            )
          })}
        </div>
      )}
      <div className="relative">
        <AnimatePresence>
          {queue.length > 0 && (
            <motion.button initial={{ y: 20, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={spring} onClick={() => { setManual(false); setHold(false); flush() }}
              className="absolute bottom-4 left-1/2 z-10 min-h-[36px] -translate-x-1/2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {queue.length} new {queue.length > 1 ? "events" : "event"}
            </motion.button>
          )}
        </AnimatePresence>
        <ul className="m-0 max-h-[560px] overflow-y-auto p-3" aria-label="Activity">
          {groups.length === 0 && (
            <li className="flex list-none flex-col items-center gap-2 px-4 py-10 text-center text-muted-foreground">
              <Inbox size={22} aria-hidden />
              <span className="text-sm">No activity matches the current filter.</span>
              <button type="button" onClick={() => setFilter(null)} className="mt-1 min-h-11 rounded-full border border-border px-4 text-xs font-semibold outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">Clear filter</button>
            </li>
          )}
          <AnimatePresence initial={false}>
            {groups.map((g) => {
              const Icon = ICONS[g.kind]
              const actors = [...new Set(g.items.map((i) => i.actor))]
              const many = g.items.length > 1
              const isOpen = open === g.key
              return (
                <motion.li layout key={g.key} transition={spring} initial={{ opacity: 0, y: -24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                  className={cn("relative mb-2 list-none overflow-hidden rounded-2xl border bg-card", flash === g.key ? "border-primary" : "border-border")}
                  style={{ boxShadow: flash === g.key ? "0 0 0 3px color-mix(in oklab, var(--primary) 25%, transparent), 0 0 28px -4px var(--primary)" : "none", transition: "box-shadow .6s, border-color .6s" }}>
                  <button disabled={!many} aria-expanded={many ? isOpen : undefined} onClick={() => setOpen(isOpen ? null : g.key)} className="flex w-full items-center gap-3 px-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default">
                    <span className="flex shrink-0 items-center" aria-hidden>{actors.slice(0, 4).map((a, i) => <Avatar key={a} name={a} i={i} />)}</span>
                    <span className="min-w-0 flex-1 text-sm leading-snug">
                      <span className="font-semibold">{names(g.items)}</span> <span className="text-muted-foreground">{VERB[g.kind]}</span> <span className="font-medium">{g.target}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><Icon size={12} />{ago(g.items[0].at, now)}
                        {many && <span className="inline-flex overflow-hidden rounded-full bg-primary px-1.5 font-semibold text-primary-foreground"><AnimatePresence mode="popLayout" initial={false}><motion.span key={g.items.length} initial={{ y: 10 }} animate={{ y: 0 }} exit={{ y: -10 }}>{g.items.length}</motion.span></AnimatePresence>&nbsp;events</span>}
                      </span>
                    </span>
                    {many && <ChevronDown size={16} className={cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="m-0 overflow-hidden border-t border-border p-0">
                        {g.items.map((it) => (
                          <li key={it.id} className="flex list-none items-center gap-2 px-4 py-2 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full" style={{ background: `var(--a${hue(it.actor)})` }} /><span className="font-medium text-foreground">{it.actor}</span> {VERB[it.kind]} {it.target}<span className="ml-auto">{ago(it.at, now)}</span></li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </div>
      <div className="sr-only" role="status" aria-live="polite">{live}</div>
    </div>
  )
}
