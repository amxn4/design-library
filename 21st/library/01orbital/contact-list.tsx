import { EnvelopeSimpleIcon, PhoneIcon } from "@phosphor-icons/react/ssr"
import { cn } from "cn"

import {
  Byline,
  BylineAvatar,
  BylineDescription,
  BylineName,
} from "@/components/byline/byline"
import {
  CloudShape,
  type CloudPalette,
} from "@/components/graphics/cloud-shapes"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  email: "Email",
  call: "Call",
} as const

const AVATAR_PALETTE: CloudPalette = {
  main: "oklch(0.55 0 0)",
  accent: "oklch(0.7 0 0)",
}

const PEOPLE = [
  {
    name: "JoAnn Morgan",
    title: "Instrumentation Controller",
    role: "Firing Room",
    email: "joann@orbcore.co",
    telephone: "+1-555-0141",
  },
  {
    name: "Gene Kranz",
    title: "Flight Director",
    role: "Mission Control",
    email: "gene@orbcore.co",
    telephone: "+1-555-0142",
  },
  {
    name: "Katherine Johnson",
    title: "Trajectory Analyst",
    role: "Flight Dynamics",
    email: "katherine@orbcore.co",
    telephone: "+1-555-0143",
  },
  {
    name: "Margaret Hamilton",
    title: "Flight Software Lead",
    role: "Guidance Computer",
    email: "margaret@orbcore.co",
    telephone: "+1-555-0144",
  },
  {
    name: "Günter Wendt",
    title: "Pad Leader",
    role: "Launch Pad",
    email: "gunter@orbcore.co",
    telephone: "+1-555-0145",
  },
  {
    name: "Steve Bales",
    title: "Guidance Officer",
    role: "Mission Control",
    email: "steve@orbcore.co",
    telephone: "+1-555-0146",
  },
] as const

const ACTION = cn(buttonVariants({ variant: "outline", size: "sm" }))

/** A contact grid with Cloud artwork, a compact byline and direct email and call links. */
export default function ContactList() {
  return (
    <ul
      role="list"
      className="mx-auto grid w-full max-w-5xl gap-(--card-gap) sm:grid-cols-2 lg:grid-cols-3"
    >
      {PEOPLE.map((person) => (
        <li key={person.email}>
          <Card className="h-full">
            <CardContent className="flex flex-1 flex-col gap-4">
              <Byline className="min-w-0">
                <BylineAvatar render={<div />}>
                  <CloudShape palette={AVATAR_PALETTE} width={40} height={40} />
                </BylineAvatar>
                <BylineName className="min-w-0">{person.name}</BylineName>
                <BylineDescription className="min-w-0">
                  {person.title}
                </BylineDescription>
              </Byline>
              <p className="text-sm/5 text-muted-foreground">{person.role}</p>
            </CardContent>
            <CardFooter className="gap-2">
              <a href={`mailto:${person.email}`} className={ACTION}>
                <EnvelopeSimpleIcon
                  aria-hidden="true"
                  data-icon="inline-start"
                />
                {COPY.email}
                <span className="sr-only">, {person.name}</span>
              </a>
              <a href={`tel:${person.telephone}`} className={ACTION}>
                <PhoneIcon aria-hidden="true" data-icon="inline-start" />
                {COPY.call}
                <span className="sr-only">, {person.name}</span>
              </a>
            </CardFooter>
          </Card>
        </li>
      ))}
    </ul>
  )
}
