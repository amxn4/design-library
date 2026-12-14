import { ArrowRight, ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type CareersTidewaterProps = {
  title: string
  body: string
  action: LinkRef
  /** One card per department, each with its open-role count and a few sample roles. */
  teams: { title: string; count: number; roles: string[]; photo: ImageRef; href: string }[]
  countLine: string
}

export const careersTidewaterDefaults: CareersTidewaterProps = {
  title: "Nine hotels, one coast, 23 roles",
  body: "Tidewater runs nine small hotels along the Cornish and Devon coast. We hire for warmth first and teach the rest.",
  action: { label: "Browse all roles", href: "#roles" },
  countLine: "23 open roles across nine hotels, from May to October and all year round",
  teams: [
    {
      title: "Front of house",
      count: 8,
      roles: ["Night Receptionist, St Ives", "Guest Experience Host, Salcombe", "Concierge, Padstow"],
      photo: { src: "https://www.themes.dev/r/ui/media/careers/tidewater/front-desk.webp", alt: "A key card and a brass bell resting on a polished timber reception desk in a hotel lobby", width: 400, height: 533 },
      href: "#front-of-house",
    },
    {
      title: "Kitchen",
      count: 7,
      roles: ["Sous Chef, Padstow", "Commis Chef, Fowey", "Breakfast Cook, Salcombe"],
      photo: { src: "https://www.themes.dev/r/ui/media/careers/tidewater/kitchen.webp", alt: "A young chef plating a dish at the pass", width: 400, height: 533 },
      href: "#kitchen",
    },
    {
      title: "Rooms",
      count: 8,
      roles: ["Head Housekeeper, St Ives", "Room Attendant, Fowey", "Laundry Lead, Falmouth"],
      photo: { src: "https://www.themes.dev/r/ui/media/careers/tidewater/rooms.webp", alt: "A housekeeper smoothing white linen on a made bed", width: 400, height: 533 },
      href: "#rooms",
    },
  ],
}

export function CareersTidewater(props: CareersTidewaterProps | Partial<Record<keyof CareersTidewaterProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as CareersTidewaterProps) : careersTidewaterDefaults)

  return (
    <section aria-labelledby="tidewater-careers-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="mx-auto max-w-[640px] text-center">
          <h2
            id="tidewater-careers-title"
            className="text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[56px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-lg leading-[1.5] text-muted-foreground">{c.body}</p>
          <a href={c.action.href} className={cn(buttonVariants({ size: "lg" }), "mt-8 h-11 rounded-full px-6 text-[15px]")}>
            {c.action.label}
            <ArrowRight data-icon="inline-end" aria-hidden />
          </a>
        </div>

        <ul className="mt-14 grid gap-2 sm:grid-cols-3 lg:mt-20">
          {c.teams.map((t) => (
            <li key={t.title} className="group relative overflow-hidden rounded-3xl bg-muted">
              <img
                src={t.photo.src}
                style={photoFit(t.photo)}
                alt={t.photo.alt}
                width={t.photo.width}
                height={t.photo.height}
                className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:aspect-[3/4.4]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent p-6 pt-28 text-white lg:p-8 lg:pt-32">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl leading-[1.15] font-semibold tracking-[-0.01em]">
                    <a
                      href={t.href}
                      className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-white/70 focus-visible:after:ring-inset"
                    >
                      {t.title}
                    </a>
                  </h3>
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur-sm">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <p className="mt-1.5 text-[15px] text-white/80">{t.count} open roles</p>
                <ul className="mt-4 space-y-1.5 border-t border-white/25 pt-4 text-[15px] leading-[1.35] text-white/90">
                  {t.roles.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-base text-muted-foreground">{c.countLine}</p>
      </div>
    </section>
  )
}
