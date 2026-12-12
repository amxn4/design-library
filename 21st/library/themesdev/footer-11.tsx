import { ArrowRight, ArrowUpRight, AudioLines } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type FooterEarshotProps = {
  brand: { name: string; tagline: string }
  cta: { title: string; body: string; primary: LinkRef; secondary: LinkRef; note: string }
  /** A calm, light landscape: the white headline sits on its upper half under a soft scrim. */
  photo: ImageRef
  news: { label: string; title: string; link: LinkRef }
  status: LinkRef
  /** Four columns read best beside the brand cell. */
  columns: { title: string; links: LinkRef[] }[]
  imports: { label: string; items: string[] }
  social: LinkRef[]
  legal: LinkRef[]
  copyright: string
}

export const footerEarshotDefaults: FooterEarshotProps = {
  brand: { name: "Earshot", tagline: "The research repository for product teams that talk to customers every week." },
  cta: {
    title: "Every interview, finally in one place.",
    body: "Earshot transcribes, tags and links your customer calls, so the next roadmap debate starts from what people said.",
    primary: { label: "Start free", href: "/signup" },
    secondary: { label: "Book a demo", href: "/demo" },
    note: "Free for 3 projects · No card needed · SOC 2 Type II",
  },
  photo: {
    src: "https://www.themes.dev/r/ui/media/footer/earshot/dunes.webp",
    alt: "",
    width: 2480,
    height: 1860,
  },
  news: {
    label: "New",
    title: "Clip reels: share a 60-second cut of any call with the whole team.",
    link: { label: "Read the changelog", href: "/changelog" },
  },
  status: { label: "All systems normal", href: "https://status.earshot.app" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "Transcripts", href: "/product/transcripts" },
        { label: "Tags and themes", href: "/product/tags" },
        { label: "Insight boards", href: "/product/boards" },
        { label: "Clip reels", href: "/product/clips" },
        { label: "Participant CRM", href: "/product/participants" },
        { label: "Pricing", href: "/pricing" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Interview guides", href: "/guides" },
        { label: "Templates", href: "/templates" },
        { label: "Customer stories", href: "/customers" },
        { label: "Research ops blog", href: "/blog" },
        { label: "Webinars", href: "/webinars" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Careers · 4 open", href: "/careers" },
        { label: "Security", href: "/security" },
        { label: "Contact sales", href: "/sales" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Help centre", href: "/help" },
        { label: "API docs", href: "/docs" },
        { label: "Status", href: "https://status.earshot.app" },
        { label: "Contact support", href: "/support" },
      ],
    },
  ],
  imports: { label: "Imports calls from", items: ["Zoom", "Google Meet", "Teams", "Slack huddles"] },
  social: [
    { label: "LinkedIn", href: "https://linkedin.com" },
    { label: "YouTube", href: "https://youtube.com" },
    { label: "Bluesky", href: "https://bsky.app" },
  ],
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "DPA", href: "/dpa" },
    { label: "Cookies", href: "/cookies" },
  ],
  copyright: "© 2026 Earshot Labs BV, Amsterdam",
}

export function FooterEarshot(props: FooterEarshotProps | Partial<Record<keyof FooterEarshotProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FooterEarshotProps) : footerEarshotDefaults)

  return (
    <footer className="bg-background px-3 py-3 text-foreground sm:px-6 sm:py-6 lg:py-10">
      {/* The anchor: a photo panel carrying the closing line, with the footer card set inside it */}
      <div className="relative isolate mx-auto max-w-[1280px] overflow-hidden rounded-[28px]">
        <img
          src={c.photo.src}
          style={photoFit(c.photo)}
          alt={c.photo.alt}
          width={c.photo.width}
          height={c.photo.height}
          className="absolute inset-x-0 -top-[35%] -z-20 h-[135%] w-full object-cover object-bottom"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/50 via-black/25 to-transparent" />

        <div className="px-6 pt-16 pb-14 text-center text-white sm:pt-20 lg:pt-28 lg:pb-24">
          <h2 className="mx-auto max-w-[14ch] text-[40px] leading-[1.04] font-semibold tracking-[-0.024em] text-balance lg:text-[64px] lg:leading-none lg:tracking-[-0.03em]">
            {c.cta.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-[17px] leading-[1.5] text-white/90 lg:text-[18px]">
            {c.cta.body}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={c.cta.primary.href}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 px-5 text-[15px] shadow-lg shadow-black/25"
              )}
            >
              {c.cta.primary.label}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </a>
            <a
              href={c.cta.secondary.href}
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-11 border-white/60 bg-black/25 px-5 text-[15px] text-white backdrop-blur-sm hover:bg-black/40 hover:text-white dark:border-white/60 dark:bg-black/25 dark:hover:bg-black/40"
              )}
            >
              {c.cta.secondary.label}
            </a>
          </div>
          <p className="mt-5 text-[14px] font-medium text-white/90">{c.cta.note}</p>
        </div>

        <div className="px-3 pb-3 sm:px-6 sm:pb-6 lg:px-10 lg:pb-10">
          <div className="rounded-2xl bg-card/90 p-6 text-card-foreground shadow-2xl shadow-black/20 ring-1 ring-foreground/5 backdrop-blur-md sm:p-8 lg:p-10">
            <div className="flex items-center justify-between gap-4">
              <a href="/" className="inline-flex items-center gap-2.5 rounded-md">
                <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <AudioLines className="size-4" aria-hidden />
                </span>
                <span className="text-[20px] leading-[1.25] font-semibold tracking-[-0.01em]">{c.brand.name}</span>
              </a>
              <a
                href={c.status.href}
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[13px] font-medium hover:bg-muted"
              >
                <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" aria-hidden />
                {c.status.label}
              </a>
            </div>

            <Separator className="my-7 lg:my-8" />

            <div className="grid gap-10 lg:grid-cols-[1.35fr_3fr] lg:gap-12">
              <div className="flex flex-col gap-6">
                <p className="max-w-[34ch] text-[15px] leading-[1.5] text-muted-foreground">{c.brand.tagline}</p>
                <a
                  href={c.news.link.href}
                  className="group block rounded-xl bg-muted/70 p-4 transition-colors hover:bg-muted"
                >
                  <Badge className="rounded-full">{c.news.label}</Badge>
                  <span className="mt-3 block text-[15px] leading-[1.4] font-medium">{c.news.title}</span>
                  <span className="mt-3 flex items-center gap-1 text-[14px] text-muted-foreground group-hover:text-foreground">
                    {c.news.link.label}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </span>
                </a>
              </div>

              <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
                {c.columns.map((col) => (
                  <div key={col.title}>
                    <h2 className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                      {col.title}
                    </h2>
                    <ul className="mt-4 grid gap-3">
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <a
                            href={l.href}
                            className="text-[15px] leading-[1.25] font-medium underline-offset-4 hover:underline"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>

            <Separator className="my-7 lg:my-8" />

            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[14px] text-muted-foreground">{c.imports.label}</span>
                {c.imports.items.map((i) => (
                  <Badge key={i} variant="outline" className="h-7 rounded-full bg-background px-3 text-[13px] font-normal">
                    {i}
                  </Badge>
                ))}
              </div>
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]" aria-label="Earshot on social media">
                {c.social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
                      {s.label}
                      <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6 text-[14px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>{c.copyright}</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {c.legal.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="underline-offset-4 hover:text-foreground hover:underline">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
