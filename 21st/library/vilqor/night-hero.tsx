"use client"

import * as React from "react"
import { ArrowRight } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/* ───────── sky: seeded stars, sparkles, shooting stars ───────── */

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
  const rnd = seeded(7)
  return Array.from({ length: 110 }, (_, i) => ({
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
const METEORS = [
  { top: "-4%", left: "14%", delay: "0.6s" },
  { top: "4%", left: "44%", delay: "5s" },
  { top: "-6%", left: "66%", delay: "9.4s" },
]

/* ───────── rosette: an engraved spiral with its rope ───────── */

function polar(r: (t: number) => number, steps = 540) {
  let d = ""
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const v = r(t)
    d += `${i ? "L" : "M"}${(v * Math.cos(t)).toFixed(1)} ${(v * Math.sin(t)).toFixed(1)}`
  }
  return d + "Z"
}
const SPIRAL = polar((t) => 110 + 55 * Math.sin(7 * t) * Math.cos(3 * t))
const ROPE = polar((t) => 170 + 4 * Math.sin(28 * t), 720)

const css = `
.mn-hero{--mn-accent:var(--color-primary);--mn-glint:color-mix(in oklab,var(--mn-accent) 35%,white)}
.mn-display{font-family:var(--font-display,var(--font-serif,ui-serif,Georgia,serif));font-weight:340;font-variation-settings:"SOFT" 60,"opsz" 144;line-height:.98;letter-spacing:-.03em;text-wrap:balance}
.mn-in{animation:mn-in .9s ease-out both}
.mn-meteor{position:absolute;width:2px;height:2px;border-radius:9999px;background:var(--mn-meteor,var(--mn-glint));box-shadow:0 0 6px 1px color-mix(in oklab,var(--mn-accent) 60%,transparent);rotate:215deg;opacity:0;pointer-events:none}
.mn-meteor::before{content:"";position:absolute;top:50%;left:1px;width:150px;height:1px;translate:0 -50%;background:linear-gradient(90deg,var(--mn-meteor,var(--mn-glint)),transparent)}
.mn-run{stroke-dasharray:2.5 97.5;stroke-dashoffset:0;opacity:0;filter:drop-shadow(0 0 2px var(--mn-accent))}
.mn-glint{background:linear-gradient(100deg,var(--mn-accent) 0 38%,var(--mn-glint) 50%,var(--mn-accent) 62% 100%);background-size:250% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em;margin-right:-.1em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.mn-shine{position:relative;overflow:hidden;isolation:isolate}
.mn-shine::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgb(255 255 255 / .45) 50%,transparent 65%);transform:translateX(-120%)}
@media (prefers-reduced-motion:no-preference){
.mn-twinkle{animation:mn-twinkle 4.5s ease-in-out infinite}
.mn-meteor{animation:mn-meteor 13s linear infinite}
.mn-run{animation:mn-run 14s linear infinite}
.mn-run-slow{animation-duration:30s}
.mn-glint{animation:mn-glint 7s ease-in-out infinite 1s}
.mn-shine::after{animation:mn-shine 5.5s ease-in-out infinite 1.5s}
}
@keyframes mn-in{from{opacity:0}}
@keyframes mn-twinkle{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mn-meteor{0%{opacity:0;transform:translateX(0)}1%{opacity:1}11%{opacity:0;transform:translateX(-680px)}100%{opacity:0;transform:translateX(-680px)}}
@keyframes mn-run{0%{stroke-dashoffset:0;opacity:0}6%,90%{opacity:1}100%{stroke-dashoffset:-100;opacity:0}}
@keyframes mn-glint{0%{background-position:100% 0}40%,100%{background-position:0% 0}}
@keyframes mn-shine{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}
`

function Sky({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none overflow-hidden select-none", className)}>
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
      {METEORS.map((m, i) => (
        <span key={i} className="mn-meteor" style={{ top: m.top, left: m.left, animationDelay: m.delay }} />
      ))}
    </div>
  )
}

function Rosette({ className }: { className?: string }) {
  const id = "mn-hr-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const lines = 10
  const turn = (k: number) => `rotate(${((k * 360) / 7 / lines).toFixed(3)})`
  return (
    <svg viewBox="-180 -180 360 360" fill="none" aria-hidden="true" className={cn("pointer-events-none select-none", className)} style={{ color: "var(--mn-ornament, var(--color-foreground))" }}>
      <defs>
        <path id={`${id}-s`} d={SPIRAL} />
        <path id={`${id}-r`} d={ROPE} />
      </defs>
      <g className="mn-in">
        <g stroke="currentColor" strokeWidth="0.8" style={{ strokeOpacity: "calc(0.07 * var(--mn-ornament-k, 1))" }}>
          {Array.from({ length: lines }, (_, k) => (
            <use key={k} href={`#${id}-s`} transform={turn(k)} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <g stroke="currentColor" strokeWidth="0.9" style={{ strokeOpacity: "calc(0.13 * var(--mn-ornament-k, 1))" }}>
          <use href={`#${id}-r`} vectorEffect="non-scaling-stroke" />
          <use href={`#${id}-r`} transform={`rotate(${(360 / 28 / 2).toFixed(3)})`} vectorEffect="non-scaling-stroke" />
        </g>
        <g stroke="var(--mn-spark, currentColor)" strokeWidth="0.55" strokeLinecap="round">
          <path d={ROPE} pathLength={100} className="mn-run" />
          <path d={SPIRAL} pathLength={100} transform={turn(2)} className="mn-run mn-run-slow" style={{ animationDelay: "-9s" }} />
          <path d={SPIRAL} pathLength={100} transform={turn(7)} className="mn-run mn-run-slow" style={{ animationDelay: "-22s" }} />
        </g>
      </g>
    </svg>
  )
}

export type HeroAction = { label: string; href: string }

export interface NightHeroProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The title in two parts; `accent` is set in italic and catches the light. */
  title: { lead: string; accent: string }
  /** The paragraph under the title. */
  lead: string
  /** A shorter paragraph for phones; defaults to `lead`. */
  leadShort?: string
  /** A small line above the title, shown on phones. */
  eyebrow?: string
  primary: HeroAction
  secondary?: HeroAction
  /** The engraved rosette at the left edge. */
  rosette?: boolean
  /** Your product picture, under the buttons. */
  children?: React.ReactNode
}

/**
 * The opening of a landing page: a serif title with an accent line that catches the light, over a night sky
 * with shooting stars and an engraved rosette. Phones read it like an editorial page, set from the left.
 */
export function NightHero({ title, lead, leadShort, eyebrow, primary, secondary, rosette = true, children, className, ...props }: NightHeroProps) {
  return (
    <section
      className={cn(
        "mn-hero relative overflow-x-clip bg-background pt-36 pb-20 text-foreground max-md:pt-28 max-md:pb-14 md:pt-48 md:pb-32 lg:landscape:flex lg:landscape:min-h-svh lg:landscape:flex-col lg:landscape:justify-center lg:landscape:py-28",
        className,
      )}
      {...props}
    >
      <style>{css}</style>
      <Sky className="absolute inset-x-0 top-0 h-[1000px] [mask-image:linear-gradient(to_bottom,black_50%,transparent)]" />
      {rosette && (
        <>
          <div aria-hidden="true" className="absolute top-8 -right-48 size-[360px] opacity-60 [mask-image:linear-gradient(to_bottom,transparent,black_40%)] md:hidden">
            <Rosette className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute top-5 left-[max(calc(50%-1030px),-340px)] hidden size-[620px] md:block">
            <Rosette className="size-full [mask-image:linear-gradient(to_right,rgb(0_0_0/0.3)_48%,black_92%)]" />
          </div>
        </>
      )}

      <div className="relative mx-auto w-full max-w-[1200px] px-6 text-center max-md:text-left md:px-10">
        {eyebrow && (
          <p className="inline-flex items-center gap-2 font-mono text-[12px] leading-4 tracking-[0.16em] text-primary uppercase md:hidden">
            <svg viewBox="-6 -6 12 12" className="size-2.5" aria-hidden="true">
              <path d="M0 -6Q0 0 6 0Q0 0 0 6Q0 0 -6 0Q0 0 0 -6Z" fill="currentColor" />
            </svg>
            {eyebrow}
          </p>
        )}
        <h1 className="mn-display mx-auto max-w-[1000px] text-[clamp(54px,8.6vw,126px)] max-md:mt-5 max-md:text-[clamp(42px,13.4vw,56px)]">
          {title.lead} <br />
          <em className="mn-glint">{title.accent}</em>
        </h1>
        <p className="mx-auto mt-7 max-w-[720px] text-[17px] leading-7 text-balance text-muted-foreground max-md:hidden md:text-[19px] md:leading-[30px]">{lead}</p>
        <p className="mt-5 max-w-[330px] text-[16px] leading-[25px] text-muted-foreground md:hidden">{leadShort ?? lead}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 max-md:mt-8 max-md:flex-col max-md:items-start max-md:gap-1.5">
          <a
            href={primary.href}
            className="mn-shine inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none max-md:h-[52px] max-md:w-full max-md:justify-center max-md:text-[16px]"
          >
            {primary.label}
            <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
          {secondary && (
            <a
              href={secondary.href}
              className="inline-flex h-12 items-center rounded-full px-5 text-[15px] font-medium text-foreground transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:h-[52px] max-md:px-0 max-md:hover:bg-transparent"
            >
              {secondary.label}
            </a>
          )}
        </div>
      </div>

      {children && <div className="relative mx-auto mt-16 w-full max-w-[1200px] px-6 max-md:mt-12 md:mt-20 md:px-10">{children}</div>}
    </section>
  )
}

export default NightHero
