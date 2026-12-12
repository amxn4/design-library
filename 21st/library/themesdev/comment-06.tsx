"use client"
// A comment thread: each comment with its avatar, name, an optional tag ("Owner"), how long ago, the text and a Reply
// action. Replies hang off their parent on a connector line, indented one avatar column, and nest as deep as the data
// goes. A branch with replies folds with "Hide replies" and opens again with "Show 3 replies" (aria-expanded, with the
// first faces of who answered). Times read "2 hours ago" with the full date in the <time> element and its title; pass
// `now` to fix the clock (demos, shots), otherwise the visitor's clock is read after hydration and the full date shows
// until then.
import { useId, useState, useSyncExternalStore, type CSSProperties } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

export type CommentThreadPhoto = {
  src: string
  /** "contain": the whole photo, no crop. */
  fit?: "cover" | "contain"
}

export type CommentThreadAuthor = {
  name: string
  /** A square photo. Null: initials. */
  photo?: CommentThreadPhoto | null
  /** A short tag after the name ("Owner", "Customer"). Null: none. */
  tag?: string | null
}

export type CommentThreadComment = {
  id: string
  author: CommentThreadAuthor
  /** ISO date-time it was posted. */
  at: string
  /** The text. A blank line starts a new paragraph; @Name is set in medium weight. */
  body: string
  replies?: CommentThreadComment[]
}

export type CommentThreadProps = {
  /** Heading above the thread. Null: none (then `label` names the list). */
  title?: string | null
  /** Accessible name of the thread when there is no title. */
  label: string
  comments: CommentThreadComment[]
  /** Ids of comments whose replies start folded. */
  collapsed: string[]
  /** ISO date-time that counts as now, so relative times are fixed (demos, tests). Leave out to use the visitor's clock. */
  now?: string
  locale: string
  /** Time zone of the full dates. */
  timeZone: string
  /** Label of the reply action. Null: no reply action. */
  replyLabel?: string | null
  /** Called with the comment's id when Reply is pressed, so you can open your composer under it. */
  onReply?: (id: string) => void
  /** "3 replies": the count on the fold button. */
  repliesLabel: (count: number) => string
  showLabel: string
  hideLabel: string
  className?: string
}

const photo = (name: string): CommentThreadPhoto => ({ src: `https://www.themes.dev/r/ui/media/components/comment/comment-thread/${name}.webp` })

export const commentThreadDefaults: CommentThreadProps = {
  title: "Comments",
  label: "Comments",
  comments: [
    {
      id: "c1",
      author: { name: "Maren Vos", tag: "Owner" },
      at: "2026-11-27T08:10:00Z",
      body: "Kiln 2 is back from repair on Tuesday. Can we still fire the winter glaze mugs before the 7 December shipping date?",
      replies: [
        {
          id: "c2",
          author: { name: "Tomasz Nowak", photo: photo("tomasz") },
          at: "2026-11-27T08:42:00Z",
          body: "Yes, if we load it Wednesday morning. The firing takes 26 hours with the cool-down, so we unpack on Friday.",
        },
        {
          id: "c3",
          author: { name: "Sanne Visser", photo: photo("sanne") },
          at: "2026-11-27T09:15:00Z",
          body: "@Tomasz then I pack on Friday afternoon and the first 40 orders still go out on Saturday.",
        },
      ],
    },
    {
      id: "c4",
      author: { name: "Lotte de Wit", photo: photo("lotte") },
      at: "2026-11-27T10:05:00Z",
      body: "The newsletter promises shipping from 7 December. I will hold it until the date is firm.",
      replies: [
        { id: "c5", author: { name: "Maren Vos", tag: "Owner" }, at: "2026-11-27T10:20:00Z", body: "Good call. Send it on Friday once the kiln is unpacked." },
        {
          id: "c6",
          author: { name: "Joris Bakker", photo: photo("joris") },
          at: "2026-11-27T10:31:00Z",
          body: "I will add a line about the cobalt mugs: they ship a week later.",
        },
        {
          id: "c7",
          author: { name: "Aisha Rahman", photo: photo("aisha") },
          at: "2026-11-27T11:02:00Z",
          body: "Then I change the product page to say so today.",
        },
      ],
    },
  ],
  collapsed: ["c4"],
  locale: "en-GB",
  timeZone: "Europe/Amsterdam",
  replyLabel: "Reply",
  repliesLabel: (n) => (n === 1 ? "1 reply" : `${n} replies`),
  showLabel: "Show",
  hideLabel: "Hide",
}

/** A comment thread with replies on a connector line, folding branches and relative times. */
export function CommentThread(props: Partial<CommentThreadProps>) {
  const c = { ...commentThreadDefaults, ...props }
  const now = useNow(c.now)
  const [folded, setFolded] = useState<string[]>(c.collapsed)
  const toggle = (id: string) => setFolded((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))
  const count = c.comments.reduce((n, x) => n + 1 + countReplies(x), 0)
  const ctx: Ctx = { ...c, now, folded, toggle }
  const titleId = useId()
  return (
    <section
      aria-label={c.title ? undefined : c.label}
      aria-labelledby={c.title ? titleId : undefined}
      className={cn("flex flex-col gap-4 text-sm text-foreground", c.className)}
    >
      {c.title ? (
        <p id={titleId} className="font-medium">
          {c.title} <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
        </p>
      ) : null}
      <ul className="flex flex-col gap-5">
        {c.comments.map((x) => (
          <li key={x.id}>
            <CommentNode comment={x} ctx={ctx} />
          </li>
        ))}
      </ul>
    </section>
  )
}

