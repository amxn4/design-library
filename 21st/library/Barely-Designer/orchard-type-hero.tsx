"use client"

import * as React from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

gsap.registerPlugin(useGSAP)

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export interface OrchardTypeHeroColors {
  /** Page ground. */
  background: string
  /** Giant specimen letters and primary text. */
  paper: string
  /** Secondary text and hairlines. Keep 4.5:1 or more on background. */
  muted: string
  /** The one saturated mark: the button fill. */
  accent: string
  accentHover: string
  /** Button label on the accent. Keep 4.5:1 or more. */
  onAccent: string
}

export interface OrchardTypeHeroProps {
  /** Foundry or brand name shown as the mark. */
  brand?: string
  /** The specimen word set huge and cropped by the left and top edges. */
  specimen?: string
  /** Character index where the specimen breaks onto a second line. 0 keeps one line. */
  breakAt?: number
  /** CSS font-family for the specimen (the typeface on trial). */
  typeface?: string
  /** CSS font-family for the mark, copy and button. */
  uiFont?: string
  /** Typeface name used in the accessible heading, e.g. "Quince". */
  typefaceName?: string
  /** Small tracked label above the line, e.g. "New · Quince Display". */
  eyebrow?: string
  /** One short line about the typeface. */
  description?: string
  ctaLabel?: string
  sentLabel?: string
  /** Shown under the button once the trial is sent (announced politely). */
  sentNote?: string
  /** Tiny facts under the button, e.g. ["6 weights + italics", "OTF · WOFF2"]. */
  meta?: string[]
  /** A small glyph set shown under the specimen when the frame is tall enough (portrait or square-ish columns). */
  glyphs?: string
  /** Micro caption on the specimen, e.g. "Quince Display Regular · 400". */
  specimenCaption?: string
  /** Quiet footnote at the foot of the column (a good place for a demo label). */
  note?: string
  /** Called on click. Return a promise to show a short "Sending…" beat before "Trial sent". */
  onDownload?: () => void | Promise<void>
  colors?: Partial<OrchardTypeHeroColors>
  /** Injects the Newsreader + Instrument Sans Google Fonts stylesheet once. Turn off if your app loads its own fonts. */
  loadFonts?: boolean
  className?: string
}

// Measured (WCAG 2.x): #1C3A30 on #E9C53A 7.37:1, #F3EEE4 on #1C3A30 10.70:1, #AEB9A9 on #1C3A30 6.08:1.
const DEFAULT_COLORS: OrchardTypeHeroColors = {
  background: "#1C3A30",
  paper: "#F3EEE4",
  muted: "#AEB9A9",
  accent: "#E9C53A",
  accentHover: "#F2D35C",
  onAccent: "#1C3A30",
}

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&display=swap"

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .95 0 0 0 0 .93 0 0 0 0 .89 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const rule = "border-[color-mix(in_srgb,var(--ot-paper)_22%,transparent)]"

type Status = "idle" | "sending" | "sent"

