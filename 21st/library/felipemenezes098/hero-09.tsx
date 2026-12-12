import { ArrowRight, BadgeCheck, Download } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type HeroFerrowProps = {
  title: string
  highlight: string
  lead: string
  body: string
  primary: LinkRef & { note: string }
  secondary: LinkRef
  photo: ImageRef
  message: { from: string; initials: string; time: string; text: string; detail: string; reply: string }
  run: { label: string; value: string }
  customersLabel: string
  customers: string[]
}

export const heroFerrowDefaults: HeroFerrowProps = {
  title: "Payroll and HR for",
  highlight: "teams that grow",
  lead: "Exact on every payslip. Human when it counts.",
  body: "Ferrow runs payroll, leave and expenses for Dutch employers with 10 to 500 people, with a payroll specialist in Utrecht who knows your name.",
  primary: { label: "Book a demo", href: "#demo", note: "20 min" },
  secondary: { label: "Brochure (PDF, 2 MB)", href: "#brochure" },
  photo: {
    src: "https://www.themes.dev/r/ui/media/heroes/ferrow/home.webp",
    alt: "A smiling woman works on her laptop at a kitchen table, her spaniel resting beside her.",
    width: 1800,
    height: 1350,
  },
  message: {
    from: "Ferrow",
    initials: "F",
    time: "09:12",
    text: "Your travel expenses are approved. You get €0.23 per kilometre for commuting by bike.",
    detail: "Added to your November payslip: €41.40",
    reply: "Thanks, when is payday?",
  },
  run: { label: "November payroll", value: "214 payslips approved" },
  customersLabel: "Running payroll for 1,400 Dutch employers",
  customers: ["Noordlicht", "Brasserie Kade", "Verweij Bouw", "Studio Ommen", "Tuinhuys", "Lumen Zorg", "Dekker & Zn", "Paddock"],
}

export function HeroFerrow(props: HeroFerrowProps | Partial<Record<keyof HeroFerrowProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as HeroFerrowProps) : heroFerrowDefaults)

  return (
    <section aria-labelledby="ferrow-title" className="bg-background">
      <div className="mx-auto grid max-w-[1360px] items-center gap-14 px-6 pt-16 pb-14 lg:min-h-[720px] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-16 lg:px-10 lg:pt-24 lg:pb-24">
        <div>
          <h1
            id="ferrow-title"
            className="text-[40px] leading-[1.04] font-semibold tracking-[-0.024em] xl:text-[56px]"
          >
            {c.title} <span className="text-muted-foreground lg:block">{c.highlight}</span>
          </h1>
          <p className="mt-7 text-[18px] leading-[1.5] font-medium">{c.lead}</p>
          <p className="mt-2 max-w-[46ch] text-[18px] leading-[1.5] text-muted-foreground">{c.body}</p>
          <div className="mt-8 flex flex-col items-start gap-4">
            <a
              href={c.primary.href}
              className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5 text-[15px]")}
            >
              {c.primary.label}
              <span className="font-normal text-primary-foreground/80">{c.primary.note}</span>
              <ArrowRight data-icon="inline-end" aria-hidden />
            </a>
            <a
              href={c.secondary.href}
              className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Download className="size-3.5" aria-hidden />
              {c.secondary.label}
            </a>
          </div>
        </div>

        <div className="relative sm:pb-10 lg:pb-0 lg:pl-6">
          <img
            src={c.photo.src}
            style={photoFit(c.photo)}
            alt={c.photo.alt}
            width={c.photo.width}
            height={c.photo.height}
            className="aspect-[4/3] w-full rounded-3xl lg:aspect-[9/8] object-cover"
          />
          <Badge
            variant="secondary"
            className="absolute top-4 right-4 h-8 gap-1.5 rounded-full bg-background/95 px-3 text-[13px] shadow-sm"
          >
            <BadgeCheck className="size-4" aria-hidden />
            <span className="font-medium">{c.run.label}</span>
            <span className="text-muted-foreground">{c.run.value}</span>
          </Badge>
          <Card className="relative mx-4 -mt-10 gap-0 py-0 shadow-xl shadow-foreground/10 sm:absolute sm:left-4 sm:mx-0 sm:mt-0 sm:w-[300px] sm:-bottom-8 lg:-bottom-12 lg:-left-4">
            <div className="flex items-center gap-2.5 border-b px-4 py-3">
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {c.message.initials}
                </AvatarFallback>
              </Avatar>
              <p className="text-sm font-medium">{c.message.from}</p>
              <p className="ml-auto text-xs text-muted-foreground tabular-nums">{c.message.time}</p>
            </div>
            <div className="grid gap-2.5 p-4">
              <p className="rounded-xl rounded-tl-sm bg-muted px-3.5 py-2.5 text-[13px] leading-[1.45]">
                {c.message.text}
                <span className="mt-1.5 block font-medium">{c.message.detail}</span>
              </p>
              <p className="ml-auto rounded-xl rounded-br-sm bg-primary px-3.5 py-2 text-[13px] text-primary-foreground">
                {c.message.reply}
              </p>
            </div>
          </Card>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-6 pb-16 lg:px-10 lg:pt-8 lg:pb-24">
        <p className="text-center text-sm text-muted-foreground">{c.customersLabel}</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-10 gap-y-4 whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] text-muted-foreground">
          {c.customers.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
