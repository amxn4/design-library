// The Shutter's frame and the parts its pages share: the top bar (it sits on the photograph on the home
// page and on a project, and on the page's own ground everywhere else), what the phone menu holds, the footer in the
// theme's band color with the name set as wide as the page, the filter that tints the photographs, and a
// page's opening. Server components; the moving parts are in shutter-motion.tsx.
import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { PERSON, PROJECTS } from "../portfolio/data"
import { MORE, to, type PageId } from "../portfolio/site"
import { LocalTime, ModeToggle } from "../portfolio/ui"

import { FitText, MenuSheet, Reveal, ThisYear } from "./shutter-motion"

/** The page's side margins. The Shutter runs edge to edge; there is no centered column. */
export const EDGE = "px-5 sm:px-8 lg:px-11"

/** 3 -> "03". */
export const two = (n: number) => String(n).padStart(2, "0")

/** The order a part comes in, for `sh-rise`: 0 first, each next one a moment later. */
export const nth = (i: number) => ({ "--i": i }) as CSSProperties

/** The line the footer opens with, on every page. */
const SIGN_OFF = "Tell me what you are making."

const NAV: { label: string; path: string; page: PageId }[] = [
  { label: "Work", path: "work", page: "work" },
  { label: "About", path: "about", page: "about" },
  { label: "Writing", path: "writing", page: "writing" },
  { label: "Contact", path: "contact", page: "contact" },
]

/**
 * The filter behind every tinted photograph: the picture's light and dark are kept, and its colors are
 * replaced by two of the theme's (--sh-duo-dark for the shadows, --sh-duo-light for the highlights).
 * It is drawn once per page; the pictures point at it with filter: url(#sh-duo).
 */
export function TintFilter() {
  return (
    <svg className="sh-defs" aria-hidden="true" focusable="false">
      <filter id="sh-duo" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        {/* How light each point is, with a little more contrast, kept as the picture's opacity. */}
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.2126 0.7152 0.0722 0 0" result="tone" />
        <feComponentTransfer in="tone" result="tone">
          <feFuncA type="gamma" amplitude="1.5" exponent="0.72" offset="0" />
        </feComponentTransfer>
        {/* The light color where the picture is light, over the dark color everywhere. */}
        <feFlood className="sh-flood-light" result="light" />
        <feComposite in="light" in2="tone" operator="in" result="lit" />
        <feFlood className="sh-flood-dark" result="dark" />
        <feMerge>
          <feMergeNode in="dark" />
          <feMergeNode in="lit" />
        </feMerge>
      </filter>
    </svg>
  )
}

/** A small label: a dot and a word or two. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-[13px] sm:text-[14px]", className)}>
      <span className="sh-dot" aria-hidden="true" />
      {children}
    </span>
  )
}

function PhoneMenu({ base, current }: { base: string; current: PageId }) {
  return (
    <MenuSheet>
      <nav aria-label="Main" className="grid">
        {NAV.map((n, i) => (
          <Link
            key={n.path}
            href={to(base, n.path)}
            aria-current={current === n.page ? "page" : undefined}
            className="flex items-baseline gap-4 border-t border-border py-4 last:border-b"
          >
            <span className="w-7 text-[13px] text-muted-foreground tabular-nums">{two(i + 1)}</span>
            <span className="dc-h text-[40px] leading-none">{n.label}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        {MORE.map((n) => (
          <Link key={n.path} href={to(base, n.path)} className="sh-link">
            {n.label}
          </Link>
        ))}
      </div>
      <div className="mt-auto grid gap-2">
        <p className="flex items-center gap-2.5">
          <span className="sh-dot" aria-hidden="true" /> {PERSON.available}
        </p>
        <a href={`mailto:${PERSON.email}`} className="sh-link w-fit">
          {PERSON.email}
        </a>
      </div>
    </MenuSheet>
  )
}

/** The top bar: the name, four pages, the local time, light or dark. On the home page and on a project it lies on the photograph. */
export function ShutterHeader({ base, current }: { base: string; current: PageId }) {
  const over = current === "home" || current === "project"
  return (
    <header className={cn("z-30 print:hidden", over ? "sh-bar-over absolute inset-x-0 top-0" : "sticky top-0 border-b border-border bg-background", EDGE)}>
      <a href="#main" className="sr-only z-50 rounded-md bg-background px-3 py-2 text-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <div className="flex h-[68px] items-center gap-7 text-[14.5px] leading-none">
        <Link href={to(base)} className="font-semibold" aria-current={current === "home" ? "page" : undefined}>
          {PERSON.name}
        </Link>
        <nav aria-label="Main" className="sh-nav ml-auto hidden items-baseline gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.path} href={to(base, n.path)} aria-current={current === n.page || (n.page === "work" && current === "project") ? "page" : undefined}>
              {n.label}
              {n.page === "work" ? <sup>{PROJECTS.length}</sup> : null}
            </Link>
          ))}
        </nav>
        <span className="hidden items-center gap-2 lg:inline-flex">
          {PERSON.city} <LocalTime />
        </span>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ModeToggle className="size-9" />
          <PhoneMenu base={base} current={current} />
        </div>
      </div>
    </header>
  )
}

