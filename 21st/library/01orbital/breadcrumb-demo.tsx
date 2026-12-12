import { Fragment } from "react"

import { DemoLabel } from "@/components/text/demo-label"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

// The copy: change text here, not in the markup.
const COPY = {
  page: "Eclipse Noir",
  captions: {
    full: "Two links and the current page",
    collapsed: "BreadcrumbEllipsis standing in for the middle links",
  },
} as const

const LINKS = [
  { label: "Components", href: "#" },
  { label: "Hero", href: "#" },
] as const

/** Breadcrumb with every link shown and with the middle links collapsed into
 * an ellipsis, each captioned. */
export default function BreadcrumbDemo() {
  return (
    <div className="grid justify-items-start gap-8 p-6">
      <div className="grid gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            {LINKS.map((link) => (
              <Fragment key={link.label}>
                <BreadcrumbItem>
                  <BreadcrumbLink href={link.href}>{link.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage>{COPY.page}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <DemoLabel>{COPY.captions.full}</DemoLabel>
      </div>
      <div className="grid gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href={LINKS[0].href}>
                {LINKS[0].label}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{COPY.page}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <DemoLabel>{COPY.captions.collapsed}</DemoLabel>
      </div>
    </div>
  )
}
