import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type NoticeInlineTone = "info" | "success" | "warning" | "error"

export type NoticeInlineProps = {
  tone: NoticeInlineTone
  /** the line itself; keep it to one or two sentences */
  message: string
  linkHref?: string
  linkLabel?: string
  className?: string
}

export const noticeInlineDefaults: NoticeInlineProps = {
  tone: "info",
  message: "We only use your phone number to text you about this delivery.",
  linkHref: "#privacy",
  linkLabel: "Privacy",
}

const TONE: Record<NoticeInlineTone, { icon: typeof Info; word: string; ground: string; ink: string; wordInk?: string }> = {
  info: { icon: Info, word: "Note", ground: "bg-info/5", ink: "text-info" },
  success: { icon: CircleCheck, word: "Done", ground: "bg-success/5", ink: "text-success" },
  warning: { icon: TriangleAlert, word: "Check", ground: "bg-warning/5", ink: "text-warning" },
  error: { icon: CircleAlert, word: "Error", ground: "bg-destructive/5", ink: "text-destructive", wordInk: "text-foreground" },
}

/** One quiet line of information inside a form or page, with an icon and word for its tone and an optional link. */
export function NoticeInline(props: Partial<NoticeInlineProps>) {
  const c = { ...noticeInlineDefaults, ...props }
  const t = TONE[c.tone]
  const Icon = t.icon
  const error = c.tone === "error"
  return (
    <div
      role={error ? "alert" : undefined}
      className={cn(
        "flex items-start gap-2 rounded-md px-3 py-2 text-sm",
        t.ground, "text-foreground",
        c.className,
      )}
    >
      <Icon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", t.ink)} />
      <p className="min-w-0 flex-1">
        <span className={cn("font-medium", t.wordInk ?? t.ink)}>{t.word}: </span>
        {c.message}
        {c.linkHref && c.linkLabel ? (
          <>
            {" "}
            <a
              href={c.linkHref}
              className="rounded-sm font-medium whitespace-nowrap underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {c.linkLabel}
            </a>
          </>
        ) : null}
      </p>
    </div>
  )
}
