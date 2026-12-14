import { ArrowRight, Check, Clock, Phone, Plane, Stethoscope, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { clock: Clock, plane: Plane, stethoscope: Stethoscope } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type Coverage = { label: string; body: string }
export type Plan = {
  name: string
  /** Shown as the figure, e.g. "€14.90". */
  price: string
  period: string
  /** One sentence under the name: what the plan is. */
  line: string
  /** Small print under the figure: what the example price is for. */
  priceNote: string
  /** The price with a voluntary excess. */
  excess: { label: string; price: string }
  photo: ImageRef
  /** Coverage rows: a bold label and what the plan pays. */
  features: Coverage[]
  action: LinkRef
  featured?: boolean
  badge?: string
}
export type Included = { icon: IconName; title: string; body: string }

export type PricingTussockProps = {
  kicker: string
  title: string
  body: string
  plans: Plan[]
  proof: { value: string; label: string; note: string }
  included: { title: string; items: Included[] }
  help: { title: string; body: string; action: LinkRef; phone: LinkRef; hours: string }
  note: string
}

export const pricingTussockDefaults: PricingTussockProps = {
  kicker: "Pet insurance",
  title: "Compare cover for your cat or dog",
  body: "Tussock insures 41,000 cats and dogs across the Netherlands. Pick a plan, then set your own excess. You can switch plan every year on your pet's birthday.",
  plans: [
    {
      name: "Essential",
      line: "Accidents and illness, up to €3,000 a year.",
      price: "€14.90",
      period: "a month",
      priceNote: "For a 3-year-old cat. Dogs from €21.40.",
      excess: { label: "With a €250 excess", price: "€11.60 a month" },
      photo: {
        src: "https://www.themes.dev/r/ui/media/pricing/tussock/cat.webp",
        alt: "An older man in a navy cardigan sits in an armchair by the window, stroking a ginger cat curled on his lap.",
        width: 920,
        height: 575,
      },
      features: [
        { label: "Vet bills a year", body: "Up to €3,000, including surgery and hospital stays." },
        { label: "What we pay back", body: "80% of every bill, straight to you or to the vet." },
        { label: "Dental", body: "Accidents only, such as a broken tooth." },
        { label: "Physio and hydrotherapy", body: "Not included." },
        { label: "Waiting period", body: "None for accidents, 30 days for illness." },
      ],
      action: { label: "Get a quote for Essential", href: "#quote-essential" },
    },
    {
      name: "Complete",
      line: "Twice the cover, with dental and physio.",
      price: "€24.80",
      period: "a month",
      priceNote: "For a 3-year-old cat. Dogs from €34.70.",
      excess: { label: "With a €250 excess", price: "€19.90 a month" },
      photo: {
        src: "https://www.themes.dev/r/ui/media/pricing/tussock/dog.webp",
        alt: "A young woman in a mustard sweater sits laughing on the living room floor beside a brown and white spaniel.",
        width: 920,
        height: 575,
      },
      features: [
        { label: "Vet bills a year", body: "Up to €7,500, including surgery and hospital stays." },
        { label: "What we pay back", body: "90% of every bill, and 100% at our 380 partner clinics." },
        { label: "Dental", body: "Accidents and tooth disease, up to €500 a year." },
        { label: "Physio and hydrotherapy", body: "Up to 12 sessions a year after an injury or operation." },
        { label: "Waiting period", body: "None for accidents, 14 days for illness." },
      ],
      action: { label: "Get a quote for Complete", href: "#quote-complete" },
      featured: true,
      badge: "Chosen by 7 in 10",
    },
  ],
  proof: {
    value: "4 days",
    label: "from claim to payment",
    note: "The average over 26,300 claims in 2025. Send the vet's bill from the app.",
  },
  included: {
    title: "In both plans",
    items: [
      { icon: "stethoscope", title: "Online vet, day and night", body: "Video call a vet at no cost." },
      { icon: "plane", title: "Cover abroad", body: "Up to 90 days a year in Europe." },
      { icon: "clock", title: "No upper age limit", body: "Insure at 8 weeks or at 12 years." },
    ],
  },
  help: {
    title: "Not sure which fits?",
    body: "Answer five questions about your pet and we suggest a plan and an excess.",
    action: { label: "Start the plan finder", href: "#finder" },
    phone: { label: "030 760 41 20", href: "tel:+31307604120" },
    hours: "Weekdays 08:30 to 18:00",
  },
  note: "Prices for 2026, including 21% insurance tax. Conditions your pet had before joining are not covered. Cancel monthly after the first year.",
}

function PlanCard({ p }: { p: Plan }) {
  return (
    <li
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl bg-muted/50 text-card-foreground",
        p.featured && "ring-1 ring-foreground",
      )}
    >
      <div className="relative p-2">
        <img
          src={p.photo.src}
          style={photoFit(p.photo)}
          alt={p.photo.alt}
          width={p.photo.width}
          height={p.photo.height}
          className="aspect-[16/9] w-full rounded-[18px] object-cover"
        />
        {p.badge && (
          <Badge className="absolute top-5 left-5 h-7 rounded-full px-3 text-[13px]">{p.badge}</Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col px-7 pt-6 pb-8 lg:px-8">
        <h3 className="text-[28px] leading-[1.08] font-semibold tracking-[-0.018em]">{p.name}</h3>
        <p className="mt-2 text-[17px] leading-[1.4] font-medium">{p.line}</p>

        <p className="mt-6 flex items-baseline gap-2">
          <span className="text-[52px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">{p.price}</span>
          <span className="text-base text-muted-foreground">{p.period}</span>
        </p>
        <p className="mt-2.5 text-[15px] leading-[1.45] text-muted-foreground">{p.priceNote}</p>
        <p className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-background px-4 py-3 text-[15px] ring-1 ring-border">
          <span className="text-muted-foreground">{p.excess.label}</span>
          <span className="font-semibold whitespace-nowrap tabular-nums">{p.excess.price}</span>
        </p>

        <dl className="mt-6 mb-8 divide-y divide-border border-y border-border">
          {p.features.map((f) => (
            <div key={f.label} className="grid gap-1 py-3.5 sm:grid-cols-[132px_1fr] sm:gap-4">
              <dt className="text-[15px] leading-[1.4] font-semibold">{f.label}</dt>
              <dd className="text-[15px] leading-[1.4] text-muted-foreground">{f.body}</dd>
            </div>
          ))}
        </dl>

        <a
          href={p.action.href}
          className={cn(
            buttonVariants({ variant: p.featured ? "default" : "outline", size: "lg" }),
            "mt-auto h-11 w-full px-5 text-[15px] sm:w-fit",
            !p.featured && "bg-background",
          )}
        >
          {p.action.label}
          <ArrowRight data-icon="inline-end" aria-hidden />
        </a>
      </div>
    </li>
  )
}

export function PricingTussock(props: PricingTussockProps | Partial<Record<keyof PricingTussockProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as PricingTussockProps) : pricingTussockDefaults)
  return (
    <section aria-labelledby="tussock-title" className="bg-background py-24 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="max-w-[720px]">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="tussock-title"
            className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[52px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mt-5 max-w-[58ch] text-lg leading-[1.5] text-muted-foreground">{c.body}</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1fr_0.78fr]">
          <ul className="grid gap-6 md:grid-cols-2 lg:col-span-2">
            {c.plans.map((p) => (
              <PlanCard key={p.name} p={p} />
            ))}
          </ul>

          <aside aria-label="Help choosing" className="flex flex-col gap-6">
            <div className="rounded-3xl border border-border p-7 lg:p-8">
              <p className="text-[56px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">{c.proof.value}</p>
              <p className="mt-3 text-lg leading-[1.3] font-semibold">{c.proof.label}</p>
              <p className="mt-2 text-[15px] leading-[1.5] text-muted-foreground">{c.proof.note}</p>
            </div>

            <div className="rounded-3xl border border-border p-7 lg:p-8">
              <h3 className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {c.included.title}
              </h3>
              <ul className="mt-5 grid gap-5">
                {c.included.items.map((it) => {
                  const Icon = ICONS[it.icon]
                  return (
                    <li key={it.title} className="flex gap-3.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span>
                        <span className="block text-base leading-[1.3] font-semibold">{it.title}</span>
                        <span className="mt-0.5 block text-[15px] leading-[1.45] text-muted-foreground">{it.body}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="mt-auto rounded-3xl bg-muted/50 p-7 lg:p-8">
              <h3 className="text-2xl leading-[1.15] font-semibold tracking-[-0.01em]">{c.help.title}</h3>
              <p className="mt-2.5 text-base leading-[1.5] text-muted-foreground">{c.help.body}</p>
              <a
                href={c.help.action.href}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-6 h-11 w-full bg-background px-5 text-[15px]")}
              >
                <Check data-icon="inline-start" aria-hidden />
                {c.help.action.label}
              </a>
              <p className="mt-5 flex items-center gap-3 text-[15px]">
                <Phone className="size-[18px] shrink-0" aria-hidden />
                <span>
                  <a href={c.help.phone.href} className="font-semibold underline-offset-4 hover:underline tabular-nums">
                    {c.help.phone.label}
                  </a>
                  <span className="block text-[13px] text-muted-foreground">{c.help.hours}</span>
                </span>
              </p>
            </div>
          </aside>
        </div>

        <p className="mt-8 max-w-[80ch] text-[15px] leading-[1.5] text-muted-foreground">{c.note}</p>
      </div>
    </section>
  )
}
