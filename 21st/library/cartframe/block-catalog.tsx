"use client"

import { cn } from "@/lib/utils"
import { catalogSearch, paginate, parseCatalogQuery, priceCeiling, queryCatalog } from "@/registry/cartframe/lib/catalog"
import { storeLinks, type StoreConfig } from "@/registry/cartframe/lib/store"
import { container, focusRing } from "@/registry/cartframe/lib/styles"
import { CatalogFilters } from "@/registry/cartframe/ui/catalog-filters"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"
import { Pagination } from "@/registry/cartframe/ui/pagination"
import { ProductCard, ProductGrid } from "@/registry/cartframe/ui/product-card"
import { QuickAdd } from "@/registry/cartframe/ui/quick-add"

export type SearchParamsRecord = Record<string, string | string[] | undefined>

/**
 * Searchable, filterable, paginated catalog. State lives in the URL (`params` are the current search params),
 * so results survive reload and sharing. `action` is the path the filters submit to (default: the catalog route).
 * Layout follows store.layout: boutique = filters in a disclosure; catalog = category bar and filter sidebar;
 * packages = category sidebar.
 */
export function CatalogSection({ store, base = "", params, action }: { store: StoreConfig; base?: string; params: SearchParamsRecord; action?: string }) {
  const links = storeLinks(base)
  const path = action ?? links.catalog()
  const query = parseCatalogQuery(params)
  const results = queryCatalog(store.products, query)
  const paged = paginate(results, query.page, store.pageSize)
  const category = store.categories.find((c) => c.handle === query.category)
  const title = category?.title ?? (query.q ? `Results for “${query.q}”` : store.layout === "boutique" ? "Shop all" : `All ${store.noun}s`)
  const allLabel = store.layout === "packages" ? `All ${store.noun}s` : "All products"
  const categoryLinks = [{ handle: "", title: allLabel }, ...store.categories].map((c) => ({
    ...c,
    href: c.handle ? `${path}?category=${encodeURIComponent(c.handle)}` : path,
    current: (query.category ?? "") === c.handle,
  }))
  const filters = (
    <CatalogFilters action={path} query={query} categories={store.categories} priceMax={priceCeiling(store.products)} currencyCode={store.currencyCode} />
  )
  const quickAdd = store.layout !== "boutique"

  const grid = results.length ? (
    <div className="flex flex-col gap-10">
      <ProductGrid label={title}>
        {paged.items.map((p) => (
          <li key={p.id}>
            <ProductCard
              product={p}
              href={links.product(p.handle)}
              linkAs={RouterLink}
              showStock={p.kind === "physical"}
              action={quickAdd && <QuickAdd product={p} href={links.product(p.handle)} label={store.addLabel} />}
            />
          </li>
        ))}
      </ProductGrid>
      <Pagination page={paged.page} pageCount={paged.pageCount} hrefFor={(page) => path + catalogSearch(query, page)} linkAs={RouterLink} />
    </div>
  ) : (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-border p-8">
      <p className="font-medium">No {store.noun}s match these filters.</p>
      <RouterLink href={path} className={cn("text-sm underline underline-offset-4", focusRing)}>
        Clear filters
      </RouterLink>
    </div>
  )

  const heading = (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h1 className="cf-heading text-3xl sm:text-4xl">{title}</h1>
      <p className="text-sm text-muted-foreground" data-testid="result-count">
        {`${results.length} ${store.noun}${results.length === 1 ? "" : "s"}`}
      </p>
    </div>
  )

  if (store.layout === "packages") {
    return (
      <div className={cn(container, "grid gap-8 pt-8 lg:grid-cols-[14rem_1fr]")}>
        <nav aria-label={`${store.noun.charAt(0).toUpperCase()}${store.noun.slice(1)} categories`} className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1">
            {categoryLinks.map((c) => (
              <li key={c.handle} className="shrink-0">
                <RouterLink
                  href={c.href}
                  aria-current={c.current ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted lg:border-transparent",
                    "aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground",
                    focusRing,
                  )}
                >
                  {c.title}
                </RouterLink>
              </li>
            ))}
          </ul>
        </nav>
        <section aria-label={`${store.noun.charAt(0).toUpperCase()}${store.noun.slice(1)}s`} className="flex flex-col gap-6">
          {heading}
          {grid}
        </section>
      </div>
    )
  }

  if (store.layout === "catalog") {
    return (
      <>
        <CategoryBar store={store} path={path} active={query.category ?? ""} />
        <div className={cn(container, "grid gap-8 pt-8 lg:grid-cols-[16rem_1fr]")}>
          <aside aria-label="Filters" className="lg:sticky lg:top-4 lg:self-start">
            <details className="group rounded-lg border border-border lg:hidden">
              <summary className={cn("flex min-h-12 cursor-pointer items-center px-4 text-sm font-medium", focusRing)}>Filter and sort</summary>
              <div className="border-t border-border p-4">{filters}</div>
            </details>
            <div className="hidden lg:block">{filters}</div>
          </aside>
          <section aria-label="Products" className="flex flex-col gap-6">
            {heading}
            {grid}
          </section>
        </div>
      </>
    )
  }

  return (
    <div className={cn(container, "flex flex-col gap-6 pt-10")}>
      {heading}
      <details className="rounded-lg border border-border">
        <summary className={cn("flex min-h-12 cursor-pointer items-center px-4 text-sm font-medium", focusRing)}>Filter and sort</summary>
        <div className="border-t border-border p-4 sm:max-w-sm">{filters}</div>
      </details>
      {grid}
    </div>
  )
}

/** Category tabs for the catalog layout. `active` is the current category handle ("" = all); omit it off catalog pages. */
export function CategoryBar({ store, path, active }: { store: StoreConfig; path: string; active?: string }) {
  return (
    <nav aria-label="Categories" className="border-b border-border">
      <ul className={cn(container, "flex gap-1 overflow-x-auto text-sm font-medium whitespace-nowrap")}>
        {[{ handle: "", title: "All products" }, ...store.categories].map((c) => (
          <li key={c.handle}>
            <RouterLink
              href={c.handle ? `${path}?category=${encodeURIComponent(c.handle)}` : path}
              aria-current={active === c.handle ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center border-b-2 border-transparent px-3 hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary",
                focusRing,
              )}
            >
              {c.title}
            </RouterLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
