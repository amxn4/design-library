import { ArrowUpRight, ChevronDown, MapPin, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type ImageRef = { src: string; alt: string; width: number; height: number }
export type LinkRef = { label: string; href: string }
export type Category = { label: string; count: string; href: string; photo: ImageRef }

export type SearchBarProps = {
  kicker: string
  title: string
  lead: string
  form: {
    action: string
    keywordLabel: string
    keywordPlaceholder: string
    placeLabel: string
    placePlaceholder: string
    distanceLabel: string
    distances: string[]
    submit: string
  }
  popularLabel: string
  popular: LinkRef[]
  categories: Category[]
}

export const searchBarDefaults: SearchBarProps = {
  kicker: "Werfwerk, jobs in Zuid-Holland",
  title: "Find work that fits your week",
  lead: "12,480 jobs between Leiden and Dordrecht, with the hours, the pay and the travel time on every listing.",
  form: {
    action: "/jobs",
    keywordLabel: "Job title or keyword",
    keywordPlaceholder: "Job title or keyword",
    placeLabel: "Town or postcode",
    placePlaceholder: "Town or postcode",
    distanceLabel: "Distance",
    distances: ["Within 5 km", "Within 10 km", "Within 20 km", "Within 40 km", "Any distance"],
    submit: "Search jobs",
  },
  popularLabel: "Popular this week",
  popular: [
    { label: "Order picker, Waalwijk", href: "/jobs?q=order+picker" },
    { label: "Care assistant, 24 hours", href: "/jobs?q=care+assistant" },
    { label: "Solar installer", href: "/jobs?q=solar+installer" },
    { label: "Weekend chef", href: "/jobs?q=weekend+chef" },
  ],
  categories: [
    {
      label: "Care and welfare",
      count: "2,140 jobs",
      href: "/jobs/care",
      photo: { src: "https://www.themes.dev/ui/photos/search-bar/care.webp", alt: "An older woman at home beside her armchair in a sunny living room", width: 580, height: 773 },
    },
    {
      label: "Logistics",
      count: "3,615 jobs",
      href: "/jobs/logistics",
      photo: { src: "https://www.themes.dev/ui/photos/search-bar/logistics.webp", alt: "A warehouse worker scanning boxes in a distribution centre", width: 580, height: 773 },
    },
    {
      label: "Technical",
      count: "1,980 jobs",
      href: "/jobs/technical",
      photo: { src: "https://www.themes.dev/ui/photos/search-bar/technical.webp", alt: "An electrician wiring solar panels on a rooftop", width: 580, height: 773 },
    },
    {
      label: "Hospitality",
      count: "1,270 jobs",
      href: "/jobs/hospitality",
      photo: { src: "https://www.themes.dev/ui/photos/search-bar/hospitality.webp", alt: "A cook plating dishes at the pass of a restaurant kitchen", width: 580, height: 773 },
    },
  ],
}

const control = "h-14 rounded-xl bg-background text-base md:text-base"

export function SearchBar(props: Partial<SearchBarProps>) {
  const c = { ...searchBarDefaults, ...props }
  const f = c.form

  return (
    <section aria-labelledby="search-title" className="bg-background py-20 text-foreground lg:py-28">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="mx-auto max-w-[860px] text-center">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="search-title"
            className="mt-4 text-[36px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[52px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-[18px] leading-[1.5] text-muted-foreground">{c.lead}</p>
        </div>

        <form
          action={f.action}
          method="get"
          role="search"
          className="mx-auto mt-10 grid max-w-[980px] gap-2 rounded-2xl border border-border bg-muted/40 p-2 shadow-xs md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_190px_auto]"
        >
          <div className="relative">
            <Label htmlFor="search-q" className="sr-only">
              {f.keywordLabel}
            </Label>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input id="search-q" name="q" type="search" placeholder={f.keywordPlaceholder} className={`${control} pl-12`} />
          </div>
          <div className="relative">
            <Label htmlFor="search-place" className="sr-only">
              {f.placeLabel}
            </Label>
            <MapPin className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input id="search-place" name="place" autoComplete="postal-code" placeholder={f.placePlaceholder} className={`${control} pl-12`} />
          </div>
          <div className="relative">
            <Label htmlFor="search-distance" className="sr-only">
              {f.distanceLabel}
            </Label>
            <select
              id="search-distance"
              name="distance"
              defaultValue={f.distances[2]}
              className="h-14 w-full appearance-none rounded-xl border border-input bg-background pr-10 pl-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              {f.distances.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </div>
          <Button type="submit" className="h-14 rounded-xl px-7 text-base">
            <Search data-icon="inline-start" className="size-[18px]" aria-hidden />
            {f.submit}
          </Button>
        </form>

        <div className="mx-auto mt-5 flex max-w-[980px] flex-wrap items-center justify-center gap-2 text-[14px]">
          <span className="mr-1 text-muted-foreground">{c.popularLabel}</span>
          {c.popular.map((p) => (
            <a
              key={p.href}
              href={p.href}
              className="inline-flex h-8 items-center rounded-full border border-border px-3.5 font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {p.label}
            </a>
          ))}
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-16 lg:grid-cols-4">
          {c.categories.map((cat) => (
            <li key={cat.href}>
              <a
                href={cat.href}
                className="group relative block overflow-hidden rounded-2xl bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <img
                  src={cat.photo.src}
                  alt={cat.photo.alt}
                  width={cat.photo.width}
                  height={cat.photo.height}
                  className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent to-55%" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white sm:p-5">
                  <span>
                    <span className="block text-[17px] leading-[1.25] font-semibold sm:text-[19px]">{cat.label}</span>
                    <span className="mt-1 block text-[13px] leading-[1.25] text-white/85 tabular-nums sm:text-[14px]">{cat.count}</span>
                  </span>
                  <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-white text-black sm:grid">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
