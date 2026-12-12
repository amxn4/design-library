import {
  BriefcaseIcon,
  ChatCircleIcon,
  MapPinIcon,
} from "@phosphor-icons/react/ssr"

import { LinkButton } from "@/components/link-button/link-button"
import { Text } from "@/components/text/text"
import { Title } from "@/components/title/title"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  team: "Design",
  blurb: "We shape how every Orbcore product looks, reads and feels.",
  channel: "Open team chat",
  lead: "Team lead",
  members: "Members",
  locations: "Milan, Lisbon, Remote",
  open: "2 open roles",
}

const LEAD = { name: "Sian Proctor", initials: "SP", role: "Design lead" }

const MEMBERS = [
  { name: "Mae Jemison", role: "Brand designer", initials: "MJ" },
  { name: "Kalpana Chawla", role: "Product designer", initials: "KC" },
  { name: "Anousheh Ansari", role: "Design researcher", initials: "AA" },
  { name: "Yi So-yeon", role: "Motion designer", initials: "YS" },
  { name: "Peggy Whitson", role: "Product designer", initials: "PW" },
  { name: "Jessica Meir", role: "Design systems", initials: "JM" },
]

export default function DirectoryTeamPage01() {
  return (
    <section className="w-full bg-background px-6 py-16 text-foreground">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <Title render={<h2 />}>{COPY.team}</Title>
            <Text size="sm" variant="muted" className="max-w-md text-wrap">
              {COPY.blurb}
            </Text>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">
                <MapPinIcon aria-hidden="true" data-icon="inline-start" />
                {COPY.locations}
              </Badge>
              <Badge variant="secondary">
                <BriefcaseIcon aria-hidden="true" data-icon="inline-start" />
                {COPY.open}
              </Badge>
            </div>
          </div>
          <LinkButton href="#" variant="outline">
            <ChatCircleIcon aria-hidden="true" data-icon="inline-start" />
            {COPY.channel}
          </LinkButton>
        </header>
        <Card>
          <CardContent className="flex items-center gap-4">
            <Avatar size="lg" className="size-14">
              <AvatarFallback>{LEAD.initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {COPY.lead}
              </p>
              <p className="text-base/6 font-semibold">{LEAD.name}</p>
              <p className="text-sm/6 text-muted-foreground">{LEAD.role}</p>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-3">
          <Title render={<h3 />}>{COPY.members}</Title>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MEMBERS.map((m) => (
              <li key={m.name}>
                <Card size="sm">
                  <CardContent className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{m.initials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm/5 font-medium">{m.name}</p>
                      <p className="truncate text-sm/5 text-muted-foreground">
                        {m.role}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
