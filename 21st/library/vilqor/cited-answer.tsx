"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type CitedSource = {
  /** The number shown on the badge. */
  n: number
  /** What the source is. */
  title: string
  /** Where it lives. */
  where: string
}

export type CitedPart = {
  text: string
  /** The number of the source this part ends with. */
  cite?: number
}

export interface CitedAnswerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The answer in parts; a part with `cite` ends with that source's badge. */
  parts: CitedPart[]
  sources: CitedSource[]
  /** What screen readers hear on each badge; {n} and {title} are filled in. */
  citeLabel?: string
  /** The numbered list of sources under the answer. */
  showList?: boolean
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m))

/** A numbered source badge. Hover or focus shows where the line came from; on a phone a tap does. */
function Cite({ source, label }: { source: CitedSource; label: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <TooltipPrimitive.Root open={open} onOpenChange={setOpen} delayDuration={80}>
      <TooltipPrimitive.Trigger
        type="button"
        aria-label={label}
        onClick={(e) => {
          // a tap opens and never toggles: on touch screens the tap focuses the badge first, which already opens it
          e.preventDefault()
          setOpen(true)
        }}
        className="relative ml-[0.15em] inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary/15 px-1 align-[0.45em] font-mono text-[10px] leading-none text-primary tabular-nums transition-colors before:absolute before:-inset-x-3.5 before:-inset-y-1.5 before:content-[''] hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=delayed-open]:bg-primary data-[state=delayed-open]:text-primary-foreground data-[state=instant-open]:bg-primary data-[state=instant-open]:text-primary-foreground"
      >
        {source.n}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side="top"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 max-w-[240px] rounded-md bg-foreground px-2.5 py-1.5 text-[12px] leading-4 text-background shadow-md"
        >
          <span className="block font-medium">{source.title}</span>
          <span className="mt-0.5 block opacity-70">{source.where}</span>
          <TooltipPrimitive.Arrow className="fill-foreground" width={10} height={5} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

/**
 * An answer where every claim carries a numbered source. Hover, focus or tap a number to see where the line came from;
 * the sources are listed underneath.
 */
export function CitedAnswer({ parts, sources, citeLabel = "Source {n}: {title}", showList = true, className, ...props }: CitedAnswerProps) {
  const byNumber = new Map(sources.map((s) => [s.n, s]))
  return (
    <TooltipPrimitive.Provider delayDuration={80}>
      <div className={cn("w-full", className)} {...props}>
        <p className="text-[17px] leading-8 text-foreground max-md:text-[15px] max-md:leading-7">
          {parts.map((p, i) => {
            const src = p.cite ? byNumber.get(p.cite) : undefined
            if (!src) return <span key={i}>{p.text}</span>
            // the badge stays on the line of the word before it
            const cut = p.text.lastIndexOf(" ") + 1
            return (
              <span key={i}>
                {p.text.slice(0, cut)}
                <span className="whitespace-nowrap">
                  {p.text.slice(cut)}
                  <Cite source={src} label={fill(citeLabel, { n: src.n, title: src.title })} />
                </span>
              </span>
            )
          })}
        </p>
        {showList && (
          <ol className="mt-4 grid gap-1.5">
            {sources.map((src) => (
              <li key={src.n} className="flex min-w-0 items-baseline gap-2.5 text-[12.5px] leading-5">
                <span className="font-mono text-primary tabular-nums">{src.n}</span>
                <span className="min-w-0 truncate text-muted-foreground">{src.title}</span>
                <span className="ml-auto shrink-0 text-muted-foreground/70 max-sm:hidden">{src.where}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </TooltipPrimitive.Provider>
  )
}

export default CitedAnswer
