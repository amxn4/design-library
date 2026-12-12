"use client"

import { useState } from "react"
import {
  EnvelopeSimpleIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  PhoneIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"

import { LinkButton } from "@/components/link-button/link-button"
import { Text } from "@/components/text/text"
import { Title } from "@/components/title/title"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

// The copy: change text here, not in the markup.
const COPY = {
  title: "People",
  search: "Search by name, role or city",
  empty: "No one matches that search.",
  email: "Email",
  call: "Call",
  pick: "Select a person to see their details.",
} as const

const DEPARTMENTS = [
  "All",
  "Design",
  "Engineering",
  "Support",
  "Finance",
] as const

const PEOPLE: readonly {
  id: string
  name: string
  role: string
  department: Exclude<(typeof DEPARTMENTS)[number], "All">
  city: string
  email: string
  phone: string
  bio: string
}[] = [
  {
    id: "mm",
    name: "Maya Marchetti",
    role: "Head of Design",
    department: "Design",
    city: "Lisbon",
    email: "maya@orbcore.co",
    phone: "+351 21 555 0142",
    bio: "Leads product design and the shared component library.",
  },
  {
    id: "dk",
    name: "Devon Kline",
    role: "Staff Engineer",
    department: "Engineering",
    city: "Denver",
    email: "devon@orbcore.co",
    phone: "+1 303 555 0188",
    bio: "Owns the rendering pipeline and build tooling.",
  },
  {
    id: "ia",
    name: "Imani Adeyemi",
    role: "Support Lead",
    department: "Support",
    city: "Lagos",
    email: "imani@orbcore.co",
    phone: "+234 1 555 0121",
    bio: "Runs the support rota and the help center.",
  },
  {
    id: "tn",
    name: "Tomas Novak",
    role: "Controller",
    department: "Finance",
    city: "Prague",
    email: "tomas@orbcore.co",
    phone: "+420 2 5555 0173",
    bio: "Closes the books and manages vendor contracts.",
  },
  {
    id: "sr",
    name: "Sana Rahimi",
    role: "Product Designer",
    department: "Design",
    city: "Toronto",
    email: "sana@orbcore.co",
    phone: "+1 416 555 0164",
    bio: "Designs onboarding and account settings.",
  },
  {
    id: "lb",
    name: "Luca Bianchi",
    role: "Backend Engineer",
    department: "Engineering",
    city: "Milan",
    email: "luca@orbcore.co",
    phone: "+39 02 5555 0119",
    bio: "Builds the billing and permissions services.",
  },
  {
    id: "ek",
    name: "Elin Karlsson",
    role: "Support Engineer",
    department: "Support",
    city: "Stockholm",
    email: "elin@orbcore.co",
    phone: "+46 8 555 0136",
    bio: "Debugs customer issues and writes the runbooks.",
  },
]

export default function DirectoryPeopleSearch() {
  const [query, setQuery] = useState("")
  const [department, setDepartment] =
    useState<(typeof DEPARTMENTS)[number]>("All")
  const [selectedId, setSelectedId] = useState<string | null>("mm")

  const q = query.trim().toLowerCase()
  const visible = PEOPLE.filter(
    (p) =>
      (department === "All" || p.department === department) &&
      (!q || `${p.name} ${p.role} ${p.city}`.toLowerCase().includes(q))
  )
  const selected = PEOPLE.find((p) => p.id === selectedId)

  return (
    <Card className="mx-auto grid w-full max-w-4xl gap-0 overflow-hidden py-0 md:grid-cols-2">
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-col gap-3 border-b p-4">
          <div className="flex items-center justify-between">
            <Title render={<h3 />}>{COPY.title}</Title>
            <span className="text-xs text-muted-foreground">
              {visible.length} of {PEOPLE.length}
            </span>
          </div>
          <div className="relative">
            <MagnifyingGlassIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={COPY.search}
              aria-label={COPY.search}
              className="pl-8"
            />
          </div>
          <div
            role="group"
            aria-label="Department"
            className="flex flex-wrap gap-1.5"
          >
            {DEPARTMENTS.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={department === d}
                onClick={() => setDepartment(d)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  department === d
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        {visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {COPY.empty}
          </p>
        ) : (
          <ul role="list" className="divide-y">
            {visible.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={selectedId === p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50",
                    selectedId === p.id && "bg-muted/60"
                  )}
                >
                  <Avatar>
                    <AvatarFallback>{initials(p.name)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">
                      {p.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {p.role}
                    </span>
                  </span>
                  <Badge variant="outline" className="hidden sm:inline-flex">
                    {p.department}
                  </Badge>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <aside className="border-t bg-muted/30 p-5 md:border-t-0 md:border-l">
        {selected ? (
          <div className="flex flex-col gap-4">
            <Avatar size="lg" className="size-14">
              <AvatarFallback className="text-base">
                {initials(selected.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <Title render={<h4 />}>{selected.name}</Title>
              <Text size="sm" variant="muted">
                {selected.role}
              </Text>
            </div>
            <Text size="sm" variant="muted">
              {selected.bio}
            </Text>
            <p className="flex items-center gap-2 text-sm">
              <MapPinIcon
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              {selected.city}
            </p>
            <div className="flex gap-2">
              <LinkButton href={`mailto:${selected.email}`} size="sm">
                <EnvelopeSimpleIcon
                  aria-hidden="true"
                  data-icon="inline-start"
                />
                {COPY.email}
              </LinkButton>
              <LinkButton
                href={`tel:${selected.phone.replace(/\s/g, "")}`}
                variant="outline"
                size="sm"
              >
                <PhoneIcon aria-hidden="true" data-icon="inline-start" />
                {COPY.call}
              </LinkButton>
            </div>
          </div>
        ) : (
          <Text size="sm" variant="muted">
            {COPY.pick}
          </Text>
        )}
      </aside>
    </Card>
  )
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
}