export function OrchardTypeHero({
  brand = "Orchard Type",
  specimen = "Quince",
  breakAt = 2,
  typeface = "Newsreader, Georgia, serif",
  uiFont = "'Instrument Sans', ui-sans-serif, system-ui, sans-serif",
  typefaceName = "Quince",
  eyebrow = "New · Quince Display",
  description = "A display serif with sharp ink traps and a slow, soft italic. Free to try for 30 days.",
  ctaLabel = "Download the trial",
  sentLabel = "Trial sent",
  sentNote = "The trial fonts are on their way to your inbox.",
  meta = ["6 weights + italics", "Latin Extended", "OTF · WOFF2"],
  specimenCaption = "Quince Display Regular · 400",
  glyphs = "Aa Gg Rr & 1234",
  note,
  onDownload,
  colors,
  loadFonts = true,
  className,
}: OrchardTypeHeroProps) {
  const root = React.useRef<HTMLElement>(null)
  const [status, setStatus] = React.useState<Status>("idle")
  const c = { ...DEFAULT_COLORS, ...colors }
  const titleId = React.useId()

  React.useEffect(() => {
    if (!loadFonts || document.querySelector(`link[href="${FONTS_HREF}"]`)) return
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = FONTS_HREF
    document.head.appendChild(link)
  }, [loadFonts])

  const lines = breakAt > 0 && breakAt < specimen.length ? [specimen.slice(0, breakAt), specimen.slice(breakAt)] : [specimen]

  // One ease-out intro, nothing loops. Content is visible by default, so reduced motion and no-JS get the final state.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-part=line]", { yPercent: 100, duration: 1, stagger: 0.09, ease: "power4.out" }, 0)
          .from("[data-part=rule]", { scaleX: 0, transformOrigin: "0% 50%", duration: 0.9, ease: "power2.inOut" }, 0.2)
          .from("[data-part=in]", { opacity: 0, y: 10, duration: 0.5, stagger: 0.06 }, 0.45)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // The "Trial sent" label rolls up once; under reduced motion it simply changes.
  useGSAP(
    () => {
      if (status !== "sent") return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-part=sent]", { yPercent: 70, opacity: 0, duration: 0.32, ease: "power3.out" })
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [status] },
  )

  async function handleClick() {
    if (status !== "idle") return
    try {
      const result = onDownload?.()
      if (result instanceof Promise) {
        setStatus("sending")
        await result
      }
      setStatus("sent")
    } catch {
      setStatus("idle")
    }
  }

  const label = status === "sent" ? sentLabel : status === "sending" ? "Sending…" : ctaLabel

  return (
    <section
      ref={root}
      aria-labelledby={titleId}
      style={
        {
          "--ot-bg": c.background,
          "--ot-paper": c.paper,
          "--ot-muted": c.muted,
          "--ot-accent": c.accent,
          "--ot-accent-hover": c.accentHover,
          "--ot-on-accent": c.onAccent,
          "--ot-display": typeface,
          "--ot-ui": uiFont,
        } as React.CSSProperties
      }
      className={cn(
        "relative isolate grid min-h-[640px] w-full overflow-hidden bg-[var(--ot-bg)] text-[var(--ot-paper)] antialiased md:min-h-[100svh] md:grid-cols-[minmax(0,1fr)_clamp(300px,27vw,460px)]",
        "[font-family:var(--ot-ui)] text-[16px] leading-[1.5]",
        className,
      )}
    >
      <h1 id={titleId} className="sr-only">
        {typefaceName}, a typeface by {brand}
      </h1>

      {/* Specimen: hard-cropped by the left and top edges. Decorative; the h1 carries the name.
          Guides sit on the second line's x-height and baseline (Newsreader metrics: ascent .735em, x-height .426em). */}
      <div aria-hidden="true" className="relative aspect-square overflow-hidden [container-type:size] md:aspect-auto">
        <div className="absolute inset-0 [font-size:min(62cqw,66cqh)]">
          {lines.length > 1 && (
            <>
              <span data-part="rule" className="absolute inset-x-0 top-[0.929em] h-px bg-[color-mix(in_srgb,var(--ot-paper)_20%,transparent)]" />
              <span data-part="rule" className="absolute inset-x-0 top-[1.355em] h-px bg-[color-mix(in_srgb,var(--ot-paper)_20%,transparent)]" />
            </>
          )}
          <div className="absolute left-[-0.07em] top-[-0.2em] [font-family:var(--ot-display)] font-[350] leading-[0.84] tracking-[-0.045em] [font-variation-settings:'opsz'_72]">
            {lines.map((l, i) => (
              <span key={i} className="block overflow-hidden pb-[0.06em]">
                <span data-part="line" className={cn("block whitespace-nowrap", i === 1 && "pl-[0.1em] italic")}>
                  {l}
                </span>
              </span>
            ))}
          </div>
        </div>
        {glyphs && (
          <p className="absolute bottom-[calc(clamp(18px,3cqh,36px)+2.25rem)] left-6 m-0 hidden whitespace-nowrap [font-family:var(--ot-display)] text-[11cqw] font-light italic leading-none tracking-[-0.02em] text-[var(--ot-muted)] [font-variation-settings:'opsz'_72] sm:left-10 [@container(max-aspect-ratio:19/20)]:block">
            <span data-part="in" className="block">{glyphs}</span>
          </p>
        )}
        {specimenCaption && (
          <p data-part="in" className="absolute bottom-[clamp(18px,3cqh,36px)] left-6 m-0 text-[13px] uppercase leading-none tracking-[0.14em] text-[var(--ot-muted)] sm:left-10">
            {specimenCaption}
          </p>
        )}
      </div>

      <div className={cn("relative flex flex-col justify-between gap-12 border-t px-6 pb-8 pt-8 sm:px-10 md:border-l md:border-t-0 md:px-[clamp(1.75rem,2.6vw,3rem)] md:pb-10 md:pt-10", rule)}>
        <p data-part="in" className="m-0 flex items-center gap-3 text-[17px] font-medium tracking-[-0.005em]">
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <circle cx="11" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
            <path d="M11 3.5c.6-1.6 2-2.4 3.6-2.4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          </svg>
          {brand}
        </p>

        <div>
          {eyebrow && (
            <p data-part="in" className="m-0 mb-4 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--ot-muted)]">
              {eyebrow}
            </p>
          )}
          {description && (
            <p data-part="in" className="m-0 max-w-[30ch] text-[17px] leading-[1.5]">
              {description}
            </p>
          )}

          <div data-part="in" className="mt-8">
            <button
              type="button"
              onClick={handleClick}
              aria-disabled={status !== "idle"}
              className={cn(
                "group inline-flex h-[52px] w-full max-w-[320px] items-center justify-between gap-4 rounded-none px-5 text-[16px] font-semibold tracking-[-0.005em]",
                "transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none",
                "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ot-paper)]",
                status === "sent"
                  ? "cursor-default bg-[var(--ot-paper)] text-[var(--ot-bg)] active:scale-100"
                  : "cursor-pointer bg-[var(--ot-accent)] text-[var(--ot-on-accent)] hover:bg-[var(--ot-accent-hover)]",
              )}
            >
              <span data-part={status === "sent" ? "sent" : undefined} className="inline-block">
                {label}
              </span>
              {status === "sent" ? (
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-y-[2px] motion-reduce:transition-none">
                  <path d="M9 2.5v11M4.5 9.5 9 14l4.5-4.5M3 16h12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              )}
            </button>
            <p aria-live="polite" className="m-0 mt-3 min-h-[1.5em] text-[14px] text-[var(--ot-muted)]">
              {status === "sent" ? sentNote : ""}
            </p>
          </div>

          {meta.length > 0 && (
            <ul data-part="in" className={cn("m-0 mt-6 flex list-none flex-col gap-1 border-t p-0 pt-4 text-[14px] text-[var(--ot-muted)]", rule)}>
              {meta.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>

        {note ? (
          <p data-part="in" className="m-0 text-[13px] text-[var(--ot-muted)]">
            {note}
          </p>
        ) : (
          <span />
        )}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.3] mix-blend-soft-light" style={{ backgroundImage: GRAIN }} />
    </section>
  )
}

export default OrchardTypeHero
