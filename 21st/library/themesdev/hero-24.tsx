import { ArrowRight, MoveRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type HeroMorrowProps = {
  title: string
  body: string
  primary: LinkRef
  secondary: LinkRef
  photo: ImageRef
  photoTall: ImageRef
  kicker: string
  manifesto: string
  facts: { value: string; label: string }[]
}

export const heroMorrowDefaults: HeroMorrowProps = {
  title: "Roasted for slow mornings",
  body: "Single-origin filter coffee, roasted in Antwerp every Tuesday and at your door by Friday.",
  primary: { label: "Start a subscription", href: "#subscribe" },
  secondary: { label: "Or shop all 14 coffees", href: "#shop" },
  photo: {
    src: "https://www.themes.dev/r/ui/media/heroes/morrow/cup.webp",
    alt: "A white cup of black coffee on a stone counter next to a glass jar of roasted coffee beans.",
    width: 2880,
    height: 1620,
  },
  photoTall: {
    src: "https://www.themes.dev/r/ui/media/heroes/morrow/cup-tall.webp",
    alt: "A white cup of black filter coffee on a stone counter next to a glass pour-over.",
    width: 780,
    height: 1040,
  },
  kicker: "Why we roast",
  manifesto: "We pay farmers 2.4 times the market price and print it on every bag.",
  facts: [
    { value: "11", label: "farms in Ethiopia, Peru and Rwanda" },
    { value: "€11.50", label: "a 250 g bag on subscription" },
    { value: "4 days", label: "from roaster to your cup" },
  ],
}

export function HeroMorrow(props: HeroMorrowProps | Partial<Record<keyof HeroMorrowProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as HeroMorrowProps) : heroMorrowDefaults)

  return (
    <section aria-labelledby="morrow-title" className="bg-background">
      <div className="relative isolate flex min-h-[560px] items-end overflow-hidden md:h-[600px]">
        <picture>
          <source media="(min-width: 768px)" srcSet={c.photo.src} width={c.photo.width} height={c.photo.height} />
          <img
            src={c.photoTall.src}
            style={photoFit(c.photoTall)}
            alt={c.photoTall.alt}
            width={c.photoTall.width}
            height={c.photoTall.height}
            className="absolute inset-0 -z-10 size-full object-cover md:-scale-x-100"
          />
        </picture>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/0 md:bg-gradient-to-r md:from-black/70 md:via-black/30"
        />
        <div className="mx-auto w-full max-w-6xl px-6 pt-40 pb-12 md:pb-16">
          <div className="max-w-[560px] text-white">
            <h1
              id="morrow-title"
              className="text-[44px] leading-[1.04] font-extrabold tracking-[-0.024em] uppercase text-balance md:text-[64px] md:leading-none md:tracking-[-0.03em]"
            >
              {c.title}
            </h1>
            <p className="mt-4 max-w-[42ch] text-[17px] leading-[1.5] text-white/90">{c.body}</p>
            <div className="mt-7 flex flex-col items-start gap-4">
              <a
                href={c.primary.href}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full rounded-none bg-white px-6 text-[15px] text-neutral-950 hover:bg-white/90 sm:w-72"
                )}
              >
                <MoveRight className="size-5" aria-hidden />
                {c.primary.label}
              </a>
              <a
                href={c.secondary.href}
                className="inline-flex items-center gap-1.5 rounded-sm text-[15px] font-medium text-white underline underline-offset-4 outline-none hover:text-white/85 focus-visible:ring-3 focus-visible:ring-white/60"
              >
                {c.secondary.label}
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-16 md:grid-cols-[160px_1fr] md:gap-10 lg:py-24">
        <p className="pt-2 text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
        <div>
          <p className="text-[36px] leading-[1.08] font-extrabold tracking-[-0.018em] uppercase text-balance md:text-[60px] md:leading-none md:tracking-[-0.03em]">
            {c.manifesto}
          </p>
          <dl className="mt-12 grid gap-6 border-t pt-6 sm:grid-cols-3">
            {c.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-sm text-muted-foreground">{f.label}</dt>
                <dd className="text-[32px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
