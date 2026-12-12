import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type ProgrammeRow = { title: string; type?: string; photo?: ImageRef; href: string }

export type HeroHallwayProps = {
  wordmark: string
  title: string
  sticker: string
  descriptor: string
  meta: string
  ticket: LinkRef
  rows: ProgrammeRow[]
}

const thumb = (name: string, alt = ""): ImageRef => ({ src: `https://www.themes.dev/r/ui/media/heroes/hallway/${name}.webp`, alt, width: 640, height: 640 })

export const heroHallwayDefaults: HeroHallwayProps = {
  wordmark: "Hallway",
  title: "Hallway 2027, a design engineering conference",
  sticker: "9–11 June",
  descriptor: "Two days on design engineering · Rotterdam",
  meta: "Pier Seven, Rotterdam · 900 seats",
  ticket: { label: "Get a ticket, €340", href: "#tickets" },
  rows: [
    { title: "Programme: 31 talks & 12 workshops", href: "#programme" },
    { title: "Ines Duarte", type: "Opening keynote", photo: thumb("stage"), href: "#duarte" },
    { title: "Prototyping in the browser", type: "Workshop", photo: thumb("workshop"), href: "#workshops" },
    { title: "The venue: Pier Seven", type: "Day 1 & 2", photo: thumb("venue"), href: "#venue" },
  ],
}

export function HeroHallway(props: HeroHallwayProps | Partial<Record<keyof HeroHallwayProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as HeroHallwayProps) : heroHallwayDefaults)

  return (
    <section aria-labelledby="hallway-title" className="overflow-hidden bg-background text-foreground">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-8">
        <div className="flex items-center justify-between gap-4 pt-5 text-sm">
          <p className="text-muted-foreground">{c.meta}</p>
          <a href={c.ticket.href} className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-none px-5 text-[15px]")}>
            {c.ticket.label}
          </a>
        </div>

        <div className="relative mt-4 lg:mt-2">
          <h1 id="hallway-title">
            <span className="sr-only">{c.title}</span>
            <span
              aria-hidden
              className="block text-[18.8vw] leading-[0.82] font-medium tracking-[-0.05em] uppercase min-[1440px]:text-[270px]"
            >
              {c.wordmark}
            </span>
          </h1>
          <p
            className="mt-4 inline-block -rotate-3 border-2 border-foreground bg-background px-[0.5em] py-[0.15em] text-[24px] leading-none font-semibold tracking-[-0.03em] shadow-[4px_4px_0_0] shadow-foreground lg:absolute lg:right-[1%] lg:bottom-[2%] lg:mt-0 lg:-rotate-6 lg:text-[4vw] lg:shadow-[6px_6px_0_0] min-[1440px]:text-[56px]"
          >
            {c.sticker}
          </p>
        </div>

        <p className="mt-5 text-[15px] leading-[1.25] font-medium tracking-[0.04em] uppercase lg:mt-6 lg:text-[20px]">{c.descriptor}</p>
      </div>

      <ul className="mt-8 border-t-2 border-foreground lg:mt-10">
        {c.rows.map((r) => (
          <li key={r.title} className="border-b-2 border-foreground">
            <a
              href={r.href}
              className="group mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:flex-nowrap lg:px-8 lg:py-5"
            >
              {r.photo ? (
                <img
                  src={r.photo.src}
                  style={photoFit(r.photo)}
                  alt={r.photo.alt}
                  width={r.photo.width}
                  height={r.photo.height}
                  className="h-12 w-16 shrink-0 object-cover lg:h-[72px] lg:w-24"
                />
              ) : null}
              <span className="text-[28px] leading-[1.08] font-medium tracking-[-0.018em] uppercase lg:text-[52px] lg:leading-none lg:tracking-[-0.03em]">
                {r.title}
                <ArrowRight
                  className="ml-[0.3em] inline size-[0.9em] align-[-0.1em] transition-transform group-hover:translate-x-1"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </span>
              {r.type ? <span className="w-full text-[13px] font-medium tracking-[0.08em] uppercase lg:w-auto lg:text-[15px]">{r.type}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
