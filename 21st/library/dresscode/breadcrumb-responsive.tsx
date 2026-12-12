"use client"

// One breadcrumb for every width. A wide panel shows the full trail; under 28rem it becomes a single "Back to
// Billing" link, which is all a phone needs. It's a container query, so it follows the panel, not the window.
// The version not shown is display: none, so screen readers get one or the other. Switch widths to compare.
import * as React from "react"
import { ChevronLeft } from "lucide-react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Width = "wide" | "narrow"

export default function BreadcrumbResponsiveExample() {
  const [width, setWidth] = React.useState<Width>("wide")

  return (
    <div className="grid w-full justify-items-center gap-4">
      <ToggleGroup variant="outline" size="sm" spacing={0} value={[width]} onValueChange={(v) => v[0] && setWidth(v[0] as Width)} aria-label="Panel width">
        <ToggleGroupItem value="wide">Wide</ToggleGroupItem>
        <ToggleGroupItem value="narrow">Narrow</ToggleGroupItem>
      </ToggleGroup>
      <div className="@container w-full rounded-xl border bg-card p-4 text-card-foreground transition-[max-width]" style={{ maxWidth: width === "wide" ? "36rem" : "20rem" }}>
        <Breadcrumb className="hidden @md:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#settings">Settings</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#billing">Billing</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Invoice 2041</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <a href="#billing" className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground @md:hidden">
          <ChevronLeft className="size-4" />
          Back to Billing
        </a>
        <div className="mt-4 flex items-baseline justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold">Invoice 2041</h2>
          <p className="text-sm text-muted-foreground tabular-nums">$240.00</p>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Paid on December 1 with the Visa ending 1881.</p>
      </div>
    </div>
  )
}
