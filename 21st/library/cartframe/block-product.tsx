"use client"

import { cn } from "@/lib/utils"
import { storeLinks, type StoreConfig } from "@/registry/cartframe/lib/store"
import { container, focusRing } from "@/registry/cartframe/lib/styles"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"
import { ProductAccordions } from "@/registry/cartframe/ui/product-accordions"
import { ProductCard, ProductGrid } from "@/registry/cartframe/ui/product-card"
import { ProductDetail } from "@/registry/cartframe/ui/product-detail"
import { ProductFacts } from "@/registry/cartframe/ui/product-facts"

/** Product page block: breadcrumb, gallery and buy box (with mobile sticky bar), facts, details and related items. */
export function ProductSection({ store, base = "", handle }: { store: StoreConfig; base?: string; handle: string }) {
  const links = storeLinks(base)
  const product = store.products.find((p) => p.handle === handle)
  if (!product) {
    return (
      <div className={cn(container, "flex flex-col items-start gap-4 pt-(--cf-section-y)")}>
        <h1 className="cf-heading text-3xl">Not found</h1>
        <p className="text-muted-foreground">This {store.noun} does not exist or is no longer available.</p>
        <RouterLink href={links.catalog()} className={cn("underline underline-offset-4", focusRing)}>
          Back to all {store.noun}s
        </RouterLink>
      </div>
    )
  }
  const category = store.categories.find((c) => c.handle === product.category)
  const related = store.products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
  const crumb = cn("underline-offset-4 hover:underline", focusRing)

  return (
    <div className={cn(container, "flex flex-col gap-6 pt-6")}>
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <RouterLink href={links.home} className={crumb}>
          Home
        </RouterLink>
        {category && (
          <>
            <span aria-hidden> / </span>
            <RouterLink href={links.catalog(category.handle)} className={crumb}>
              {category.title}
            </RouterLink>
          </>
        )}
        <span aria-hidden> / </span>
        <span aria-current="page">{product.title}</span>
      </nav>
      <ProductDetail key={product.id} product={product} addLabel={store.addLabel}>
        <ProductFacts product={product} />
        {product.details && <ProductAccordions details={product.details} />}
      </ProductDetail>
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="flex flex-col gap-6 pt-(--cf-section-y)">
          <h2 id="related-title" className="cf-heading text-2xl sm:text-3xl">
            {product.kind === "digital" ? "More in this category" : "You may also like"}
          </h2>
          <ProductGrid label="Related products">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} href={links.product(p.handle)} linkAs={RouterLink} showStock={p.kind === "physical"} />
              </li>
            ))}
          </ProductGrid>
        </section>
      )}
    </div>
  )
}
