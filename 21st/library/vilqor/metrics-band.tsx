"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
.mn-mb-band{background:linear-gradient(to bottom,transparent,var(--mn-mb-band) 16%,var(--mn-mb-band) 84%,transparent)}
.mn-mb-sky{-webkit-mask-image:linear-gradient(to bottom,transparent,#000 20%,#000 80%,transparent);mask-image:linear-gradient(to bottom,transparent,#000 20%,#000 80%,transparent)}
@media (prefers-reduced-motion:no-preference){.mn-mb-tw{animation:mn-mb-tw 4.5s ease-in-out infinite}}
@keyframes mn-mb-tw{0%,100%{opacity:var(--mn-o)}50%{opacity:calc(var(--mn-o) * .25)}}
`

export type Metric = {
  /** The number, set large in mono: "1.4", "06:41". */
  value: string
  /** A short unit after it, in the accent: "M", "h". */
  unit?: string
  label: string
}

export interface MetricsBandProps extends React.HTMLAttributes<HTMLElement> {
  items: Metric[]
  /** A small label above the numbers, after a four-point star. */
  label?: string
  /** A heading between the label and the numbers, set in the display font (light weight by default). */
  title?: string
  /** Classes for the heading, e.g. a heavier weight for a sans display font. */
  titleClassName?: string
  /** Plain numbers ("40", "1.4") count up from zero the first time the band comes into view. */
  countUp?: boolean
  /** The band's colour; it fades in and out of the page above and below. Defaults to the theme's muted colour. */
  band?: string
  /** Stars scattered over the band; 0 for none. */
  stars?: number
  /** The same seed always places the stars the same way. */
  seed?: number
  /** Numbers per row from 640 px; phones always show two. */
  columns?: 2 | 4
}

// a small seeded generator, so the sky is the same on every render
function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** A number that counts up from zero once `run` turns on; anything but a plain number ("06:41", "1,380") stays as it is. */
function Count({ value, run }: { value: string; run: boolean }) {
  const plain = /^\d+(\.\d+)?$/.test(value)
  const [shown, setShown] = React.useState(value)
  React.useEffect(() => {
    if (!plain || !run || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const target = parseFloat(value)
    const decimals = (value.split(".")[1] ?? "").length
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1400)
      setShown((target * (1 - Math.pow(1 - p, 3))).toFixed(decimals))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [plain, run, value])
  // an invisible copy of the final value holds its width, so the unit does not slide while the number grows
  return (
    <span className="inline-grid">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {value}
      </span>
      <span className="col-start-1 row-start-1">{shown}</span>
    </span>
  )
}

/** A band of big numbers on a quiet night sky: mono figures with their units in the accent, a short line under each. */
export function MetricsBand({ items, label, title, titleClassName, countUp = true, band, stars = 80, seed = 23, columns = 4, className, style, ...props }: MetricsBandProps) {
  const sky = React.useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: stars }, () => ({ x: r() * 100, y: r() * 100, s: r() < 0.12 ? 2 : 1, o: 0.18 + r() * 0.5, tw: r() < 0.15, d: r() * 4 }))
  }, [stars, seed])

  // count up the first time a third of the band is on screen
  const ref = React.useRef<HTMLElement>(null)
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!countUp || !el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.33 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [countUp])

  return (
    <section
      ref={ref}
      className={cn("relative overflow-hidden text-foreground", className)}
      style={{ "--mn-mb-band": band ?? "var(--color-muted)", ...style } as React.CSSProperties}
      {...props}
    >
      <style>{css}</style>
      <div aria-hidden="true" className="mn-mb-band absolute inset-0" />
      {stars > 0 && (
        <div aria-hidden="true" className="mn-mb-sky absolute inset-0">
          {sky.map((st, i) => (
            <span
              key={i}
              className={cn("absolute rounded-full bg-foreground", st.tw && "mn-mb-tw")}
              style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, opacity: st.o, "--mn-o": st.o, animationDelay: `${st.d}s` } as React.CSSProperties}
            />
          ))}
        </div>
      )}
      <div className="relative mx-auto max-w-[1120px] px-6 py-20 max-md:py-16 md:py-24">
        {label && (
          <p className="inline-flex items-center gap-2 font-mono text-[12px] leading-4 tracking-[0.16em] text-primary uppercase">
            <svg viewBox="-6 -6 12 12" className="size-2.5" aria-hidden="true">
              <path d="M0 -6Q0 0 6 0Q0 0 0 6Q0 0 -6 0Q0 0 0 -6Z" fill="currentColor" />
            </svg>
            {label}
          </p>
        )}
        {title && (
          <h2
            className={cn("mt-5 max-w-[720px] text-[32px] leading-[38px] font-[340] tracking-[-0.02em] text-balance md:text-[44px] md:leading-[50px]", titleClassName)}
            style={{ fontFamily: "var(--font-display, var(--font-serif, ui-serif, Georgia, serif))" }}
          >
            {title}
          </h2>
        )}
        <dl className={cn("grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-10 sm:gap-y-12", (label || title) && "mt-12 max-md:mt-8", columns === 4 ? "lg:grid-cols-4" : "max-w-[720px]")}>
          {items.map((it) => (
            <div key={it.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-3 max-w-[250px] text-[15px] leading-[22px] text-balance text-muted-foreground max-md:mt-2 max-md:text-[13px] max-md:leading-[19px]">{it.label}</dt>
              <dd className="flex items-baseline gap-1 font-mono text-[36px] leading-[40px] font-medium tracking-[-0.04em] tabular-nums sm:text-[56px] sm:leading-[60px] md:text-[64px] md:leading-[68px]">
                {countUp ? <Count value={it.value} run={seen} /> : it.value}
                {it.unit && <span className="text-[17px] leading-none tracking-[-0.02em] text-primary sm:text-[24px] md:text-[28px]">{it.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default MetricsBand
