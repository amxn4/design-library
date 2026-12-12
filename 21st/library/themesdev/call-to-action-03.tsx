import { ArrowRight, Bell, Clock, MapPin, Search, Signal, Star, Wifi } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type Shift = { venue: string; role: string; time: string; pay: string; area: string; initials: string }

export type CtaInvalProps = {
  kicker: string
  title: string
  body: string
  primary: LinkRef
  secondary: LinkRef
  /** The proof line under the actions. */
  rating: { value: string; label: string; people: string[] }
  /** The phone screen: one featured shift with a photo, then a short list. */
  app: {
    city: string
    openCount: string
    featured: Shift & { photo: ImageRef; spots: string; claim: string }
    shifts: Shift[]
  }
}

export const ctaInvalDefaults: CtaInvalProps = {
  kicker: "For hospitality staff in Rotterdam",
  title: "Pick up a shift tonight",
  body: "Inval lists open bar, floor and kitchen shifts at 640 venues across the city. Claim one in a tap and get paid the next working day.",
  primary: { label: "Download the app", href: "#download" },
  secondary: { label: "Post a shift", href: "#venues" },
  rating: { value: "4.8", label: "from 12,400 workers on the App Store", people: ["DM", "SK", "YB", "LR"] },
  app: {
    city: "Rotterdam",
    openCount: "23 open tonight",
    featured: {
      venue: "Bistro Rijnhaven",
      role: "Bar and floor",
      time: "17:00 to 23:30",
      pay: "€19.50/h",
      area: "Katendrecht",
      initials: "BR",
      spots: "2 of 3 spots left",
      claim: "Claim shift",
      photo: {
        src: "https://www.themes.dev/r/ui/media/cta/inval/venue.webp",
        alt: "",
        width: 600,
        height: 338,
      },
    },
    shifts: [
      { venue: "Hotel Maasboulevard", role: "Breakfast host", time: "Tue 06:30", pay: "€17.80/h", area: "Kop van Zuid", initials: "HM" },
      { venue: "Cantina Noord", role: "Line cook", time: "Sat 16:00", pay: "€21.00/h", area: "Noord", initials: "CN" },
      { venue: "Ahoy Congress", role: "Event floor staff", time: "Sun 10:00", pay: "€18.40/h", area: "Charlois", initials: "AC" },
    ],
  },
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-7 pt-3.5 pb-1 text-[13px] font-semibold tabular-nums">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <Signal className="size-3.5" />
        <Wifi className="size-3.5" />
        <span className="h-3 w-6 rounded-[4px] border border-foreground/50 p-px">
          <span className="block h-full w-4 rounded-[2px] bg-foreground" />
        </span>
      </span>
    </div>
  )
}

