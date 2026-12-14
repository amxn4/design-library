"use client"

import * as React from "react"
import { ArrowRight } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const W = 1440
const H = 900
const STARS = (() => {
  const rnd = seeded(41)
  return Array.from({ length: 90 }, (_, i) => ({
    x: +(rnd() * W).toFixed(1),
    y: +(rnd() * H).toFixed(1),
    r: +(0.45 + rnd() ** 3 * 1.1).toFixed(2),
    o: +(0.25 + rnd() * 0.6).toFixed(2),
    twinkle: i % 7 === 0,
    delay: +(rnd() * 4.5).toFixed(2),
  }))
})()
const SPARKLES = [
  { x: 300, y: 250, s: 6, delay: 0 },
  { x: 1180, y: 150, s: 5, delay: 1.6 },
  { x: 1110, y: 600, s: 4, delay: 2.8 },
  { x: 430, y: 640, s: 5, delay: 3.6 },
]
const sparkle = (s: number) => `M0 ${-s}Q0 0 ${s} 0Q0 0 0 ${s}Q0 0 ${-s} 0Q0 0 0 ${-s}Z`

const css = `
.mn-cta{--mn-accent:var(--color-primary);--mn-glint:color-mix(in oklab,var(--mn-accent) 35%,white)}
.mn-display{font-family:var(--font-display,var(--font-serif,ui-serif,Georgia,serif));font-weight:340;font-variation-settings:"SOFT" 60,"opsz" 144;line-height:.98;letter-spacing:-.03em;text-wrap:balance}
.mn-in{animation:mn-in .9s ease-out both}
.mn-glow{pointer-events:none;background:radial-gradient(circle closest-side at 50% 50%,color-mix(in oklab,var(--mn-accent) 6.5%,transparent) 0%,color-mix(in oklab,var(--mn-accent) 5%,transparent) 22%,color-mix(in oklab,var(--mn-accent) 3.2%,transparent) 42%,color-mix(in oklab,var(--mn-accent) 1.6%,transparent) 62%,color-mix(in oklab,var(--mn-accent) .5%,transparent) 82%,transparent 100%)}
.mn-glint{background:linear-gradient(100deg,var(--mn-accent) 0 38%,var(--mn-glint) 50%,var(--mn-accent) 62% 100%);background-size:250% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em;margin-right:-.1em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.mn-shine{position:relative;overflow:hidden;isolation:isolate}
.mn-shine::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgb(255 255 255 / .45) 50%,transparent 65%);transform:translateX(-120%)}
@media (prefers-reduced-motion:no-preference){
.mn-twinkle{animation:mn-twinkle 4.5s ease-in-out infinite}
.mn-glint{animation:mn-glint 7s ease-in-out infinite 1s}
.mn-shine::after{animation:mn-shine 5.5s ease-in-out infinite 1.5s}
}
@keyframes mn-in{from{opacity:0}}
@keyframes mn-twinkle{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mn-glint{0%{background-position:100% 0}40%,100%{background-position:0% 0}}
@keyframes mn-shine{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}
`

export interface NightCtaProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The title in two parts; `accent` is set in italic and catches the light. */
  title: { lead: string; accent: string }
  lead: string
  /** The one button; `newTab` opens it in a new tab. */
  button: { label: string; href: string; newTab?: boolean }
  /** A small line under the button. */
  note?: string
}

/** The closing call to action: a large serif title with an accent word, one button, stars and a soft light in the middle. */
export function NightCta({ title, lead, button, note, className, ...props }: NightCtaProps) {
  return (
    <section className={cn("mn-cta relative overflow-hidden bg-background text-foreground", className)} {...props}>
      <style>{css}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_60%,transparent)] select-none">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <g className="mn-in" style={{ fill: "var(--mn-star, var(--color-foreground))" }}>
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fillOpacity={s.o} className={s.twinkle ? "mn-twinkle" : undefined} style={{ r: `calc(${s.r}px * var(--mn-star-k, 1))`, ...(s.twinkle ? { animationDelay: `${s.delay}s` } : {}) }} />
            ))}
          </g>
          <g className="mn-in max-lg:hidden" style={{ fill: "var(--mn-accent)" }}>
            {SPARKLES.map((s, i) => (
              <path key={i} d={sparkle(s.s)} transform={`translate(${s.x} ${s.y})`} className="mn-twinkle" style={{ animationDelay: `${s.delay}s` }} />
            ))}
          </g>
        </svg>
      </div>
      <div aria-hidden="true" className="mn-glow absolute inset-0" />
      <div className="relative mx-auto w-full max-w-[1200px] px-6 pt-16 pb-28 text-center max-md:pt-12 max-md:pb-20 md:px-10 md:pt-24 md:pb-36">
        <h2 className="mn-display mx-auto max-w-[900px] text-[clamp(48px,7vw,104px)] max-md:text-[clamp(42px,13vw,56px)]">
          {title.lead} <em className="mn-glint">{title.accent}</em>
        </h2>
        <p className="mx-auto mt-6 max-w-[520px] text-[17px] leading-7 text-pretty text-muted-foreground md:text-[19px] md:leading-[30px]">{lead}</p>
        <a
          href={button.href}
          target={button.newTab ? "_blank" : undefined}
          rel={button.newTab ? "noopener" : undefined}
          className="mn-shine mt-10 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none max-md:h-[52px] max-md:w-full max-md:text-[16px]"
        >
          {button.label}
          <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </a>
        {note && <p className="mt-4 font-mono text-[12px] text-muted-foreground/80 tabular-nums">{note}</p>}
      </div>
    </section>
  )
}

export default NightCta
