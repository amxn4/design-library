"use client"

// A company's people by department and team. renderItem draws each level its own way: departments and
// teams with an icon and a head count, people with an avatar and their role. Selecting a person shows
// their card next to the tree; selecting a team or a department shows its size and lead. The card stacks
// under the tree on phones.
import * as React from "react"
import { Building2Icon, MapPinIcon, UsersIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { TreeView, TreeViewItemIcon, TreeViewItemLabel, TreeViewItemMeta, findTreeItem, getTreeAncestorIds, type TreeViewItem } from "@/components/ui/tree-view"

type OrgItem = TreeViewItem<{
  kind: "department" | "team" | "person"
  role?: string
  location?: string
  since?: string
  lead?: string
}>

const person = (id: string, label: string, role: string, location: string, since: string): OrgItem => ({ id, label, kind: "person", role, location, since })

const ORG: OrgItem[] = [
  {
    id: "engineering",
    label: "Engineering",
    kind: "department",
    lead: "Amara Okafor",
    children: [
      {
        id: "platform",
        label: "Platform",
        kind: "team",
        lead: "Tomás Herrera",
        children: [
          person("tomas", "Tomás Herrera", "Staff engineer", "Lisbon", "2021"),
          person("mei", "Mei Lin", "Backend engineer", "Singapore", "2023"),
          person("arjun", "Arjun Mehta", "Site reliability engineer", "Remote, India", "2024"),
        ],
      },
      {
        id: "mobile",
        label: "Mobile",
        kind: "team",
        lead: "Lucas Martin",
        children: [
          person("lucas", "Lucas Martin", "Mobile lead", "Lyon", "2020"),
          person("jonas", "Jonas Becker", "iOS engineer", "Berlin", "2022"),
          person("priya", "Priya Raman", "Android engineer", "Toronto", "2024"),
        ],
      },
      person("amara", "Amara Okafor", "VP of Engineering", "London", "2019"),
    ],
  },
  {
    id: "design",
    label: "Design",
    kind: "department",
    lead: "Sofia Rossi",
    children: [
      {
        id: "product-design",
        label: "Product design",
        kind: "team",
        lead: "Sofia Rossi",
        children: [
          person("sofia", "Sofia Rossi", "Design lead", "Milan", "2020"),
          person("kenji", "Kenji Watanabe", "Product designer", "Tokyo", "2022"),
          person("leila", "Leila Haddad", "UX researcher", "Remote, France", "2023"),
        ],
      },
      {
        id: "brand",
        label: "Brand",
        kind: "team",
        lead: "Noah Williams",
        children: [person("noah", "Noah Williams", "Brand designer", "Austin", "2021"), person("ines", "Inês Duarte", "Motion designer", "Porto", "2025")],
      },
    ],
  },
  {
    id: "success",
    label: "Customer success",
    kind: "department",
    lead: "Grace Kim",
    children: [
      {
        id: "support",
        label: "Support",
        kind: "team",
        lead: "Grace Kim",
        children: [
          person("grace", "Grace Kim", "Support lead", "Seoul", "2020"),
          person("omar", "Omar Farouk", "Support specialist", "Cairo", "2023"),
          person("hannah", "Hannah Schulz", "Support specialist", "Vienna", "2024"),
        ],
      },
      {
        id: "onboarding",
        label: "Onboarding",
        kind: "team",
        lead: "Daniel Osei",
        children: [person("daniel", "Daniel Osei", "Onboarding manager", "Accra", "2021"), person("chloe", "Chloé Dubois", "Implementation specialist", "Montréal", "2024")],
      },
    ],
  },
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)

function headCount(item: OrgItem): number {
  return item.kind === "person" ? 1 : (item.children ?? []).reduce((n, child) => n + headCount(child), 0)
}

export default function TreeViewOrgChartExample() {
  const [selected, setSelected] = React.useState(["mei"])
  const item = selected[0] ? findTreeItem(ORG, selected[0]) : undefined
  const path = item ? getTreeAncestorIds(ORG, item.id).map((id) => findTreeItem(ORG, id)!.label) : []

  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0 rounded-xl border bg-card p-1.5 text-card-foreground">
        <TreeView
          aria-label="Teams"
          items={ORG}
          selected={selected}
          onSelectedChange={setSelected}
          defaultExpanded={["engineering", "platform"]}
          renderItem={(item, state) =>
            item.kind === "person" ? (
              <>
                <Avatar size="sm" aria-hidden="true">
                  <AvatarFallback className="text-[0.65rem]">{initials(item.label)}</AvatarFallback>
                </Avatar>
                <TreeViewItemLabel>
                  {item.label}
                  <span className="text-muted-foreground"> · {item.role}</span>
                </TreeViewItemLabel>
              </>
            ) : (
              <>
                <TreeViewItemIcon>{item.kind === "department" ? <Building2Icon /> : <UsersIcon />}</TreeViewItemIcon>
                <TreeViewItemLabel className={state.level === 1 ? "font-medium" : undefined}>{item.label}</TreeViewItemLabel>
                <TreeViewItemMeta>
                  {headCount(item)}
                  <span className="sr-only"> people</span>
                </TreeViewItemMeta>
              </>
            )
          }
        />
      </div>

      <section aria-labelledby="org-chart-card" className="rounded-xl border bg-card p-4 text-card-foreground">
        {item?.kind === "person" ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar size="lg">
                <AvatarFallback>{initials(item.label)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h3 id="org-chart-card" className="truncate font-medium">
                  {item.label}
                </h3>
                <p className="truncate text-sm text-muted-foreground">{item.role}</p>
              </div>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Team</dt>
              <dd className="min-w-0">{path.join(" / ")}</dd>
              <dt className="text-muted-foreground">Location</dt>
              <dd className="flex min-w-0 items-center gap-1">
                <MapPinIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
                <span className="truncate">{item.location}</span>
              </dd>
              <dt className="text-muted-foreground">Joined</dt>
              <dd>{item.since}</dd>
            </dl>
          </div>
        ) : item ? (
          <div className="flex flex-col gap-3">
            <div>
              <h3 id="org-chart-card" className="font-medium">
                {item.label}
              </h3>
              <p className="text-sm text-muted-foreground">{item.kind === "department" ? "Department" : `Team in ${path.join(" / ")}`}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{headCount(item)} people</Badge>
              {item.kind === "department" ? <Badge variant="outline">{item.children?.filter((child) => child.kind === "team").length} teams</Badge> : null}
            </div>
            <p className="text-sm">
              <span className="text-muted-foreground">Lead:</span> {item.lead}
            </p>
          </div>
        ) : (
          <p id="org-chart-card" className="text-sm text-muted-foreground">
            Pick a person, a team or a department to see the details.
          </p>
        )}
      </section>
    </div>
  )
}
