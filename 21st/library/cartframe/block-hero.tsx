"use client"

import { cn } from "@/lib/utils"
import { storeLinks, type StoreConfig } from "@/registry/cartframe/lib/store"
import { container, focusRing } from "@/registry/cartframe/lib/styles"
import { HeroCampaign } from "@/registry/cartframe/ui/hero-campaign"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"
import { ProductCard, ProductGrid } from "@/registry/cartframe/ui/product-card"

/** Hero block: full-bleed campaign, the first products and the category tiles. */
export function CampaignSection({ store, base = "", featured = 4 }: { store: StoreConfig; base?: string; featured?: number }) {
  const links = storeLinks(base)
  return (
    <>
      <HeroCampaign campaign={store.campaign} href={links.catalog()} linkAs={RouterLink} />
      <section aria-labelledby="featured-title" className={cn(container, "flex flex-col gap-8 pt-(--cf-section-y)")}>
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="featured-title" className="cf-heading text-3xl sm:text-4xl">
            New in
          </h2>
          <RouterLink href={links.catalog()} className={cn("text-sm underline underline-offset-4", focusRing)}>
            View all
          </RouterLink>
        </div>
        <ProductGrid label="New in" className="sm:grid-cols-4">
          {store.products.slice(0, featured).map((p) => (
            <li key={p.id}>
              <ProductCard product={p} href={links.product(p.handle)} linkAs={RouterLink} />
            </li>
          ))}
        </ProductGrid>
      </section>
      <section aria-labelledby="categories-title" className={cn(container, "flex flex-col gap-8 pt-(--cf-section-y)")}>
        <h2 id="categories-title" className="cf-heading text-3xl sm:text-4xl">
          Shop by category
        </h2>
        <ul className="grid grid-cols-2 gap-(--cf-gap) md:grid-cols-4">
          {store.categories.map((c) => (
            <li key={c.handle} className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-(--cf-media-bg)">
              {c.image && (
                <img
                  src={c.image.url}
                  alt=""
                  width={c.image.width}
                  height={c.image.height}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                />
              )}
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
              <RouterLink
                href={links.catalog(c.handle)}
                className="cf-heading absolute inset-x-0 bottom-0 p-4 text-2xl text-white after:absolute after:inset-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
              >
                {c.title}
              </RouterLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
