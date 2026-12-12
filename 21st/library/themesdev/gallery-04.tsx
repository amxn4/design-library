import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type LarchwoodProject = { title: string; tagline: string; photo: ImageRef; href: string }

export type GalleryLarchwoodProps = {
  kicker: string
  title: string
  body: string
  /** Six fill the bento: one wide, two across, three across. */
  projects: LarchwoodProject[]
  more: LinkRef
}

const photo = (src: string, alt: string, w = 1024, h = 576): ImageRef => ({ src, alt, width: w, height: h })

export const galleryLarchwoodDefaults: GalleryLarchwoodProps = {
  kicker: "Larchwood Joinery, Leeds",
  title: "Built in the workshop, fitted to the room",
  body: "Kitchens, stairs and storage drawn for old houses and made by eleven joiners in one Armley workshop.",
  projects: [
    { title: "The Hallam kitchen", tagline: "Solid oak and walnut, Sheffield", href: "#hallam", photo: photo("https://www.themes.dev/r/ui/media/gallery/larchwood/kitchen.webp", "A bespoke solid oak kitchen with a walnut island and tall sash windows.") },
    { title: "Stair at Moor Lodge", tagline: "Oak treads on blackened steel", href: "#moor-lodge", photo: photo("https://www.themes.dev/r/ui/media/gallery/larchwood/stair.webp", "An oak and blackened steel staircase rising through a Victorian hallway.") },
    { title: "Reading room, Headingley", tagline: "Floor-to-ceiling oak shelving", href: "#headingley", photo: photo("https://www.themes.dev/r/ui/media/gallery/larchwood/library.webp", "A floor-to-ceiling oak bookcase alcove with a rolling ladder and a reading chair.") },
    { title: "Dressing room", tagline: "Pale ash with brass rails", href: "#dressing-room", photo: photo("https://www.themes.dev/r/ui/media/gallery/larchwood/wardrobe.webp", "A walk-in wardrobe in pale ash with shelves, drawers and brass rails.", 1024, 1024) },
    { title: "Kiln Street Coffee", tagline: "Birch ply counter, terrazzo top", href: "#kiln-street", photo: photo("https://www.themes.dev/r/ui/media/gallery/larchwood/counter.webp", "A cafe service counter in birch plywood with a pale terrazzo top.", 1024, 1024) },
    { title: "Bay seat, Roundhay", tagline: "Built-in oak storage drawers", href: "#roundhay", photo: photo("https://www.themes.dev/r/ui/media/gallery/larchwood/window-seat.webp", "A bay window seat with oak storage drawers and linen cushions.", 1024, 1024) },
  ],
  more: { label: "All 48 projects", href: "#projects" },
}

function Tile({ p, ratio, wide }: { p: LarchwoodProject; ratio: string; wide?: boolean }) {
  return (
    <a href={p.href} className="group block overflow-hidden rounded-2xl bg-black text-white outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <figure>
        <img
          src={p.photo.src}
          style={photoFit(p.photo)}
          alt={p.photo.alt}
          width={p.photo.width}
          height={p.photo.height}
          loading="lazy"
          className={cn("w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]", ratio)}
        />
        <figcaption className={cn("bg-black px-5 py-4", wide && "lg:px-7 lg:py-5")}>
          <h3 className="text-[18px] leading-[1.25] font-medium">{p.title}</h3>
          <p className="mt-0.5 text-[13px] leading-[1.25] text-white/70">{p.tagline}</p>
        </figcaption>
      </figure>
    </a>
  )
}

export function GalleryLarchwood(props: GalleryLarchwoodProps | Partial<Record<keyof GalleryLarchwoodProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as GalleryLarchwoodProps) : galleryLarchwoodDefaults)
  const [first, ...rest] = c.projects
  const pair = rest.slice(0, 2)
  const trio = rest.slice(2, 5)

  return (
    <section aria-labelledby="larchwood-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="mx-auto max-w-[1080px]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <div className="max-w-[620px]">
              <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
              <h2
                id="larchwood-title"
                className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[48px] lg:leading-[1.04] lg:tracking-[-0.024em]"
              >
                {c.title}
              </h2>
            </div>
            <div className="max-w-[40ch] lg:pb-1">
              <p className="text-[17px] leading-[1.5] text-muted-foreground">{c.body}</p>
              <a
                href={c.more.href}
                className="mt-4 inline-flex items-center gap-2 rounded-sm text-[15px] font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {c.more.label}
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          <div className="mt-12 grid gap-3 lg:gap-4">
            {first && <Tile p={first} ratio="aspect-[16/9] lg:aspect-[2.8/1]" wide />}
            <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
              {pair.map((p) => (
                <Tile key={p.title} p={p} ratio="aspect-[3/2] lg:aspect-[16/10]" />
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:gap-4">
              {trio.map((p) => (
                <Tile key={p.title} p={p} ratio="aspect-[3/2] sm:aspect-[4/3]" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
