"use client"

// Crumbs that switch. The workspace and project crumbs are links with a small button beside each that opens a
// radio menu of the other workspaces or projects, so moving to a sibling doesn't mean going up a level first.
// Each button's label says what it switches, and the line under the trail tells screen readers what changed.
import * as React from "react"
import { ChevronsUpDown } from "lucide-react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const PROJECTS: Record<string, string[]> = {
  Northwind: ["Website refresh", "Spring catalog", "Mobile app"],
  "Acme Retail": ["Store locator", "Loyalty emails"],
  Personal: ["Portfolio"],
}

function SiblingMenu({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={`Switch ${label.toLowerCase()}`} />}>
        <ChevronsUpDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onChange(v as string)}>
          <DropdownMenuLabel>{label}s</DropdownMenuLabel>
          {options.map((o) => (
            <DropdownMenuRadioItem key={o} value={o} closeOnClick>
              {o}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function BreadcrumbSwitcherExample() {
  const [team, setTeam] = React.useState("Northwind")
  const [project, setProject] = React.useState("Website refresh")

  return (
    <div className="grid w-full max-w-md gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#workspace">{team}</BreadcrumbLink>
            <SiblingMenu
              label="Workspace"
              value={team}
              options={Object.keys(PROJECTS)}
              onChange={(t) => {
                setTeam(t)
                setProject(PROJECTS[t][0])
              }}
            />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#project">{project}</BreadcrumbLink>
            <SiblingMenu label="Project" value={project} options={PROJECTS[team]} onChange={setProject} />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Issues</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <p role="status" className="text-sm text-muted-foreground">
        Showing open issues in {project}, {team}.
      </p>
    </div>
  )
}
