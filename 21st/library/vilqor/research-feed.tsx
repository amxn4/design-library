"use client"

import * as React from "react"
import { Check, FileText, LoaderCircle, Telescope } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ResearchRow = {
  title: string
  /** Where the source lives, in mono type on the right. */
  where: string
  /** Still being read: shows a spinner instead of a check. */
  reading?: boolean
}

export interface ResearchFeedProps extends React.HTMLAttributes<HTMLDivElement> {
  rows: ResearchRow[]
  /** The list's label, top left. */
  label?: string
  /** The status chip, top right. */
  status?: string
  /** The two counters under the list, such as "212 read" and "14 kept". */
  read?: string
  kept?: string
  /** What screen readers hear on the spinner and on the check. */
  readingLabel?: string
  keptLabel?: string
  /** Fade the list out towards the bottom. */
  fade?: boolean
}

/**
 * A live research list: the sources an agent has read, a check on the ones it kept and a spinner on the one it is reading now,
 * with a status chip and two counters.
 */
export function ResearchFeed({
  rows,
  label = "Sources",
  status = "Reading",
  read,
  kept,
  readingLabel = "reading",
  keptLabel = "kept",
  fade = true,
  className,
  ...props
}: ResearchFeedProps) {
  return (
    <div className={cn("w-full", className)} {...props}>
      <p className="mb-3 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground/80 uppercase">{label}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[11.5px] text-primary">
          <Telescope className="size-3.5" strokeWidth={1.75} aria-hidden="true" /> {status}
        </span>
      </p>
      <ul className={cn("grid gap-2", fade && "[mask-image:linear-gradient(to_bottom,black_70%,transparent)]")}>
        {rows.map((row) => (
          <li key={row.title + row.where} className="flex min-w-0 items-center gap-3 rounded-xl bg-background/60 px-3.5 py-2.5">
            <FileText className="size-4 shrink-0 text-muted-foreground/80" strokeWidth={1.75} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-[13.5px] text-foreground">{row.title}</span>
            <span className="hidden font-mono text-[11.5px] text-muted-foreground/80 tabular-nums sm:block">{row.where}</span>
            {row.reading ? (
              <LoaderCircle className="size-4 shrink-0 text-primary motion-safe:animate-spin" strokeWidth={1.75} aria-label={readingLabel} role="img" />
            ) : (
              <Check className="size-4 shrink-0 text-emerald-500 dark:text-emerald-400" strokeWidth={2} aria-label={keptLabel} role="img" />
            )}
          </li>
        ))}
      </ul>
      {(read || kept) && (
        <p className="mt-3 flex gap-3 font-mono text-[12px] text-muted-foreground/80 tabular-nums">
          {read && <span>{read}</span>}
          {kept && <span className="text-primary">{kept}</span>}
        </p>
      )}
    </div>
  )
}

export default ResearchFeed
