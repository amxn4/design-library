"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Seeded random numbers, so every render draws the same sky. */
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

function makeStars(count: number, seed: number) {
  const rnd = seeded(seed)
  return Array.from({ length: count }, (_, i) => ({
    x: +(rnd() * W).toFixed(1),
    y: +(rnd() * H).toFixed(1),
    r: +(0.45 + rnd() ** 3 * 1.1).toFixed(2),
    o: +(0.25 + rnd() * 0.6).toFixed(2),
    twinkle: i % 7 === 0,
    delay: +(rnd() * 4.5).toFixed(2),
  }))
}

// four-point sparkles: the few bright stars, placed by hand around the middle of the frame
const SPARKLES = [
  { x: 300, y: 250, s: 6, delay: 0 },
  { x: 1180, y: 150, s: 5, delay: 1.6 },
  { x: 1110, y: 600, s: 4, delay: 2.8 },
  { x: 430, y: 640, s: 5, delay: 3.6 },
]
const sparkle = (s: number) => `M0 ${-s}Q0 0 ${s} 0Q0 0 0 ${s}Q0 0 ${-s} 0Q0 0 0 ${-s}Z`

// shooting stars start just above the frame and cross it down and to the right
const METEORS = [
  { top: "-4%", left: "14%", delay: 0.6 },
  { top: "4%", left: "44%", delay: 5 },
  { top: "-6%", left: "66%", delay: 9.4 },
  { top: "8%", left: "84%", delay: 3.2 },
  { top: "-2%", left: "30%", delay: 7.6 },
]

const css = `
.mn-sky-in{animation:mn-sky-in .9s ease-out both}
.mn-sky-meteor{position:absolute;width:2px;height:2px;border-radius:9999px;background:var(--mn-glint);box-shadow:0 0 6px 1px color-mix(in oklab,var(--mn-accent) 60%,transparent);rotate:215deg;opacity:0;pointer-events:none}
.mn-sky-meteor::before{content:"";position:absolute;top:50%;left:1px;width:150px;height:1px;translate:0 -50%;background:linear-gradient(90deg,var(--mn-glint),transparent)}
@media (prefers-reduced-motion:no-preference){
.mn-sky-twinkle{animation:mn-sky-twinkle 4.5s ease-in-out infinite}
.mn-sky-meteor{animation:mn-sky-meteor var(--mn-cycle,13s) linear infinite}
}
@keyframes mn-sky-in{from{opacity:0}}
@keyframes mn-sky-twinkle{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mn-sky-meteor{0%{opacity:0;transform:translateX(0)}1%{opacity:1}11%{opacity:0;transform:translateX(-680px)}100%{opacity:0;transform:translateX(-680px)}}
`

export interface NightSkyProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How many stars to draw. */
  stars?: number
  /** Change it for a different sky; the same seed always draws the same one. */
  seed?: number
  /** Four bright four-point sparkles in the accent colour. */
  sparkles?: boolean
  /** Shooting stars, from 0 to 5. */
  meteors?: number
  /** Seconds between two passes of the same shooting star. */
  meteorCycle?: number
  /** Star colour. Defaults to the text colour. */
  starColor?: string
  /** Sparkle and shooting-star colour. Defaults to the primary colour. */
  accent?: string
}

/**
 * A quiet night sky: seeded stars, a few that twinkle, four sparkles and rare shooting stars.
 * It fills its positioned parent (absolute, inset 0) and is decorative only.
 * With reduced motion it is a still sky.
 */
export function NightSky({
  stars = 110,
  seed = 7,
  sparkles = true,
  meteors = 3,
  meteorCycle = 13,
  starColor,
  accent,
  className,
  style,
  ...props
}: NightSkyProps) {
  const dots = React.useMemo(() => makeStars(stars, seed), [stars, seed])
  const vars = {
    "--mn-star": starColor ?? "var(--color-foreground)",
    "--mn-accent": accent ?? "var(--color-primary)",
    "--mn-glint": "color-mix(in oklab, var(--mn-accent) 35%, white)",
    "--mn-cycle": `${meteorCycle}s`,
    ...style,
  } as React.CSSProperties

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden select-none", className)}
      style={vars}
      {...props}
    >
      <style>{css}</style>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <g className="mn-sky-in" style={{ fill: "var(--mn-star)" }}>
          {dots.map((s, i) => (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fillOpacity={s.o}
              className={s.twinkle ? "mn-sky-twinkle" : undefined}
              // --mn-star-k scales the stars (e.g. larger on a light page); 1 by default
              style={{ r: `calc(${s.r}px * var(--mn-star-k, 1))`, ...(s.twinkle ? { animationDelay: `${s.delay}s` } : {}) }}
            />
          ))}
        </g>
        {sparkles && (
          <g className="mn-sky-in" style={{ fill: "var(--mn-accent)" }}>
            {SPARKLES.map((s, i) => (
              <path
                key={i}
                d={sparkle(s.s)}
                transform={`translate(${s.x} ${s.y})`}
                className="mn-sky-twinkle"
                style={{ animationDelay: `${s.delay}s` }}
              />
            ))}
          </g>
        )}
      </svg>
      {METEORS.slice(0, Math.max(0, Math.min(5, Math.round(meteors)))).map((m, i) => (
        <span
          key={i}
          className="mn-sky-meteor"
          style={{ top: m.top, left: m.left, animationDelay: `${((m.delay * meteorCycle) / 13).toFixed(2)}s` }}
        />
      ))}
    </div>
  )
}

export default NightSky
