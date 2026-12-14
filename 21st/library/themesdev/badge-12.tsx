import { cn } from "@/lib/utils"

// Status pill: a dot and a word. The word carries the meaning; the dot's colour and shape only repeat it (solid for a
// running state, hollow for a paused or waiting one), so the pill reads the same without colour. Tints are light in
// both modes and semantic only: success, warning, error, plus a neutral tone for everything else.

export type BadgeStatusPillTone = "success" | "warning" | "error" | "neutral"

export type BadgeStatusPillProps = {
  /** the status in a word or two */
  label: string
  tone: BadgeStatusPillTone
  /** hollow dot for states that are waiting or stopped rather than running */
  hollow?: boolean
  /** read before the label by screen readers, e.g. "Status:" */
  srPrefix?: string
  className?: string
}

export const badgeStatusPillDefaults: BadgeStatusPillProps = {
  label: "Active",
  tone: "success",
  srPrefix: "Status:",
}

const tones: Record<BadgeStatusPillTone, { pill: string; dot: string; ring: string }> = {
  success: {
    pill: "border-success/30 bg-success/10 text-foreground",
    dot: "bg-success",
    ring: "border-success",
  },
  warning: {
    pill: "border-warning/30 bg-warning/10 text-foreground",
    dot: "bg-warning",
    ring: "border-warning",
  },
  error: {
    pill: "border-destructive/30 bg-destructive/10 text-foreground",
    dot: "bg-destructive",
    ring: "border-destructive",
  },
  neutral: {
    pill: "border-border bg-muted/60 text-foreground",
    dot: "bg-muted-foreground",
    ring: "border-muted-foreground",
  },
}

/** A dot plus a word for the state of a job, a subscription or a service: Active, Paused, Failed. */
export function BadgeStatusPill(props: Partial<BadgeStatusPillProps>) {
  const c = { ...badgeStatusPillDefaults, ...props }
  const t = tones[c.tone]
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border pr-2.5 pl-2 text-xs leading-none font-medium whitespace-nowrap",
        t.pill,
        c.className
      )}
    >
      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", c.hollow ? cn("border-[1.5px]", t.ring) : t.dot)} />
      {c.srPrefix ? <span className="sr-only">{c.srPrefix} </span> : null}
      {c.label}
    </span>
  )
}
