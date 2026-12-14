"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
.mn-lm-row{-webkit-mask-image:linear-gradient(to right,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(to right,transparent,#000 14%,#000 86%,transparent)}
.mn-lm-track{display:flex;width:max-content}
.mn-lm-serif{font-family:var(--font-display,var(--font-serif,ui-serif,Georgia,serif))}
@media (prefers-reduced-motion:no-preference){.mn-lm-track{animation:mn-lm-run var(--mn-lm-d,132s) linear infinite}.mn-lm-back{animation-direction:reverse}}
@media (hover:hover){.mn-lm-pause:hover .mn-lm-track{animation-play-state:paused}}
@keyframes mn-lm-run{to{transform:translateX(-50%)}}
`

/** Each name gets its own type voice, so a row of words reads like a row of logos. */
const VOICES = [
  "mn-lm-serif text-[25px] italic tracking-[-0.02em]",
  "text-[20px] font-semibold tracking-[-0.03em]",
  "font-mono text-[13px] tracking-[0.2em] uppercase",
  "text-[24px] font-light tracking-[-0.02em] lowercase",
  "text-[21px] font-bold tracking-[-0.04em]",
  "mn-lm-serif text-[19px] tracking-[0.08em] uppercase",
  "mn-lm-serif text-[24px] font-semibold tracking-[-0.03em]",
  "text-[15px] font-medium tracking-[0.24em] uppercase",
]

export interface LogoMarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Names are set as wordmarks in eight type voices; pass elements (an <img>, an <svg>) to use real logos. */
  logos: React.ReactNode[]
  /** A small label above the row, such as "Trusted by". */
  label?: string
  /** Seconds for one full loop; larger is slower. */
  duration?: number
  /** Drift to the right instead of the left. */
  reverse?: boolean
  /** Pointing at the row pauses it. */
  pauseOnHover?: boolean
  /** How many copies each half holds, so the row is wider than any screen. */
  repeat?: number
}

/** A row of customer wordmarks drifting past, faded at both ends. Hover to pause. */
export function LogoMarquee({ logos, label, duration = 132, reverse, pauseOnHover = true, repeat = 3, className, style, ...props }: LogoMarqueeProps) {
  return (
    <div className={cn("w-full", className)} style={{ "--mn-lm-d": `${duration}s`, ...style } as React.CSSProperties} {...props}>
      <style>{css}</style>
      {label && <p className="mb-8 text-center font-mono text-[12px] tracking-[0.16em] text-muted-foreground uppercase">{label}</p>}
      <div className={cn("mn-lm-row overflow-hidden", pauseOnHover && "mn-lm-pause")}>
        <div className={cn("mn-lm-track", reverse && "mn-lm-back")}>
          {[0, 1].map((half) => (
            <ul key={half} aria-hidden={half > 0 || undefined} className="flex shrink-0 items-center gap-x-16 pr-16 text-muted-foreground">
              {Array.from({ length: repeat }, (_, k) =>
                logos.map((logo, i) => (
                  <li
                    key={`${k}-${i}`}
                    aria-hidden={(half === 0 && k > 0) || undefined}
                    className={cn("flex shrink-0 items-center whitespace-nowrap select-none", typeof logo === "string" && VOICES[i % VOICES.length])}
                  >
                    {logo}
                  </li>
                )),
              )}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LogoMarquee
