import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  /** Absolute URL used to build JSON-LD structured data. Optional but recommended for SEO. */
  siteUrl?: string
}

export default function Breadcrumbs({ items, siteUrl }: BreadcrumbsProps) {
  const jsonLd =
    siteUrl &&
    items.some((item) => item.href) && {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items
        .filter((item) => item.href)
        .map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.label,
          item: `${siteUrl}${item.href}`,
        })),
    }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <nav aria-label="Breadcrumb" className="py-4">
        <ol className="flex items-center gap-2 text-sm flex-wrap text-slate-600">
          {items.map((item, index) => {
            const isLast = index === items.length - 1
            return (
              <li key={index} className="flex items-center gap-2">
                {index === 0 && <Home className="w-4 h-4 text-slate-400" />}
                {item.href && !isLast ? (
                  <Link href={item.href} className="hover:text-[#dc2626] transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-slate-900 font-medium" aria-current={isLast ? 'page' : undefined}>
                    {item.label}
                  </span>
                )}
                {!isLast && <ChevronRight className="w-4 h-4 text-slate-400" />}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
