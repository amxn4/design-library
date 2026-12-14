import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type Story = {
  company: string
  headline: string
  quote: string
  name: string
  role: string
  photo: ImageRef
  stats: { value: string; label: string }[]
  link: LinkRef
}

export type SplitPlumblineProps = {
  kicker: string
  title: string
  stories: Story[]
}

export const splitPlumblineDefaults: SplitPlumblineProps = {
  kicker: "Customer stories",
  title: "Site paperwork, finished by lunch",
  stories: [
    {
      company: "Bouwgroep Hendriks",
      headline: "From four hours of site reports to twenty minutes",
      quote:
        "Our site managers used to write up every inspection at the kitchen table. Now the report is done before they leave the site, with photos and the defect list attached.",
      name: "Anouk Hendriks",
      role: "Site manager, Bouwgroep Hendriks, Zwolle",
      photo: {
        src: "https://www.themes.dev/r/ui/media/split/plumbline/anouk.webp",
        alt: "Anouk Hendriks, a site manager in a hi-vis vest and white hard hat, holding a tablet on a building site.",
        width: 1040,
        height: 1387,
      },
      stats: [
        { value: "-3.7 h", label: "per report" },
        { value: "62%", label: "fewer open defects at handover" },
      ],
      link: { label: "Read the Hendriks story", href: "#hendriks" },
    },
    {
      company: "Van Dijk Bouw",
      headline: "Every subcontractor on the same list, every morning",
      quote:
        "I have eleven crews on a block of forty homes. Plumbline shows me who has signed off what, so I stop chasing people by phone and start the day on the site.",
      name: "Wout van Dijk",
      role: "Foreman, Van Dijk Bouw, Apeldoorn",
      photo: {
        src: "https://www.themes.dev/r/ui/media/split/plumbline/wout.webp",
        alt: "Wout van Dijk, a foreman in an orange hard hat, standing in front of a half-built brick house.",
        width: 1040,
        height: 1387,
      },
      stats: [
        { value: "11", label: "crews on one live checklist" },
        { value: "5 weeks", label: "earlier handover on the last block" },
      ],
      link: { label: "Read the Van Dijk story", href: "#vandijk" },
    },
    {
      company: "Elektra Yilmaz",
      headline: "Invoices that go out the day the work is signed",
      quote:
        "The client signs on the tablet, the photos are attached and the invoice goes out that afternoon. My average payment time dropped from 41 days to 19.",
      name: "Yasmin Yilmaz",
      role: "Owner, Elektra Yilmaz, Rotterdam",
      photo: {
        src: "https://www.themes.dev/r/ui/media/split/plumbline/yasmin.webp",
        alt: "Yasmin Yilmaz, an electrician in dark overalls, holding a clipboard in a kitchen under renovation.",
        width: 1040,
        height: 1387,
      },
      stats: [
        { value: "19 days", label: "average payment time, was 41" },
        { value: "100%", label: "jobs with signed photo proof" },
      ],
      link: { label: "Read the Yilmaz story", href: "#yilmaz" },
    },
  ],
}

export function SplitPlumbline(props: SplitPlumblineProps | Partial<Record<keyof SplitPlumblineProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as SplitPlumblineProps) : splitPlumblineDefaults)

  return (
    <section aria-labelledby="plumbline-title" className="bg-muted/40 py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
        <h2
          id="plumbline-title"
          className="mt-4 max-w-[18ch] text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[56px] lg:leading-[1.04] lg:tracking-[-0.024em]"
        >
          {c.title}
        </h2>

        <Tabs defaultValue={c.stories[0]?.company} className="mt-10 gap-10 lg:mt-12">
          <TabsList className="h-auto w-full flex-wrap group-data-horizontal/tabs:h-auto justify-start gap-2 bg-transparent p-0">
            {c.stories.map((s) => (
              <TabsTrigger
                key={s.company}
                value={s.company}
                className="h-11 flex-none rounded-full border-border bg-background px-5 text-[15px] font-medium text-foreground/70 data-active:border-foreground data-active:bg-foreground data-active:text-background dark:data-active:bg-foreground dark:data-active:text-background"
              >
                {s.company}
              </TabsTrigger>
            ))}
          </TabsList>

          {c.stories.map((s) => (
            <TabsContent key={s.company} value={s.company} className="text-base">
              <div className="grid gap-10 lg:grid-cols-[1fr_440px] lg:items-stretch lg:gap-20">
                <div className="flex flex-col">
                  <h3 className="max-w-[20ch] text-[32px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[44px] lg:leading-[1.04] lg:tracking-[-0.024em]">
                    {s.headline}
                  </h3>
                  <figure className="mt-8 lg:mt-10">
                    <blockquote className="max-w-[52ch] border-l-2 border-foreground/80 pl-6 text-xl leading-[1.5] text-foreground/90 lg:text-[22px]">
                      {s.quote}
                    </blockquote>
                    <figcaption className="mt-6 pl-6">
                      <p className="text-base leading-[1.25] font-semibold">{s.name}</p>
                      <p className="mt-1 text-[15px] leading-[1.25] text-muted-foreground">{s.role}</p>
                    </figcaption>
                  </figure>
                  <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-border pt-8 lg:mt-auto">
                    {s.stats.map((st) => (
                      <div key={st.label}>
                        <dd className="text-[40px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums lg:text-[56px]">
                          {st.value}
                        </dd>
                        <dt className="mt-3 max-w-[22ch] text-[15px] leading-[1.25] text-muted-foreground">{st.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <a
                    href={s.link.href}
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-8 h-11 w-fit px-5 text-[15px]")}
                  >
                    {s.link.label}
                    <ArrowRight data-icon="inline-end" aria-hidden />
                  </a>
                </div>
                <img
                  src={s.photo.src}
                  style={photoFit(s.photo)}
                  alt={s.photo.alt}
                  width={s.photo.width}
                  height={s.photo.height}
                  loading="lazy"
                  className="aspect-[3/4] w-full max-w-[440px] rounded-3xl object-cover lg:max-w-none"
                />
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
