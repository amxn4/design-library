"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
.mn-glass{position:relative;background:color-mix(in oklab,var(--color-card) 72%,transparent);-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5);box-shadow:inset 0 1px 0 0 rgb(255 255 255 / .05),0 2px 6px -2px rgb(0 0 0 / .45),0 16px 36px -14px rgb(0 0 0 / .75)}
.mn-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;background:linear-gradient(180deg,color-mix(in oklab,var(--color-foreground) 16%,transparent),color-mix(in oklab,var(--color-foreground) 4%,transparent) 55%,color-mix(in oklab,var(--color-primary) 22%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.mn-lit{background:radial-gradient(70% 110% at 50% 125%,color-mix(in oklab,var(--color-primary) 30%,transparent),transparent 72%),color-mix(in oklab,var(--color-foreground) 5%,transparent);box-shadow:inset 0 1px 0 0 color-mix(in oklab,var(--color-foreground) 10%,transparent)}
.mn-ease{transition-timing-function:cubic-bezier(.2,.7,.2,1)}
.mn-hdr-shine{position:relative;overflow:hidden;isolation:isolate}
.mn-hdr-shine::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgb(255 255 255 / .45) 50%,transparent 65%);transform:translateX(-120%)}
@media (prefers-reduced-motion:no-preference){.mn-hdr-shine::after{animation:mn-hdr-shine 5.5s ease-in-out infinite 1.5s}}
@keyframes mn-hdr-shine{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}
`

export type IslandHeaderLink = { label: string; href: string }

export interface IslandHeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** The wordmark or logo on the left; a string is set in the serif. */
  brand: React.ReactNode
  /** Where the brand links to. */
  brandHref?: string
  /** Section links in the centre, shown from 768 px. A link to "#id" lights up while that section is on screen. */
  nav: IslandHeaderLink[]
  /** A quiet text link left of the button, shown from 1024 px. */
  link?: IslandHeaderLink & { newTab?: boolean }
  /** The one button; `short` is its label on phones. */
  cta: IslandHeaderLink & { short?: string }
  /** How far the page scrolls, in pixels, before the bar gathers into the island. */
  threshold?: number
  /** Keep it at the top of the window (fixed). Turn off to place it yourself. */
  fixed?: boolean
}

type Box = { x: number; w: number }
const boxOf = (el: HTMLElement | null): Box | null => (el ? { x: el.offsetLeft, w: el.offsetWidth } : null)
const idOf = (href: string) => href.split("#")[1] ?? ""

const linkClass =
  "relative inline-flex h-9 items-center rounded-full px-4 text-[14.5px] text-foreground/80 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:h-11"

/**
 * A header that is open at the top of the page and gathers into a floating glass island once you scroll.
 * Three columns keep the links on the centre line whatever sits left and right. One lit pill moves under the links:
 * to the one you point at, otherwise to the section you are reading.
 */
export function IslandHeader({ brand, brandHref = "#top", nav, link, cta, threshold = 40, fixed = true, className, ...props }: IslandHeaderProps) {
  const [island, setIsland] = React.useState(false)
  const listRef = React.useRef<HTMLUListElement>(null)
  const [hoverBox, setHoverBox] = React.useState<Box | null>(null)
  const [active, setActive] = React.useState<{ id: string; box: Box | null } | null>(null)

  React.useEffect(() => {
    const onScroll = () => setIsland(window.scrollY > threshold)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [threshold])

  // scroll spy: the section crossing the middle band of the screen is the current one
  const sections = React.useMemo(() => nav.map((item) => idOf(item.href)).filter(Boolean), [nav])
  React.useEffect(() => {
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting)
        const id = sections.find((s) => seen.get(s))
        setActive(id ? { id, box: boxOf(listRef.current?.querySelector<HTMLElement>(`[data-nav="${id}"]`) ?? null) } : null)
      },
      { rootMargin: "-45% 0px -50% 0px" },
    )
    for (const id of sections) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [sections])

  const point = (e: React.SyntheticEvent<HTMLElement>) => setHoverBox(boxOf(e.currentTarget))
  const box = hoverBox ?? active?.box ?? null

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-50 flex justify-center px-3 transition-[padding] duration-500 mn-ease motion-reduce:transition-none",
        fixed ? "fixed" : "relative",
        island && "pt-3",
        className,
      )}
      {...props}
    >
      <style>{css}</style>
      <div
        className={cn(
          "grid w-full grid-cols-[1fr_auto] items-center gap-4 transition-[max-width,height,padding,border-radius,background-color,box-shadow] duration-500 mn-ease motion-reduce:transition-none md:grid-cols-[1fr_auto_1fr]",
          island ? "mn-glass h-14 max-w-[960px] rounded-full pr-2 pl-6 max-md:pl-5" : "h-[76px] max-w-[1200px] rounded-none px-3 max-md:h-16 md:px-7",
        )}
      >
        <a href={brandHref} className="justify-self-start rounded-md text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          {typeof brand === "string" ? (
            <span
              className={cn("block leading-none tracking-[-0.02em] transition-[font-size] duration-500 motion-reduce:transition-none", island ? "text-[22px]" : "text-[25px]")}
              style={{ fontFamily: "var(--font-display, var(--font-serif, ui-serif, Georgia, serif))", fontWeight: 380 }}
            >
              {brand}
            </span>
          ) : (
            brand
          )}
        </a>

        {/* the links sit in their own glass pill at the top; in the island the island is the pill */}
        <nav className={cn("hidden rounded-full transition-[background-color,box-shadow] duration-500 motion-reduce:transition-none md:flex", island ? "p-0" : "mn-glass p-1")}>
          <ul
            ref={listRef}
            className="relative flex items-center"
            onMouseLeave={() => setHoverBox(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHoverBox(null)
            }}
          >
            {/* the lit pill: a faint fill, light on its top edge and a warm glow rising from below */}
            <li
              aria-hidden="true"
              className={cn("mn-lit pointer-events-none absolute top-0 left-0 h-9 rounded-full transition-[translate,width,opacity] duration-300 mn-ease motion-reduce:transition-none pointer-coarse:h-11", !box && "opacity-0")}
              style={{ width: box?.w ?? 0, translate: `${box?.x ?? 0}px 0` }}
            />
            {nav.map((item) => {
              const id = idOf(item.href)
              return (
                <li key={item.href} data-nav={id} onMouseEnter={point} onFocus={point}>
                  <a href={item.href} aria-current={active?.id === id ? "true" : undefined} className={cn(linkClass, active?.id === id && "text-foreground")}>
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          {link && (
            <a
              href={link.href}
              target={link.newTab ? "_blank" : undefined}
              rel={link.newTab ? "noopener" : undefined}
              className={cn(linkClass, "whitespace-nowrap text-muted-foreground max-lg:hidden")}
            >
              {link.label}
            </a>
          )}
          <a
            href={cta.href}
            className="mn-hdr-shine inline-flex h-10 items-center rounded-full bg-primary px-5 text-[14px] font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none max-md:h-11 max-sm:px-4"
          >
            <span className="sm:hidden">{cta.short ?? cta.label}</span>
            <span className="max-sm:hidden">{cta.label}</span>
          </a>
        </div>
      </div>
    </header>
  )
}

export default IslandHeader
