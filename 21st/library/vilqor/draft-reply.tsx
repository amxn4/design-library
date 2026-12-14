"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
@media (prefers-reduced-motion:no-preference){.mn-dr-in{animation:mn-dr-in .5s ease both}}
@keyframes mn-dr-in{from{opacity:0}}
`

export type DraftTone = {
  key: string
  /** The switch's label: "Warm", "Brief", "Formal". */
  label: string
  /** The same reply, written in this tone. */
  body: string
}

export interface DraftReplyProps extends React.HTMLAttributes<HTMLDivElement> {
  to: string
  subject: string
  tones: DraftTone[]
  defaultTone?: string
  onToneChange?: (key: string) => void
  /** Called with the chosen tone when the reply is approved. */
  onApprove?: (key: string) => void
  labels?: { to?: string; subject?: string; tone?: string; approve?: string; approved?: string; note?: string }
}

/** A drafted reply with a tone switch: pick Warm, Brief or Formal and the same reply is rewritten. Nothing goes out until it is approved. */
export function DraftReply({ to, subject, tones, defaultTone, onToneChange, onApprove, labels, className, ...props }: DraftReplyProps) {
  const l = { to: "To", subject: "Subject", tone: "Tone", approve: "Approve", approved: "Approved", note: "Nothing is sent until you approve it.", ...labels }
  const [tone, setTone] = React.useState(defaultTone ?? tones[0]?.key)
  const [approved, setApproved] = React.useState(false)
  const [moved, setMoved] = React.useState(false)
  const radios = React.useRef<(HTMLButtonElement | null)[]>([])
  const index = Math.max(0, tones.findIndex((t) => t.key === tone))

  const pick = (i: number, focus = false) => {
    const n = (i + tones.length) % tones.length
    setTone(tones[n].key)
    setApproved(false)
    setMoved(true)
    onToneChange?.(tones[n].key)
    if (focus) radios.current[n]?.focus()
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    pick(to, true)
  }

  return (
    <div className={cn("w-full rounded-2xl bg-background/60 p-4 md:p-5", className)} {...props}>
      <style>{css}</style>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12.5px]">
          <dt className="text-muted-foreground/80">{l.to}</dt>
          <dd className="text-muted-foreground">{to}</dd>
          <dt className="text-muted-foreground/80">{l.subject}</dt>
          <dd className="text-muted-foreground">{subject}</dd>
        </dl>
        <div role="radiogroup" aria-label={l.tone} onKeyDown={onKeyDown} className="flex rounded-full bg-foreground/[0.06] p-1">
          {tones.map((t, i) => (
            <button
              key={t.key}
              ref={(el) => {
                radios.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={i === index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => pick(i)}
              className={cn(
                "h-7 rounded-full px-3 text-[12.5px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:h-11 max-md:px-3.5 max-md:text-[13.5px]",
                i === index ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <p key={tone} aria-live="polite" className={cn("mt-4 min-h-[96px] text-[14px] leading-6 text-foreground", moved && "mn-dr-in")}>
        {tones[index]?.body}
      </p>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          disabled={approved}
          onClick={() => {
            setApproved(true)
            onApprove?.(tones[index].key)
          }}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-medium transition-[opacity,background-color] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none max-md:h-11 max-md:px-5 max-md:text-[14px]",
            approved ? "bg-foreground/[0.08] text-foreground" : "bg-primary text-primary-foreground hover:opacity-90",
          )}
        >
          {approved && <Check className="size-3.5 text-emerald-500 dark:text-emerald-400" strokeWidth={2.25} aria-hidden="true" />}
          {approved ? l.approved : l.approve}
        </button>
        <span className="text-[12px] text-muted-foreground/80">{l.note}</span>
      </div>
    </div>
  )
}

export default DraftReply