function Phone({ app }: { app: CtaInvalProps["app"] }) {
  const f = app.featured
  return (
    <div
      aria-hidden
      className="w-[300px] rounded-[52px] bg-foreground p-2.5 shadow-2xl shadow-foreground/20 ring-1 ring-foreground/10 sm:w-[340px] dark:bg-background dark:ring-foreground/25"
    >
      <div className="relative h-[720px] overflow-hidden rounded-[44px] bg-background text-foreground">
        <span className="absolute top-2.5 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-foreground dark:bg-background dark:ring-1 dark:ring-foreground/20" />
        <StatusBar />
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12px] text-muted-foreground">Shifts near you</p>
              <p className="flex items-center gap-1 text-[19px] leading-[1.2] font-semibold tracking-[-0.01em]">
                <MapPin className="size-4" />
                {app.city}
              </p>
            </div>
            <span className="relative grid size-9 place-items-center rounded-full border border-border">
              <Bell className="size-4" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-background" />
            </span>
          </div>
          <div className="mt-4 flex h-10 items-center gap-2 rounded-xl bg-muted px-3 text-[13px] text-foreground/60">
            <Search className="size-4" />
            Bar, kitchen, hotel …
          </div>
          <div className="mt-4 flex gap-1.5 text-[12px] font-medium">
            <span className="rounded-full bg-primary px-3 py-1.5 text-primary-foreground">Tonight</span>
            <span className="rounded-full border border-border px-3 py-1.5">Tomorrow</span>
            <span className="rounded-full border border-border px-3 py-1.5">Weekend</span>
          </div>
        </div>

        <div className="mx-3 mt-4 overflow-hidden rounded-3xl border border-border bg-card">
          <div className="relative">
            <img
              src={f.photo.src}
              style={photoFit(f.photo)}
              alt={f.photo.alt}
              width={f.photo.width}
              height={f.photo.height}
              loading="lazy"
              className="h-[132px] w-full object-cover"
            />
            <Badge className="absolute top-2.5 left-2.5 h-6 rounded-full bg-black/65 px-2.5 text-[11px] text-white">
              {f.spots}
            </Badge>
          </div>
          <div className="p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[15px] leading-[1.25] font-semibold">{f.role}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  {f.venue} · {f.area}
                </p>
              </div>
              <p className="text-[15px] font-semibold tabular-nums">{f.pay}</p>
            </div>
            <div className="mt-2.5 flex items-center gap-3 text-[12px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" />
                {f.time}
              </span>
              <span className="flex items-center gap-1">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                4.9 venue
              </span>
            </div>
            <Button tabIndex={-1} className="mt-3 h-10 w-full rounded-xl text-[14px]">
              {f.claim}
            </Button>
          </div>
        </div>

        <div className="mt-3 grid gap-0.5 px-3">
          {app.shifts.map((s, i) => (
            <div key={s.venue} className="min-w-0">
              {i ? <Separator className="mx-2 w-auto" /> : null}
              <div className="flex items-center gap-3 px-2 py-2.5">
                <Avatar className="size-10 rounded-xl after:rounded-xl">
                  <AvatarFallback className="text-foreground/60 rounded-xl text-[12px] font-semibold">{s.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] leading-[1.25] font-medium">{s.role}</p>
                  <p className="truncate text-[12px] text-muted-foreground">
                    {s.venue} · {s.time}
                  </p>
                </div>
                <p className="shrink-0 text-[13px] font-semibold tabular-nums">{s.pay}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

export function CtaInval(props: CtaInvalProps | Partial<Record<keyof CtaInvalProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as CtaInvalProps) : ctaInvalDefaults)

  return (
    <section aria-labelledby="inval-title" className="bg-background py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="relative grid overflow-hidden rounded-[32px] bg-muted lg:mt-[104px] lg:min-h-[500px] lg:grid-cols-[minmax(0,1fr)_460px] lg:overflow-visible lg:rounded-[40px]">
          <div className="flex flex-col justify-center px-7 pt-12 pb-10 sm:px-12 lg:py-16 lg:pr-6 lg:pl-16">
            <p className="text-[13px] font-medium tracking-[0.08em] text-foreground/60 uppercase">{c.kicker}</p>
            <h2
              id="inval-title"
              className="mt-5 max-w-[560px] text-[44px] leading-[1.04] font-semibold tracking-[-0.024em] text-balance lg:text-[64px] lg:leading-none lg:tracking-[-0.03em]"
            >
              {c.title}
            </h2>
            <p className="mt-6 max-w-[48ch] text-[17px] leading-[1.5] text-foreground/60 lg:text-[18px]">{c.body}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href={c.primary.href} className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 rounded-full px-5 text-[15px]")}>
                {c.primary.label}
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <a
                href={c.secondary.href}
                className="text-[15px] font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
              >
                {c.secondary.label}
              </a>
            </div>
            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-2" aria-hidden>
                {c.rating.people.map((p) => (
                  <Avatar key={p} className="size-8 ring-2 ring-muted">
                    <AvatarFallback className="bg-background text-[11px] font-medium">{p}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <p className="text-[14px] leading-[1.35] text-foreground/60">
                <span className="mr-1 inline-flex items-center gap-1 font-semibold text-foreground">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                  {c.rating.value}
                </span>
                {c.rating.label}
              </p>
            </div>
          </div>

          <div className="relative h-[440px] overflow-hidden sm:h-[480px] lg:absolute lg:top-[-104px] lg:right-12 lg:bottom-0 lg:h-auto lg:w-[360px]">
            <div className="flex justify-center pt-2 lg:pt-0">
              <Phone app={c.app} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
