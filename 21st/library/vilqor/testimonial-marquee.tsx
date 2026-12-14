"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Card material, the light from above on every fourth card, the drifting rows and the shelf effect on hover.
const tile = "linear-gradient(180deg,color-mix(in oklab,var(--color-card) 80%,var(--color-background)),color-mix(in oklab,var(--color-card) 62%,var(--color-background)))"
const edge = "inset 0 1px 0 0 color-mix(in oklab,var(--color-foreground) 9%,transparent),inset 0 0 0 1px color-mix(in oklab,var(--color-foreground) 4.5%,transparent)"
const css = `
.mn-tm-row{-webkit-mask-image:linear-gradient(to right,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(to right,transparent,#000 14%,#000 86%,transparent)}
.mn-tm-track{display:flex;width:max-content}
.mn-tm-card{position:relative;border-radius:24px;background:${tile};box-shadow:${edge},0 1px 1px rgb(0 0 0 / .25),0 14px 28px -18px rgb(0 0 0 / .55);transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .4s ease,box-shadow .5s ease}
.mn-tm-lit{background:radial-gradient(70% 55% at 50% 0%,color-mix(in oklab,var(--color-primary) 11%,transparent),transparent 70%),${tile}}
.mn-tm-lit::after{content:"";position:absolute;top:0;left:14%;right:14%;height:1px;pointer-events:none;background:linear-gradient(90deg,transparent,color-mix(in oklab,var(--color-primary) 75%,white),transparent)}
.mn-tm-poster{background:radial-gradient(90% 120% at var(--mn-gx,50%) 0%,color-mix(in oklab,var(--color-primary) 9%,transparent),transparent 65%)}
.mn-tm-serif{font-family:var(--font-display,var(--font-serif,ui-serif,Georgia,serif))}
@media (prefers-reduced-motion:no-preference){.mn-tm-track{animation:mn-tm-run var(--mn-tm-d,210s) linear infinite}.mn-tm-back{animation-direction:reverse}}
@media (hover:hover){
.mn-tm-pause:hover .mn-tm-track{animation-play-state:paused}
.mn-tm-pause:hover .mn-tm-card{opacity:.45}
.mn-tm-pause .mn-tm-card:hover{opacity:1;transform:scale(1.04);box-shadow:${edge},0 2px 2px rgb(0 0 0 / .25),0 24px 44px -22px rgb(0 0 0 / .65)}
}
@keyframes mn-tm-run{to{transform:translateX(-50%)}}
`

/** Wordmarks set in different voices, so a row of made-up companies reads like real logos. */
const VOICES = [
  "mn-tm-serif text-[25px] italic tracking-[-0.02em]",
  "text-[20px] font-semibold tracking-[-0.03em]",
  "font-mono text-[13px] tracking-[0.2em] uppercase",
  "text-[24px] font-light tracking-[-0.02em] lowercase",
  "text-[21px] font-bold tracking-[-0.04em]",
  "mn-tm-serif text-[19px] tracking-[0.08em] uppercase",
  "mn-tm-serif text-[24px] font-semibold tracking-[-0.03em]",
  "text-[15px] font-medium tracking-[0.24em] uppercase",
]

export type Testimonial = {
  quote: string
  name: string
  role: string
  /** Set as a wordmark at the top of the card. */
  company: string
}

export interface TestimonialMarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  items: Testimonial[]
  /** Two rows drift in opposite directions; one row takes every quote. */
  rows?: 1 | 2
  /** Seconds for one full loop of a row; larger is slower. */
  duration?: number
  /** Pointing at a row pauses it; the card under the pointer comes forward and the rest step back. */
  pauseOnHover?: boolean
  /** How many copies of the quotes each half of a row holds, so the row is wider than the screen. */
  repeat?: number
}

function Card({ it, i, voice, hidden }: { it: Testimonial; i: number; voice: number; hidden?: boolean }) {
  const lit = i % 4 === 1
  const initials = it.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
  return (
    <figure aria-hidden={hidden || undefined} className={cn("mn-tm-card pointer-events-auto flex w-[280px] shrink-0 cursor-default flex-col overflow-hidden select-none md:w-[340px]", lit && "mn-tm-lit")}>
      {!lit && <div aria-hidden="true" className="mn-tm-poster absolute inset-x-0 top-0 h-[120px]" style={{ "--mn-gx": `${18 + ((i * 29) % 64)}%` } as React.CSSProperties} />}
      <div className="relative flex flex-1 flex-col px-6 pt-6 pb-5">
        <span className={cn(VOICES[voice % VOICES.length], "self-start leading-none text-foreground/90")}>{it.company}</span>
        <blockquote className="mn-tm-serif mt-5 text-[17.5px] leading-[26px] font-[350] tracking-[-0.005em] text-foreground">“{it.quote}”</blockquote>
        <figcaption className="mt-auto flex items-center gap-3 pt-5">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-primary/15 font-mono text-[11px] text-primary">
            {initials}
          </span>
          <span>
            <span className="block text-[14px] font-medium text-foreground">{it.name}</span>
            <span className="block text-[12.5px] text-muted-foreground/80">{it.role}</span>
          </span>
        </figcaption>
      </div>
    </figure>
  )
}

function Row({ items, offset, voices, back, repeat }: { items: Testimonial[]; offset: number; voices: Map<string, number>; back?: boolean; repeat: number }) {
  return (
    // tall padding, pulled back by a negative margin, leaves room for the shadows and the hover lift
    <div className="mn-tm-row pointer-events-none -my-12 overflow-hidden py-16">
      <div className={cn("mn-tm-track", back && "mn-tm-back")}>
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-stretch gap-4 pr-4">
            {Array.from({ length: repeat }, (_, k) =>
              items.map((it, i) => <Card key={`${k}-${i}`} it={it} i={offset + i} voice={voices.get(it.company) ?? i} hidden={half > 0 || k > 0} />),
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Two shelves of quotes drifting in opposite directions. Point at one and it comes forward. */
export function TestimonialMarquee({ items, rows = 2, duration = 210, pauseOnHover = true, repeat = 3, className, style, ...props }: TestimonialMarqueeProps) {
  const voices = new Map([...new Set(items.map((it) => it.company))].map((c, i) => [c, i]))
  const half = Math.ceil(items.length / 2)
  const sets = rows === 2 && items.length > 1 ? [items.slice(0, half), items.slice(half)] : [items]
  return (
    <div className={cn("grid w-full", pauseOnHover && "mn-tm-pause", className)} style={{ "--mn-tm-d": `${duration}s`, ...style } as React.CSSProperties} {...props}>
      <style>{css}</style>
      {sets.map((set, r) => (
        <Row key={r} items={set} offset={r === 0 ? 0 : half} voices={voices} back={r === 1} repeat={repeat} />
      ))}
    </div>
  )
}

export default TestimonialMarquee
