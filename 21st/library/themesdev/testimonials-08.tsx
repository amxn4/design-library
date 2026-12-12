import { ArrowRight, MapPin, Play } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type Testimonial = {
  quote: string
  name: string
  role: string
  photo: ImageRef
  /** Where the member lives or works, shown top left. */
  from: string
  /** Length of the video. */
  when: string
  href: string
}

export type TestimonialsTerplijnProps = {
  kicker: string
  title: string
  body: string
  /** Five read best: the middle one is shown larger with its quote. */
  testimonials: Testimonial[]
  more: LinkRef
}

const photo = (src: string, alt: string): ImageRef => ({
  src,
  alt,
  width: 560,
  height: 784,
})

export const testimonialsTerplijnDefaults: TestimonialsTerplijnProps = {
  kicker: "Rider stories",
  title: "Our riders tell it better",
  body: "Terplijn runs 38 village bus routes across north Friesland, and the on-demand Belbus where no line goes. Five regular riders on what the bus changed for them.",
  testimonials: [
    {
      quote: "I stopped driving after my eye operation. The 7:52 stops at the end of my lane, so I still get to the cattle market every Tuesday.",
      name: "Sjoerd Hoekstra",
      role: "Dairy farmer, rides line 51",
      photo: photo("https://www.themes.dev/r/ui/media/testimonials/terplijn/farmer.webp", "Sjoerd Hoekstra, a dairy farmer in a flat cap, talking in his barn."),
      from: "Wierum",
      when: "2:48",
      href: "#story-sjoerd",
    },
    {
      quote: "The school run used to be my car. Now the kids take line 66 and we sold the second car.",
      name: "Anjali Mehta",
      role: "Teacher, rides line 66",
      photo: photo("https://www.themes.dev/r/ui/media/testimonials/terplijn/teacher.webp", "Anjali Mehta in a mustard sweater, talking at her kitchen table."),
      from: "Holwerd",
      when: "1:55",
      href: "#story-anjali",
    },
    {
      quote:
        "Since the Sunday buses started running every hour, my Sunday takings are up a third. Walkers come in off the 14:10, have lunch and catch the 16:10 back.",
      name: "Daan Wiersma",
      role: "Café owner, at the line 50 stop",
      photo: photo("https://www.themes.dev/r/ui/media/testimonials/terplijn/cafe-owner.webp", "Daan Wiersma, a bearded café owner in a denim shirt, smiling in his café."),
      from: "Ternaard",
      when: "3:12",
      href: "#story-daan",
    },
    {
      quote: "I call the Belbus at nine, it picks me up at the door at ten. Three euros to the hospital in Dokkum.",
      name: "Grace Mensah",
      role: "Retired nurse, rides the Belbus",
      photo: photo("https://www.themes.dev/r/ui/media/testimonials/terplijn/retiree.webp", "Grace Mensah, a retired nurse with short grey hair, laughing in her living room."),
      from: "Paesens",
      when: "2:20",
      href: "#story-grace",
    },
    {
      quote: "I sold my car when I started here. Line 50 gets me to the workshop by 8:05, even in January.",
      name: "Femke Postma",
      role: "Bike mechanic, rides line 50",
      photo: photo("https://www.themes.dev/r/ui/media/testimonials/terplijn/mechanic.webp", "Femke Postma in work overalls, talking in her bicycle workshop."),
      from: "Moddergat",
      when: "1:41",
      href: "#story-femke",
    },
  ],
  more: { label: "Watch all 26 rider stories", href: "#stories" },
}

export function TestimonialsTerplijn(props: TestimonialsTerplijnProps | Partial<Record<keyof TestimonialsTerplijnProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as TestimonialsTerplijnProps) : testimonialsTerplijnDefaults)
  const mid = Math.floor(c.testimonials.length / 2)

  return (
    <section aria-labelledby="terplijn-title" className="overflow-hidden bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[760px] px-6 text-center">
        <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
        <h2
          id="terplijn-title"
          className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[52px] lg:leading-[1.04] lg:tracking-[-0.024em]"
        >
          {c.title}
        </h2>
        <p className="mx-auto mt-5 max-w-[56ch] text-lg leading-[1.5] text-muted-foreground">{c.body}</p>
      </div>

      <ul
        className="mt-14 flex snap-x snap-mandatory items-center gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 [scrollbar-width:none] lg:mt-16 lg:justify-center lg:gap-5 lg:overflow-visible lg:px-0"
        aria-label="Video stories"
      >
        {c.testimonials.map((t, i) => {
          const big = i === mid
          return (
            <li
              key={t.name}
              className={cn(
                "relative shrink-0 snap-start",
                big ? "w-[280px] sm:w-[340px] lg:w-[356px]" : "w-[240px] sm:w-[270px] lg:w-[284px]"
              )}
            >
              <a
                href={t.href}
                className="group relative block overflow-hidden rounded-2xl bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                aria-label={`Play ${t.name}'s story, ${t.when}`}
              >
                <img
                  src={t.photo.src}
                  style={photoFit(t.photo)}
                  alt={t.photo.alt}
                  width={t.photo.width}
                  height={t.photo.height}
                  loading="lazy"
                  className="aspect-[5/7] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                <span className="absolute top-3.5 left-3.5 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur-sm">
                  <MapPin className="size-3.5" aria-hidden />
                  {t.from}
                </span>
                <span className="absolute top-3.5 right-3.5 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-medium text-white tabular-nums backdrop-blur-sm">
                  {t.when}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-black shadow-lg backdrop-blur-sm transition-transform group-hover:scale-105",
                    big ? "size-16" : "size-12"
                  )}
                >
                  <Play className={cn("translate-x-px fill-current", big ? "size-6" : "size-5")} />
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-5 pt-20 pb-5 text-white">
                  {big && (
                    <span className="mb-3 block text-[17px] leading-[1.35] font-medium text-pretty">“{t.quote}”</span>
                  )}
                  <span className={cn("block font-semibold", big ? "text-[17px]" : "text-[15px]")}>{t.name}</span>
                  <span className="block text-[13px] leading-[1.3] text-white/80">{t.role}</span>
                </span>
              </a>
              {!big && <p className="sr-only">“{t.quote}”</p>}
            </li>
          )
        })}
      </ul>

      <div className="mx-auto mt-10 flex max-w-[1280px] justify-center px-6 lg:px-10">
        <a href={c.more.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-[15px]")}>
          {c.more.label}
          <ArrowRight data-icon="inline-end" aria-hidden />
        </a>
      </div>
    </section>
  )
}
