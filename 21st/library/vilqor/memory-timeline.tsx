"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type MemoryEntry = {
  /** A short day or time, set in small mono capitals: "Mon", "Tonight". */
  when: string
  /** The note; [bracketed] words become quiet tags, so the same names can recur from entry to entry. */
  text: string
}

export interface MemoryTimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  entries: MemoryEntry[]
  /** The entry that is happening now: highlighted, with a ring in the accent at the end of the thread. */
  current?: MemoryEntry
}

/** Text with [bracketed] names set as quiet tags. */
function Tagged({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith("[") && part.endsWith("]") ? (
          <span key={i} className="rounded-md bg-foreground/[0.06] px-1.5 py-px whitespace-nowrap text-foreground">
            {part.slice(1, -1)}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** A thread through past entries, each a dot with a day and a note, ending in the one happening now. */
export function MemoryTimeline({ entries, current, className, ...props }: MemoryTimelineProps) {
  // phones put the day above its line, so the note keeps the full width
  const day = "w-[60px] shrink-0 pt-px font-mono text-[11px] leading-5 tracking-[0.08em] text-muted-foreground/80 uppercase max-md:w-auto"
  return (
    <ol className={cn("grid gap-4", className)} {...props}>
      {entries.map((n, i) => {
        const last = i === entries.length - 1
        return (
          <li key={`${n.when}-${i}`} className="relative flex gap-3 pl-6 text-[13.5px] leading-5 text-muted-foreground max-md:flex-col max-md:gap-0.5">
            <span aria-hidden="true" className="absolute top-[7px] left-0 size-2 rounded-full bg-muted-foreground/70" />
            {/* the thread runs on to the next dot; the current entry's dot sits lower, inside its panel */}
            {(!last || current) && (
              <span aria-hidden="true" className={cn("absolute top-[19px] left-[3.5px] w-px bg-foreground/15", last ? "-bottom-[30px]" : "-bottom-[19px]")} />
            )}
            <span className={day}>{n.when}</span>
            <span className="min-w-0">
              <Tagged text={n.text} />
            </span>
          </li>
        )
      })}
      {current && (
        <li aria-current="step" className="relative flex gap-3 rounded-xl bg-background/60 py-3 pr-3.5 pl-6 text-[13.5px] leading-5 text-foreground max-md:flex-col max-md:gap-0.5">
          <span aria-hidden="true" className="absolute top-[18px] left-[-1px] size-2.5 rounded-full border-2 border-primary bg-background" />
          <span className={cn(day, "text-primary")}>{current.when}</span>
          <span className="min-w-0">
            <Tagged text={current.text} />
          </span>
        </li>
      )}
    </ol>
  )
}

export default MemoryTimeline
