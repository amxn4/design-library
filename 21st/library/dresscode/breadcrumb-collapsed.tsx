"use client"

// A deep folder path, collapsed in the middle. The first folder and the last two stay; the ones between move
// into a dropdown menu behind the ellipsis, where they are links. BreadcrumbEllipsis is aria-hidden, so the
// button around it carries the label and says how many folders it hides.
import { FileImage, Folder } from "lucide-react"

import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const HIDDEN = [
  { label: "Clients", href: "#clients" },
  { label: "Harborview", href: "#harborview" },
  { label: "2026", href: "#2026" },
]
const FILES = ["logo-full-color.svg", "logo-one-color.svg", "logo-mark.png"]

export default function BreadcrumbCollapsedExample() {
  return (
    <div className="grid w-full max-w-md gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#drive">Drive</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={`Show ${HIDDEN.length} more folders`} />}>
                <BreadcrumbEllipsis />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-44">
                {HIDDEN.map((f) => (
                  <DropdownMenuItem key={f.label} render={<a href={f.href} />}>
                    <Folder />
                    {f.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#brand">Brand</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Logo files</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <ul className="grid gap-1 text-sm">
        {FILES.map((f) => (
          <li key={f} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted">
            <FileImage className="size-4 text-muted-foreground" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  )
}
