import { ArrowRight, BadgePercent, CalendarClock, Stamp, Play, ShieldCheck, Smartphone, Star, type LucideIcon, type LucideProps, Repeat, Truck, Undo2, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { "badge-percent": BadgePercent, "calendar-clock": CalendarClock, "map-pin": MapPin, play: Play, repeat: Repeat, smartphone: Smartphone, stamp: Stamp, truck: Truck, "undo-2": Undo2 } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type LinkRef = { label: string; href: string }
export type LinkColumn = { title: string; links: LinkRef[] }
export type AppPerk = { icon: IconName; title: string; body: string }

export type FooterAkkerhofProps = {
  brand: { name: string; tagline: string }
  newsletter: {
    title: string
    body: string
    label: string
    placeholder: string
    button: string
    action: string
    fine: string
    recent: { title: string; date: string; href: string }[]
  }
  app: {
    title: string
    body: string
    perks: AppPerk[]
    badges: { kicker: string; store: string; href: string; icon: IconName }[]
    rating: string
  }
  columns: LinkColumn[]
  legal: LinkRef[]
  social: LinkRef[]
  seal: string
  copyright: string
}

export const footerAkkerhofDefaults: FooterAkkerhofProps = {
  brand: { name: "Akkerhof", tagline: "Supermarkets with a local farm shop behind them" },
  newsletter: {
    title: "The Akkerhof letter",
    body: "This week’s best deals, a seasonal recipe and what the farms around Barneveld are harvesting. Twice a week, one click to unsubscribe.",
    label: "Email address",
    placeholder: "Your email address",
    button: "Sign up",
    action: "/newsletter",
    fine: "41,200 shoppers read it. No sharing with third parties.",
    recent: [
      { title: "Asparagus season, and nine ways to eat it", date: "18 Nov", href: "#letter-1" },
      { title: "The farm behind our Friesian cheese", date: "14 Nov", href: "#letter-2" },
      { title: "Soup weather: a shopping list for 6 euros", date: "11 Nov", href: "#letter-3" },
    ],
  },
  app: {
    title: "Download the free app",
    body: "Your stamp card, your list and your pickup slot in one place.",
    perks: [
      { icon: "badge-percent", title: "App-only deals", body: "Personal offers every Monday" },
      { icon: "stamp", title: "Digital stamp card", body: "A stamp for every 10 euros, a free basket at 40" },
      { icon: "calendar-clock", title: "Pickup in 2 hours", body: "Order from your list, collect in store" },
    ],
    badges: [
      { kicker: "Download on the", store: "App Store", href: "#ios", icon: "smartphone" },
      { kicker: "Get it on", store: "Google Play", href: "#android", icon: "play" },
    ],
    rating: "4.7 from 18,300 reviews",
  },
  columns: [
    {
      title: "Akkerhof",
      links: [
        { label: "About Akkerhof", href: "#about" },
        { label: "Our farms", href: "#farms" },
        { label: "Sustainability", href: "#sustainability" },
        { label: "Careers · 38 open", href: "#careers" },
        { label: "Press", href: "#press" },
        { label: "Find a store", href: "#stores" },
        { label: "Magazine", href: "#magazine" },
        { label: "Franchise", href: "#franchise" },
      ],
    },
    {
      title: "Order online",
      links: [
        { label: "How it works", href: "#how" },
        { label: "Home delivery", href: "#delivery" },
        { label: "Click and collect", href: "#collect" },
        { label: "Delivery areas", href: "#areas" },
        { label: "Meal boxes", href: "#boxes" },
        { label: "Cake shop", href: "#cakes" },
        { label: "Wine and spirits", href: "#wine" },
      ],
    },
    {
      title: "Customer service",
      links: [
        { label: "Frequently asked questions", href: "#faq" },
        { label: "Contact", href: "#contact" },
        { label: "Returns and refunds", href: "#returns" },
        { label: "Product recalls", href: "#recalls" },
        { label: "Allergens", href: "#allergens" },
      ],
    },
    {
      title: "Deals",
      links: [
        { label: "This week’s leaflet", href: "#leaflet" },
        { label: "Stamp card", href: "#stamps" },
        { label: "Bargain bin", href: "#bargain" },
        { label: "Gift cards", href: "#gift" },
        { label: "Discount codes", href: "#codes" },
      ],
    },
  ],
  legal: [
    { label: "Terms and conditions", href: "#terms" },
    { label: "Privacy statement", href: "#privacy" },
    { label: "Promotion terms", href: "#promo" },
    { label: "Cookies", href: "#cookies" },
  ],
  social: [
    { label: "Facebook", href: "https://facebook.com" },
    { label: "Instagram", href: "https://instagram.com" },
    { label: "YouTube", href: "https://youtube.com" },
    { label: "Pinterest", href: "https://pinterest.com" },
  ],
  seal: "Certified webshop",
  copyright: "© 2026 Akkerhof Supermarkten BV",
}

const focusRing = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
const focus = `rounded-sm ${focusRing}`

export function FooterAkkerhof(props: FooterAkkerhofProps | Partial<Record<keyof FooterAkkerhofProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FooterAkkerhofProps) : footerAkkerhofDefaults)
  const n = c.newsletter
  const a = c.app

  return (
    <footer className="bg-background text-foreground">
      <div className="mx-auto max-w-[1280px] px-6 pt-16 lg:px-10 lg:pt-20">
        <div className="grid gap-4 lg:grid-cols-[7fr_5fr] lg:gap-5">
          <section aria-labelledby="akkerhof-letter" className="rounded-2xl bg-muted/60 p-6 sm:p-10 lg:p-12">
            <h2
              id="akkerhof-letter"
              className="max-w-[18ch] text-[32px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[38px]"
            >
              {n.title}
            </h2>
            <p className="mt-4 max-w-[52ch] text-[16px] leading-[1.5] text-muted-foreground">{n.body}</p>
            <form action={n.action} method="post" className="mt-8 flex max-w-[520px] flex-col gap-3 sm:flex-row">
              <Label htmlFor="akkerhof-email" className="sr-only">
                {n.label}
              </Label>
              <Input
                id="akkerhof-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder={n.placeholder}
                className="h-12 flex-1 rounded-full bg-background px-5 text-[16px]"
              />
              <Button type="submit" size="lg" className="h-12 rounded-full px-7 text-[15px]">
                {n.button}
                <ArrowRight data-icon="inline-end" aria-hidden />
              </Button>
            </form>
            <p className="mt-4 text-[14px] leading-[1.25] text-muted-foreground">{n.fine}</p>
            <h3 className="mt-10 text-[14px] leading-[1.25] font-semibold">Recent letters</h3>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {n.recent.map((r) => (
                <li key={r.title}>
                  <a
                    href={r.href}
                    className={`${focus} flex items-baseline justify-between gap-6 py-3 text-[15px] leading-[1.35] hover:underline underline-offset-4`}
                  >
                    <span>{r.title}</span>
                    <span className="shrink-0 text-[14px] text-muted-foreground">{r.date}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <Card className="gap-0 rounded-2xl p-6 sm:p-10 lg:p-10">
            <section aria-labelledby="akkerhof-app" className="flex flex-1 flex-col">
              <h2
                id="akkerhof-app"
                className="text-[28px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance"
              >
                {a.title}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.5] text-muted-foreground">{a.body}</p>
              <ul className="mt-6 grid gap-4">
                {a.perks.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex items-start gap-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                      <NamedIcon name={Icon} className="size-[18px]" aria-hidden />
                    </span>
                    <span className="text-[15px] leading-[1.35]">
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-muted-foreground">{body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <ul className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
                {a.badges.map(({ kicker, store, href, icon: Icon }) => (
                  <li key={store}>
                    <a
                      href={href}
                      className={`${focusRing} flex h-14 items-center gap-3 rounded-xl bg-foreground px-4 text-background hover:bg-foreground/90`}
                    >
                      <NamedIcon name={Icon} className="size-6 shrink-0" aria-hidden />
                      <span className="grid text-left">
                        <span className="text-[11px] leading-[1.1] opacity-80">{kicker}</span>
                        <span className="text-[17px] leading-[1.15] font-semibold">{store}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-center gap-1.5 text-[14px] leading-[1.25] text-muted-foreground">
                <Star className="size-4 fill-current text-foreground" aria-hidden />
                {a.rating}
              </p>
            </section>
          </Card>
        </div>

        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[1.2fr_repeat(4,1fr)] lg:gap-8">
          <div>
            <p className="text-[24px] leading-[1.15] font-semibold tracking-[-0.01em]">{c.brand.name}</p>
            <p className="mt-3 max-w-[22ch] text-[15px] leading-[1.45] text-muted-foreground">{c.brand.tagline}</p>
            <ul className="mt-6 flex max-w-[220px] flex-wrap gap-2" aria-label="Follow us">
              {c.social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    className={`${focusRing} inline-flex h-8 items-center rounded-full border border-border px-3 text-[14px] hover:bg-muted`}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {c.columns.map((col) => {
            const id = `akkerhof-${col.title.toLowerCase().replace(/\W+/g, "-")}`
            return (
              <nav key={col.title} aria-labelledby={id} className="last:max-lg:col-span-2">
                <h2 id={id} className="text-[14px] leading-[1.25] font-semibold">
                  {col.title}
                </h2>
                <ul className="mt-5 grid gap-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        className={`${focus} text-[15px] leading-[1.35] text-muted-foreground hover:text-foreground hover:underline underline-offset-4`}
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )
          })}
        </div>

        <Separator className="mt-16" />
        <div className="flex flex-col gap-5 py-7 text-[14px] leading-[1.25] text-muted-foreground lg:flex-row lg:items-center lg:gap-8">
          <p className="text-foreground lg:whitespace-nowrap">{c.copyright}</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {c.legal.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={`${focus} hover:text-foreground hover:underline underline-offset-4`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="flex items-center gap-2 text-foreground lg:ml-auto">
            <ShieldCheck className="size-4" aria-hidden />
            {c.seal}
          </p>
        </div>
      </div>
    </footer>
  )
}
