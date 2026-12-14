"use client"

import * as React from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

gsap.registerPlugin(useGSAP)

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export interface SplitBookingHeroColors {
  /** CTA fill. Keep white text on it at 4.5:1 or more. */
  accent: string
  accentHover: string
  /** Text on the CTA. */
  onAccent: string
  background: string
  ink: string
  /** Secondary text. */
  muted: string
}

export interface SplitBookingHeroProps {
  brand?: string
  headline?: string
  /** Words in the headline set in italic, e.g. "hands dirty". */
  emphasis?: string
  description?: string
  ctaLabel?: string
  ctaHref?: string
  onCtaClick?: React.MouseEventHandler<HTMLAnchorElement>
  slotLabel?: string
  slot?: string
  imageSrc: string
  imageAlt: string
  /** CSS object-position for the tall crop. */
  imagePosition?: string
  colors?: Partial<SplitBookingHeroColors>
  /** Adds the Fraunces + Inter Google Fonts stylesheet once. Turn off if your app already loads them. */
  loadFonts?: boolean
  className?: string
}

// Measured (WCAG 2.x): white on #B5562F 4.84:1, white on #9C4825 6.24:1, #2B2724 on #F6F1EA 13.18:1, #5E5650 on #F6F1EA 6.39:1.
const DEFAULT_COLORS: SplitBookingHeroColors = {
  accent: "#B5562F",
  accentHover: "#9C4825",
  onAccent: "#FFFFFF",
  background: "#F6F1EA",
  ink: "#2B2724",
  muted: "#5E5650",
}

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Inter:wght@400;500&display=swap"

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .17 0 0 0 0 .15 0 0 0 0 .14 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const display = "[font-family:Fraunces,Georgia,serif]"

export function SplitBookingHero({
  brand = "Kiln & Co",
  headline = "Get your hands dirty this weekend.",
  emphasis = "hands dirty",
  description = "Two hours on the wheel, clay and aprons included. No experience needed, just turn up.",
  ctaLabel = "Book a wheel session",
  ctaHref = "#book",
  onCtaClick,
  slotLabel = "Next open slot",
  slot = "Sat 5 Dec · 4:30 pm · 3 wheels left",
  imageSrc,
  imageAlt,
  imagePosition = "50% 62%",
  colors,
  loadFonts = true,
  className,
}: SplitBookingHeroProps) {
  const root = React.useRef<HTMLElement>(null)
  const c = { ...DEFAULT_COLORS, ...colors }
  const titleId = React.useId()

  React.useEffect(() => {
    if (!loadFonts || document.querySelector(`link[href="${FONTS_HREF}"]`)) return
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = FONTS_HREF
    document.head.appendChild(link)
  }, [loadFonts])

  const emph = new Set(emphasis.toLowerCase().split(/\s+/).filter(Boolean))
  const words = headline.split(/\s+/).filter(Boolean)

  // One intro, ease-out only, nothing loops. Content is visible by default, so reduced motion and no-JS both get the final state.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-part=media]", { clipPath: "inset(100% 0 0 0)", duration: 1.1, ease: "power4.out" }, 0)
          .from("[data-part=media] img", { scale: 1.08, duration: 1.6 }, 0)
          .from("[data-part=word]", { yPercent: 105, duration: 0.7, stagger: 0.07 }, 0.15)
          .from("[data-part=in]", { opacity: 0, y: 10, duration: 0.5, stagger: 0.08 }, 0.55)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      aria-labelledby={titleId}
      style={
        {
          "--kc-accent": c.accent,
          "--kc-accent-hover": c.accentHover,
          "--kc-on-accent": c.onAccent,
          "--kc-bg": c.background,
          "--kc-ink": c.ink,
          "--kc-muted": c.muted,
        } as React.CSSProperties
      }
      className={cn(
        "relative isolate grid min-h-[640px] w-full overflow-hidden bg-[var(--kc-bg)] text-[var(--kc-ink)] antialiased md:min-h-[100svh] md:grid-cols-12",
        "[font-family:Inter,ui-sans-serif,system-ui,sans-serif] text-[16px] leading-[1.55]",
        className,
      )}
    >
      <div className="flex flex-col justify-between gap-16 px-6 pb-12 pt-8 sm:px-10 md:col-span-7 md:px-[clamp(2.5rem,5vw,4.5rem)] md:pb-14 md:pt-10">
        <p data-part="in" className={cn(display, "m-0 text-[22px] tracking-[-0.01em]")}>
          {brand}
        </p>

        <div>
          <h1
            id={titleId}
            className={cn(
              display,
              "m-0 max-w-[9.5ch] text-[clamp(3rem,6.6vw,6.5rem)] font-normal leading-[0.98] tracking-[-0.025em] [font-variation-settings:'opsz'_144,'SOFT'_50]",
            )}
          >
            {words.map((w, i) => (
              <React.Fragment key={`${w}-${i}`}>
                <span className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top">
                  <span data-part="word" className={cn("inline-block", emph.has(w.toLowerCase().replace(/[^\p{L}']/gu, "")) && "italic")}>
                    {w}
                  </span>
                </span>
                {i < words.length - 1 && " "}
              </React.Fragment>
            ))}
          </h1>

          {description && (
            <p data-part="in" className="m-0 mt-6 max-w-[38ch] text-[var(--kc-muted)]">
              {description}
            </p>
          )}

          <a
            data-part="in"
            href={ctaHref}
            onClick={onCtaClick}
            className={cn(
              "group mt-9 inline-flex h-[52px] items-center gap-3 rounded-full bg-[var(--kc-accent)] px-6 font-medium text-[var(--kc-on-accent)] no-underline",
              "transition-[background-color,transform] duration-150 ease-out hover:bg-[var(--kc-accent-hover)] active:scale-[0.97]",
              "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--kc-ink)] motion-reduce:transition-none",
            )}
          >
            {ctaLabel}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-[3px] motion-reduce:transition-none">
              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

          {slot && (
            <p data-part="in" className="m-0 mt-7 flex max-w-[420px] flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-[color-mix(in_srgb,var(--kc-ink)_18%,transparent)] pt-4 text-[var(--kc-muted)]">
              <span>{slotLabel}</span>
              <span className="font-medium text-[var(--kc-ink)]">{slot}</span>
            </p>
          )}
        </div>
      </div>

      <div
        data-part="media"
        className="relative aspect-[4/5] overflow-hidden border-t border-[color-mix(in_srgb,var(--kc-ink)_18%,transparent)] md:col-span-5 md:aspect-auto md:border-l md:border-t-0"
      >
        <img src={imageSrc} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: imagePosition }} />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
    </section>
  )
}

export default SplitBookingHero