type Ctx = Omit<CommentThreadProps, "now"> & { now: number | null; folded: string[]; toggle: (id: string) => void }

function CommentNode({ comment: x, ctx }: { comment: CommentThreadComment; ctx: Ctx }) {
  const replies = x.replies ?? []
  const open = !ctx.folded.includes(x.id)
  const total = countReplies(x)
  const faces = [...new Map(replies.map((r) => [r.author.name, r.author])).values()].slice(0, 3)
  const listId = `${x.id}-replies`
  return (
    <article aria-labelledby={`${x.id}-by`}>
      <div className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3">
        {replies.length && open ? <span aria-hidden="true" className="absolute top-9 bottom-0 left-4 w-px bg-border" /> : null}
        <Face author={x.author} />
        <div className="min-w-0 pb-1">
          <p className="flex min-h-8 flex-wrap items-center gap-x-2 leading-5">
            <span id={`${x.id}-by`} className="font-medium">
              {x.author.name}
            </span>
            {x.author.tag ? <span className="rounded-sm border border-border px-1.5 text-xs leading-5 text-muted-foreground">{x.author.tag}</span> : null}
            <When at={x.at} ctx={ctx} />
          </p>
          <div className="flex flex-col gap-2 leading-6 text-pretty break-words">
            {x.body.split(/\n\s*\n/).map((p, i) => (
              <p key={i}>{withMentions(p)}</p>
            ))}
          </div>
          {ctx.replyLabel || replies.length ? (
            <div className="mt-0.5 flex flex-wrap items-center gap-x-4">
              {ctx.replyLabel ? (
                <button type="button" onClick={() => ctx.onReply?.(x.id)} className={textButton}>
                  {ctx.replyLabel}
                  <span className="sr-only"> to {x.author.name}</span>
                </button>
              ) : null}
              {replies.length ? (
                <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => ctx.toggle(x.id)} className={cn(textButton, "gap-1.5")}>
                  {open ? <ChevronDown aria-hidden="true" className="size-4" /> : <ChevronRight aria-hidden="true" className="size-4" />}
                  {open ? null : (
                    <span aria-hidden="true" className="flex -space-x-1">
                      {faces.map((a) => (
                        <Face key={a.name} author={a} small />
                      ))}
                    </span>
                  )}
                  {open ? ctx.hideLabel : ctx.showLabel} {ctx.repliesLabel(total)}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      {replies.length ? (
        <ul id={listId} hidden={!open} aria-label={`${ctx.repliesLabel(total)} to ${x.author.name}`} className="ml-4">
          {replies.map((r, i) => (
            <li key={r.id} className="relative pt-3 pl-7">
              {i < replies.length - 1 ? <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-border" /> : null}
              <span aria-hidden="true" className="absolute top-0 left-0 h-7 w-6 rounded-bl-xl border-b border-l border-border" />
              <CommentNode comment={r} ctx={ctx} />
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

const textButton =
  "inline-flex min-h-6 items-center rounded-sm text-xs font-medium text-muted-foreground outline-none hover:text-foreground hover:underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"

function Face({ author, small }: { author: CommentThreadAuthor; small?: boolean }) {
  const size = small ? "size-5 ring-2 ring-background" : "size-8 ring-1 ring-border"
  return author.photo ? (
    <img
      src={author.photo.src}
      alt=""
      width={small ? 20 : 32}
      height={small ? 20 : 32}
      loading="lazy"
      style={photoFit(author.photo)}
      className={cn("shrink-0 rounded-full bg-muted", size)}
    />
  ) : (
    <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground", size, small && "border border-border")}>
      {small ? author.name[0] : initials(author.name)}
    </span>
  )
}

function When({ at, ctx }: { at: string; ctx: Ctx }) {
  const full = new Intl.DateTimeFormat(ctx.locale, { dateStyle: "medium", timeStyle: "short", timeZone: ctx.timeZone }).format(new Date(at))
  return (
    <time dateTime={at} title={full} className="text-xs text-muted-foreground tabular-nums">
      {ctx.now == null ? full : relativeTime(at, ctx.now, ctx.locale)}
    </time>
  )
}

function withMentions(text: string) {
  return text.split(/(@[A-Z][\p{L}-]*)/u).map((part, i) =>
    i % 2 ? (
      <span key={i} className="font-medium">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

function photoFit(p: CommentThreadPhoto): CSSProperties {
  return { objectFit: p.fit === "contain" ? "contain" : "cover" }
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((ch) => ch === ch.toUpperCase())
    .slice(0, 2)
    .join("")

function countReplies(x: CommentThreadComment): number {
  return (x.replies ?? []).reduce((n, r) => n + 1 + countReplies(r), 0)
}

/** "2 hours ago", "yesterday": the gap between `iso` and `now`, in the largest unit that fits. */
function relativeTime(iso: string, now: number, locale: string) {
  const s = (new Date(iso).getTime() - now) / 1000
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ]
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit)
  return rtf.format(0, "minute")
}

// The visitor's clock, by the minute, read after hydration (null on the server and during hydration).
const subscribe = (onChange: () => void) => {
  const t = setInterval(onChange, 60_000)
  return () => clearInterval(t)
}
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000
const noClock = () => null
function useNow(now?: string) {
  const live = useSyncExternalStore(subscribe, minuteNow, noClock)
  return now ? Date.parse(now) : live
}
