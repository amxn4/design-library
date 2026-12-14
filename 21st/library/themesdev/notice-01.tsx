import type { ReactNode } from "react"
import { Info, Lightbulb, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type NoticeCalloutKind = "note" | "tip" | "caution"

export type NoticeCalloutProps = {
  /** note (info), tip (success) or caution (warning) */
  kind: NoticeCalloutKind
  /** the lead-in word; defaults to "Note", "Tip" or "Caution" */
  label?: string
  /** an optional title after the lead-in */
  title?: string
  /** the prose: paragraphs, lists, links, inline code and code blocks */
  children?: ReactNode
  className?: string
}

export const noticeCalloutDefaults: NoticeCalloutProps = {
  kind: "note",
}

const KIND: Record<NoticeCalloutKind, { icon: typeof Info; word: string; ground: string; ink: string }> = {
  note: { icon: Info, word: "Note", ground: "border-info/30 bg-info/5", ink: "text-info" },
  tip: { icon: Lightbulb, word: "Tip", ground: "border-success/30 bg-success/5", ink: "text-success" },
  caution: { icon: TriangleAlert, word: "Caution", ground: "border-warning/30 bg-warning/5", ink: "text-warning" },
}

const link =
  "rounded-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50"

const BODY: Record<NoticeCalloutKind, ReactNode> = {
  note: (
    <p>
      Keys created before 1 March use the old format. They keep working, but you can't rotate them from the dashboard.{" "}
      <a href="#keys" className={link}>
        Read about key formats
      </a>
    </p>
  ),
  tip: (
    <p>
      Pass <code>--dry-run</code> to see which files the command would change before it writes anything.
    </p>
  ),
  caution: (
    <p>
      Deleting a workspace removes its projects and history for everyone in it. This can't be undone, so export what you
      need first.
    </p>
  ),
}

/** A docs callout with a tint, an icon and a lead-in label; the kind picks note, tip or caution. Prose children allowed. */
export function NoticeCallout(props: Partial<NoticeCalloutProps>) {
  const c = { ...noticeCalloutDefaults, ...props }
  const k = KIND[c.kind]
  const Icon = k.icon
  const label = c.label ?? k.word
  return (
    <aside
      aria-label={label}
      className={cn("rounded-lg border px-4 py-3 text-sm text-foreground", k.ground, c.className)}
    >
      <p className="flex items-center gap-2">
        <Icon aria-hidden="true" className={cn("size-4 shrink-0", k.ink)} />
        <span className={cn("font-medium", k.ink)}>{label}</span>
        {c.title ? <span className="font-medium text-foreground">{c.title}</span> : null}
      </p>
      <div
        className={cn(
          "mt-1.5 flex flex-col gap-2 pl-6 leading-6 text-foreground/80",
          "[&_a]:rounded-sm [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:outline-none [&_a:hover]:decoration-2 [&_a:focus-visible]:ring-3 [&_a:focus-visible]:ring-ring/50",
          "[&_strong]:font-medium [&_strong]:text-foreground",
          "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5",
          "[&_code]:rounded-sm [&_code]:border [&_code]:border-border [&_code]:bg-background [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-foreground",
          "[&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-border [&_pre]:bg-background [&_pre]:p-3 [&_pre]:leading-5",
          "[&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
        )}
      >
        {c.children ?? BODY[c.kind]}
      </div>
    </aside>
  )
}
