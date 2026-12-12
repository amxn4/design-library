// One array feeds both the breadcrumb and its BreadcrumbList structured data, so the two never disagree, and
// search engines can show the trail in results instead of the raw URL. The JSON below is the same object the
// example puts in a script tag. The last item is the current page, so it has no link in the trail.
import * as React from "react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

const SITE = "https://example.com"
const TRAIL = [
  { name: "Recipes", path: "/recipes" },
  { name: "Soups", path: "/recipes/soups" },
  { name: "Roasted tomato soup", path: "/recipes/soups/roasted-tomato" },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: TRAIL.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: SITE + t.path })),
}

export default function BreadcrumbStructuredDataExample() {
  const last = TRAIL.length - 1

  return (
    <div className="grid w-full max-w-lg gap-3">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }} />
      <Breadcrumb>
        <BreadcrumbList>
          {TRAIL.map((t, i) =>
            i < last ? (
              <React.Fragment key={t.path}>
                <BreadcrumbItem>
                  <BreadcrumbLink href={SITE + t.path}>{t.name}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </React.Fragment>
            ) : (
              <BreadcrumbItem key={t.path}>
                <BreadcrumbPage>{t.name}</BreadcrumbPage>
              </BreadcrumbItem>
            ),
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <pre tabIndex={0} aria-label="BreadcrumbList JSON-LD" className="max-h-52 overflow-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs leading-relaxed">
        {JSON.stringify(jsonLd, null, 2)}
      </pre>
    </div>
  )
}
