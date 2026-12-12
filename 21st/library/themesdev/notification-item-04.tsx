"use client"

import { useState } from "react"
import { Archive, AtSign, Check, FileText, Mail, MessageSquare, Rocket, ShieldAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type NotificationInboxRowKind = "comment" | "mention" | "document" | "release" | "security"

export type NotificationInboxRowProps = {
  /** unique on the page; the title id hangs off it */
  id: string
  /** picks the icon: comment, mention, document, release or security */
  kind: NotificationInboxRowKind
  title: string
  /** one line of detail under the title */
  body: string
  /** where the notification leads */
  href: string
  /** ISO date-time the notification arrived */
  at: string
  /** ISO date-time that counts as "now", so the relative time is the same on server and client */
  now: string
  locale: string
  /** read on first render; the row keeps its own state after that */
  read: boolean
  /** called with the new read state when the visitor marks it read or unread */
  onReadChange?: (read: boolean) => void
  /** called when the visitor archives the row */
  onArchive?: () => void
  className?: string
}

export const notificationInboxRowDefaults: NotificationInboxRowProps = {
  id: "inbox-row",
  kind: "comment",
  title: "Mara Oost commented on Q4 roadmap",
  body: "“Can we move the pricing page work to week 49? Design needs one more round.”",
  href: "#q4-roadmap",
  at: "2026-11-24T09:12:00Z",
  now: "2026-11-24T09:30:00Z",
  locale: "en-GB",
  read: false,
}

const ICONS: Record<NotificationInboxRowKind, typeof Mail> = {
  comment: MessageSquare,
  mention: AtSign,
  document: FileText,
  release: Rocket,
  security: ShieldAlert,
}

/** One row of a notification inbox: icon, text, relative time, an unread dot and mark-read and archive actions. */
export function NotificationInboxRow(props: Partial<NotificationInboxRowProps>) {
  const c = { ...notificationInboxRowDefaults, ...props }
  const [read, setRead] = useState(c.read)
  const [archived, setArchived] = useState(false)
  const Icon = ICONS[c.kind]
  const when = relativeTime(c.at, c.now, c.locale)

  const toggleRead = () => {
    setRead(!read)
    c.onReadChange?.(!read)
  }

  return (
    <div className={cn("text-sm", c.className)}>
      <div role="status" aria-live="polite" aria-atomic="true" className={cn(archived ? "flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 py-1.5 pr-1.5 pl-4" : "sr-only")}>
        {archived ? (
          <>
            <span className="text-foreground/80">Notification archived.</span>
            <Button variant="ghost" size="lg" className="px-3 hover:bg-foreground/5" onClick={() => setArchived(false)}>
              Undo
            </Button>
          </>
        ) : null}
      </div>
      {archived ? null : (
        <article
          aria-labelledby={`${c.id}-title`}
          className={cn(
            "group/row relative flex items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/60 motion-reduce:transition-none",
            read ? "bg-background" : "bg-muted/40",
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-foreground" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
            <h3 id={`${c.id}-title`} className={cn("text-sm", read ? "font-normal text-foreground/80" : "font-medium text-foreground")}>
              <a
                href={c.href}
                className="rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {c.title}
              </a>
            </h3>
            <p className="line-clamp-2 text-foreground/80">{c.body}</p>
            <p className="flex items-center gap-2 text-xs text-foreground/80">
              <time dateTime={c.at} className="tabular-nums">
                {when}
              </time>
              {read ? null : (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-foreground">Unread</span>
                </>
              )}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <span aria-hidden="true" className={cn("mr-1 size-2 rounded-full bg-primary", read && "invisible")} />
            <Button
              variant="ghost"
              size="icon-lg"
              className="hover:bg-foreground/5"
              aria-label={read ? "Mark as unread" : "Mark as read"}
              title={read ? "Mark as unread" : "Mark as read"}
              onClick={toggleRead}
            >
              {read ? <Mail aria-hidden="true" className="size-4" /> : <Check aria-hidden="true" className="size-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon-lg"
              className="hover:bg-foreground/5"
              aria-label="Archive"
              title="Archive"
              onClick={() => {
                setArchived(true)
                c.onArchive?.()
              }}
            >
              <Archive aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </article>
      )}
    </div>
  )
}

/** "18 min. ago", "yesterday": the gap between `iso` and `now`, in the largest unit that fits. */
export function relativeTime(iso: string, now: string, locale: string) {
  const s = (new Date(iso).getTime() - new Date(now).getTime()) / 1000
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" })
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ]
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit)
  return rtf.format(0, "second")
}
