import { ArrowRight, ChevronLeft, CornerDownLeft, Search, Star, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type SearchPannierProps = {
  kicker: string
  title: string
  body: string
  fieldLabel: string
  action: string
  /** What has been typed so far. Suggestions that start with it show the rest in bold. */
  query: string
  submit: string
  suggestions: { heading: string; items: { label: string; href: string }[] }
  products: {
    heading: string
    all: LinkRef
    items: { brand: string; name: string; price: string; was?: string; rating: string; badge?: string; href: string; photo: ImageRef }[]
  }
  hints: { keys: string; label: string }[]
  /** The shop page under the panel, dimmed and not interactive. */
  page: { name: string; count: string; photo: ImageRef }[]
}

const sq = (name: string, alt: string): ImageRef => ({ src: `https://www.themes.dev/r/ui/media/search/pannier/${name}.webp`, alt, width: 480, height: 480 })
const tall = (name: string): ImageRef => ({ src: `https://www.themes.dev/r/ui/media/search/pannier/${name}.webp`, alt: "", width: 800, height: 1067 })

export const searchPannierDefaults: SearchPannierProps = {
  kicker: "Pannier, cycling shop in Groningen",
  title: "What are you looking for?",
  body: "Locks, lights, bags and 3,400 more parts, with free returns for 60 days.",
  fieldLabel: "Search the shop",
  action: "/search",
  query: "bike lo",
  submit: "Search",
  suggestions: {
    heading: "Suggestions",
    items: [
      { label: "bike lock", href: "/search?q=bike+lock" },
      { label: "bike lock folding", href: "/search?q=bike+lock+folding" },
      { label: "bike lock with alarm", href: "/search?q=bike+lock+with+alarm" },
      { label: "bike lock for e-bike", href: "/search?q=bike+lock+for+e-bike" },
      { label: "bike lock chain 110 cm", href: "/search?q=bike+lock+chain+110+cm" },
      { label: "bike lock holder", href: "/search?q=bike+lock+holder" },
    ],
  },
  products: {
    heading: "Products",
    all: { label: "See all 48 results", href: "/search?q=bike+lo" },
    items: [
      { brand: "Kryptan", name: "Chain lock 110 cm, combination", price: "€34,95", rating: "4.6", badge: "Sale", href: "/p/kryptan-chain-110", photo: sq("lock-chain", "A black fabric-covered chain bike lock with a combination dial.") },
      { brand: "Foldex", name: "Folding lock 90 cm, level 12", price: "€59,95", rating: "4.8", href: "/p/foldex-90", photo: sq("lock-folding", "A dark grey folding bike lock, partly unfolded, with two keys.") },
      { brand: "Bolt & Hasp", name: "U-lock 230 mm, with bracket", price: "€44,50", rating: "4.7", href: "/p/bolt-hasp-u-230", photo: sq("lock-ushaped", "A heavy yellow and black U-shaped bike lock with a key.") },
      { brand: "Kryptan", name: "Coiled cable lock, 150 cm", price: "€14,95", rating: "4.1", href: "/p/kryptan-cable-150", photo: sq("lock-cable", "A coiled steel cable bike lock with a small padlock and keys.") },
    ],
  },
  hints: [
    { keys: "↑↓", label: "to move" },
    { keys: "Enter", label: "to search" },
    { keys: "Esc", label: "to close" },
  ],
  page: [
    { name: "City bikes", count: "126 bikes", photo: tall("tile-city") },
    { name: "Panniers and bags", count: "84 items", photo: tall("tile-bags") },
    { name: "Lights", count: "61 items", photo: tall("tile-lights") },
  ],
}

function Completion({ label, query }: { label: string; query: string }) {
  const typed = label.toLowerCase().startsWith(query.toLowerCase()) ? query.length : 0
  return (
    <>
      {label.slice(0, typed)}
      <b className="font-semibold">{label.slice(typed)}</b>
    </>
  )
}

export function SearchPannier(props: SearchPannierProps | Partial<Record<keyof SearchPannierProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as SearchPannierProps) : searchPannierDefaults)

  return (
    <section aria-labelledby="pannier-title" className="bg-background">
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
        <h2 id="pannier-title" className="mt-3 text-[40px] leading-[1.04] font-semibold tracking-[-0.024em] text-balance sm:text-[56px]">
          {c.title}
        </h2>
        <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.5] text-muted-foreground">{c.body}</p>

        <div className="relative mt-10">
          {/* The shop page under the panel: dimmed, not interactive. */}
          <div aria-hidden inert className="hidden grid-cols-3 gap-5 lg:grid">
            {c.page.map((t) => (
              <div key={t.name} className="relative h-[780px] overflow-hidden rounded-2xl bg-muted">
                <img src={t.photo.src} style={photoFit(t.photo)} alt="" width={t.photo.width} height={t.photo.height} loading="lazy" className="size-full object-cover" />
                <div className="absolute inset-0 bg-black/45" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[20px] leading-[1.25] font-semibold">{t.name}</p>
                  <p className="text-[14px] opacity-80">{t.count}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 w-full overflow-hidden rounded-2xl border border-border bg-background shadow-[0_30px_80px_-20px_rgb(0_0_0/0.35)] lg:absolute lg:top-0 lg:left-0 lg:w-[760px]">
            <form role="search" action={c.action} method="get" className="flex items-center gap-3 border-b border-border px-5 py-4">
              <a href="/" aria-label="Close search" className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                <ChevronLeft className="size-5" aria-hidden />
              </a>
              <Label htmlFor="pannier-q" className="sr-only">
                {c.fieldLabel}
              </Label>
              <Input
                id="pannier-q"
                name="q"
                type="search"
                role="combobox"
                aria-expanded="true"
                aria-controls="pannier-suggest"
                defaultValue={c.query}
                autoComplete="off"
                className="h-11 flex-1 rounded-none border-0 bg-transparent px-0 text-[20px] shadow-none focus-visible:ring-0 md:text-[20px] dark:bg-transparent"
              />
              <a href="/search" aria-label="Clear" className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                <X className="size-4" aria-hidden />
              </a>
              <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" aria-label={c.submit}>
                <ArrowRight className="size-5" aria-hidden />
              </Button>
            </form>

            <div className="px-6 pt-6 pb-5">
              <h3 className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.suggestions.heading}</h3>
              <ul id="pannier-suggest" className="mt-3 -mx-3 grid sm:grid-cols-2">
                {c.suggestions.items.map((s, i) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      className={cn("flex h-11 items-center gap-3 rounded-lg px-3 text-[16px] transition-colors hover:bg-muted", i === 0 && "bg-muted")}
                    >
                      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      <span className="flex-1 truncate">
                        <Completion label={s.label} query={c.query} />
                      </span>
                      {i === 0 ? <CornerDownLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />
            <div className="px-6 pt-6 pb-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.products.heading}</h3>
                <a href={c.products.all.href} className="inline-flex items-center gap-1.5 text-[15px] font-medium hover:underline">
                  {c.products.all.label}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {c.products.items.map((p) => (
                  <li key={p.href}>
                    <a href={p.href} className="group block">
                      <span className="relative block aspect-square overflow-hidden rounded-lg bg-muted">
                        <img src={p.photo.src} style={photoFit(p.photo)} alt={p.photo.alt} width={p.photo.width} height={p.photo.height} loading="lazy" className="size-full object-cover" />
                        {p.badge ? <Badge className="absolute top-2 left-2 h-5 px-2 text-[12px]">{p.badge}</Badge> : null}
                      </span>
                      <span className="mt-3 block text-[13px] text-muted-foreground">{p.brand}</span>
                      <span className="mt-0.5 block text-[15px] leading-[1.25] font-medium group-hover:underline">{p.name}</span>
                      <span className="mt-2 flex items-center justify-between text-[15px]">
                        <span className="font-semibold tabular-nums">{p.price}</span>
                        <span className="flex items-center gap-1 text-[13px] text-muted-foreground tabular-nums">
                          <Star className="size-3.5 fill-foreground text-foreground" aria-hidden />
                          {p.rating}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden items-center gap-5 border-t border-border bg-muted/50 sm:flex px-6 py-3 text-[13px] text-foreground/60">
              {c.hints.map((h) => (
                <span key={h.keys} className="flex items-center gap-1.5">
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-[12px] font-medium text-foreground">{h.keys}</kbd>
                  {h.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
