"use client"

import { useState } from "react"
import { ClockIcon, GlobeIcon, UsersThreeIcon } from "@phosphor-icons/react"
import { cn } from "cn"

import { Title } from "@/components/title/title"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardTitle } from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Offices",
  people: (n: number) => `${n} people`,
  hours: "Open",
  open: "Open now",
  closed: "Closed",
  detailTitle: "Selected office",
  address: "Address",
  hoursLabel: "Hours",
  headcount: "Headcount",
}

const OFFICES = [
  {
    id: "milan",
    city: "Milan",
    address: "Via Torino 18, 20123",
    hours: "08:30 to 18:00",
    people: 64,
    open: true,
    tz: "CET",
  },
  {
    id: "lisbon",
    city: "Lisbon",
    address: "Rua Augusta 112, 1100",
    hours: "09:00 to 17:30",
    people: 38,
    open: true,
    tz: "WET",
  },
  {
    id: "austin",
    city: "Austin",
    address: "700 Congress Ave, 78701",
    hours: "08:00 to 17:00",
    people: 27,
    open: false,
    tz: "CST",
  },
  {
    id: "remote",
    city: "Remote",
    address: "Anywhere, with a good connection",
    hours: "Flexible",
    people: 51,
    open: true,
    tz: "Any",
  },
]

export default function DirectoryOffices01() {
  const [selected, setSelected] = useState("milan")
  const current = OFFICES.find((o) => o.id === selected) ?? OFFICES[0]

  return (
    <section className="w-full bg-background px-6 py-16 text-foreground">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <Title render={<h2 />}>{COPY.title}</Title>
        <ul className="grid gap-3 sm:grid-cols-2">
          {OFFICES.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={selected === o.id}
                onClick={() => setSelected(o.id)}
                className="block w-full rounded-4xl text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Card
                  className={cn(
                    "transition-colors hover:bg-muted/50",
                    selected === o.id && "ring-2 ring-primary"
                  )}
                >
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-base/6 font-semibold">
                        <GlobeIcon
                          aria-hidden="true"
                          className="size-4 text-muted-foreground"
                        />
                        {o.city}
                      </span>
                      <Badge variant={o.open ? "secondary" : "outline"}>
                        {o.open ? COPY.open : COPY.closed}
                      </Badge>
                    </div>
                    <p className="text-sm/6 text-muted-foreground">
                      {o.address}
                    </p>
                    <div className="flex items-center gap-4 text-sm/6 text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <UsersThreeIcon aria-hidden="true" className="size-4" />
                        {COPY.people(o.people)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <ClockIcon aria-hidden="true" className="size-4" />
                        {o.hours}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </button>
            </li>
          ))}
        </ul>
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <CardTitle className="font-semibold">
              {COPY.detailTitle}: {current.city}
            </CardTitle>
            <dl className="grid gap-3 text-sm/6 sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">{COPY.address}</dt>
                <dd>{current.address}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{COPY.hoursLabel}</dt>
                <dd>
                  {current.hours} ({current.tz})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{COPY.headcount}</dt>
                <dd>{COPY.people(current.people)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
