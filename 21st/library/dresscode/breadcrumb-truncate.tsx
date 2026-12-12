// Long names in a narrow space. The list doesn't wrap: the current page keeps at least 8rem, the links
// before it shrink and truncate, and a title shows each full name on hover. Truncation is only visual, so
// screen readers still read every name in full. min-w-0 on the nav lets it shrink inside a grid or flex box.
import * as React from "react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

const TRAIL = [
  { name: "Client projects", href: "#clients" },
  { name: "Harborview Medical Center rebrand", href: "#harborview" },
  { name: "Brand guidelines and launch assets", href: "#guidelines" },
]
const PAGE = "Final logo files for print, web and signage"

export default function BreadcrumbTruncateExample() {
  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          {TRAIL.map((t) => (
            <React.Fragment key={t.name}>
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbLink href={t.href} title={t.name} className="max-w-24 truncate">
                  {t.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="shrink-0" />
            </React.Fragment>
          ))}
          <BreadcrumbItem className="min-w-0 flex-[1_0_8rem]">
            <BreadcrumbPage title={PAGE} className="truncate">
              {PAGE}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h2 className="font-heading text-lg font-semibold">{PAGE}</h2>
      <p className="text-sm text-muted-foreground">12 files, last changed by Elena Ruiz on December 4.</p>
    </div>
  )
}
