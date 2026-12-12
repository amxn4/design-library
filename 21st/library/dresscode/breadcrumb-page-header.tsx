// A page header. The breadcrumb sits above the page's heading and ends with the current page, which the
// stock BreadcrumbPage marks with aria-current="page". The Home link is only an icon, so it has a hidden
// "Home" label.
import { Home, UserPlus } from "lucide-react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"

export default function BreadcrumbPageHeaderExample() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">
              <Home className="size-4" />
              <span className="sr-only">Home</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#settings">Settings</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#workspace">Workspace</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Members</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-4">
        <div className="grid gap-1">
          <h2 className="font-heading text-2xl font-semibold tracking-tight">Members</h2>
          <p className="text-sm text-muted-foreground">People who can open Northwind Studio, and what each of them can change.</p>
        </div>
        <Button size="sm">
          <UserPlus data-icon="inline-start" />
          Invite
        </Button>
      </div>
    </div>
  )
}