function FooterList({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="md:col-span-2">
      <p className="text-[13px] text-muted-foreground">{title}</p>
      <ul className="mt-3 grid gap-2 text-[15px]">{children}</ul>
    </div>
  )
}

/** Every page ends in the theme's band color: one line, one button, the links, and the name as wide as the page. */
export function ShutterFooter({ base }: { base: string }) {
  return (
    <footer className="dc-band mt-auto overflow-hidden print:hidden">
      <Reveal className={cn("pt-20 sm:pt-28", EDGE)}>
        <p className="sh-rise flex items-center gap-2.5 text-[14px]">
          <span className="sh-dot sh-dot-live" aria-hidden="true" /> {PERSON.available}
        </p>
        <p className="sh-rise dc-h sh-big mt-6 max-w-[11em] leading-[0.96] [--sh-size:clamp(2.6rem,6.4vw,6.25rem)]" style={nth(1)}>
          {SIGN_OFF}
        </p>
        <div className="sh-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-4" style={nth(2)}>
          <Button size="lg" className="h-11 px-5 text-[15px]" nativeButton={false} render={<Link href={to(base, "contact")} />}>
            Start a project
          </Button>
          <a href={`mailto:${PERSON.email}`} className="sh-link text-[17px]">
            {PERSON.email}
          </a>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-border pt-8 sm:mt-28 md:grid-cols-12 md:gap-x-8">
          <div className="col-span-2 md:col-span-6">
            <Link href={to(base)} className="dc-h text-[20px]">
              {PERSON.name}
            </Link>
            <p className="mt-2 max-w-[24em] text-[15px] leading-relaxed text-muted-foreground">
              {PERSON.role}. {PERSON.city}, {PERSON.country}.
            </p>
          </div>
          <FooterList title="Pages">
            {NAV.map((n) => (
              <li key={n.path}>
                <Link href={to(base, n.path)} className="underline-offset-4 hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={to(base, "services")} className="underline-offset-4 hover:underline">
                Services
              </Link>
            </li>
          </FooterList>
          <FooterList title="More">
            {MORE.map((n) => (
              <li key={n.path}>
                <Link href={to(base, n.path)} className="underline-offset-4 hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </FooterList>
          <FooterList title="Elsewhere">
            {PERSON.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} rel="me" className="underline-offset-4 hover:underline">
                  {l.label}
                </a>
              </li>
            ))}
          </FooterList>
        </div>
        <p className="mt-12 border-t border-border py-5 text-center text-[13px] text-muted-foreground">
          © <ThisYear /> {PERSON.name} · {PERSON.city} <LocalTime />
        </p>
      </Reveal>
      {/* The name once more, as wide as the page. Any name fits; a long one just sets smaller. */}
      <p aria-hidden="true" className="dc-h px-[var(--sh-pad)] pt-4 pb-5 select-none sm:pb-7">
        <FitText>{PERSON.name}</FitText>
      </p>
    </footer>
  )
}

/** Top bar, page, footer: what every Shutter page sits in. */
export function ShutterFrame({ base, current, children }: { base: string; current: PageId; cta?: boolean; children: ReactNode }) {
  return (
    <>
      <ShutterHeader base={base} current={current} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <ShutterFooter base={base} />
    </>
  )
}

/** How an inner page opens: a small label, a very large title, and a lead with something beside it. */
export function Opening({ label, title, lead, aside, className }: { label: ReactNode; title: ReactNode; lead?: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <section className={cn("sh-page-in grid gap-y-7 pt-16 pb-14 sm:pt-24 sm:pb-20 md:grid-cols-12 md:gap-x-8", EDGE, className)}>
      <p className="md:col-span-12">
        <Label className="text-muted-foreground">{label}</Label>
      </p>
      <h1 className="dc-h sh-big leading-[0.92] [--sh-size:clamp(3.2rem,9.4vw,9.25rem)] md:col-span-12">{title}</h1>
      {lead ? <div className="max-w-[34em] text-[17px] leading-relaxed text-muted-foreground sm:text-[19px] md:col-span-7">{lead}</div> : null}
      {aside ? <div className="text-[14px] md:col-span-4 md:col-start-9 md:self-end">{aside}</div> : null}
    </section>
  )
}

/** A section's small label on a hairline, with a link on the right when there is more to see. */
export function SectionHead({ id, children, link }: { id?: string; children: ReactNode; link?: { href: string; label: string } }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-border pt-5 text-[13px] sm:text-[14px]">
      <h2 id={id}>
        <Label className="text-muted-foreground">{children}</Label>
      </h2>
      {link ? (
        <Link href={link.href} className="sh-link">
          {link.label}
        </Link>
      ) : null}
    </div>
  )
}
