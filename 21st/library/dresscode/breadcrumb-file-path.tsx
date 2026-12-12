"use client"

// A file path in a code browser. Slashes replace the chevrons (pass one as the separator's children; it stays
// aria-hidden), the names use the mono font, and every folder is a link, so going up two levels is one
// click. Copy path sits beside the trail and confirms through a hidden status message.
import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"

const PATH = ["storefront", "src", "components", "cart", "CartDrawer.tsx"]

export default function BreadcrumbFilePathExample() {
  const [copied, setCopied] = React.useState(false)
  const folders = PATH.slice(0, -1)
  const file = PATH[PATH.length - 1]

  React.useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(t)
  }, [copied])

  return (
    // min-w-0 and grid-cols-1 let the card shrink to a phone's width; the commit line then truncates.
    <div className="grid w-full max-w-lg min-w-0 grid-cols-1 gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex items-center justify-between gap-2">
        <Breadcrumb>
          <BreadcrumbList className="gap-1 font-mono text-[13px]">
            {folders.map((f, i) => (
              <React.Fragment key={f}>
                <BreadcrumbItem>
                  <BreadcrumbLink href={`#${PATH.slice(1, i + 1).join("/") || "root"}`} className={i === 0 ? "font-semibold text-foreground" : undefined}>
                    {f}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
              </React.Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium">{file}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Copy path"
          onClick={() => {
            navigator.clipboard?.writeText(PATH.slice(1).join("/")).catch(() => {})
            setCopied(true)
          }}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        <span role="status" className="sr-only">
          {copied ? "Path copied" : ""}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm">
        <p className="truncate text-muted-foreground">Fix focus ring on the close button</p>
        <p className="shrink-0 text-muted-foreground">2 days ago</p>
      </div>
    </div>
  )
}
