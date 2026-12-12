"use client"

// An account's security checkup: each trigger has an icon, a title and a status badge, so the list reads
// as a report before anything is opened. Turning on two-step verification inside its panel updates that
// item's badge. Passkeys is a disabled item (disabled on AccordionItem): it shows, but can't be opened.
import * as React from "react"
import { KeyRound, Laptop, Mail, ShieldCheck, Smartphone } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const SESSIONS = [
  { id: "s1", device: "MacBook Pro, Lisbon", when: "This device", Icon: Laptop },
  { id: "s2", device: "iPhone, Lisbon", when: "2 hours ago", Icon: Smartphone },
  { id: "s3", device: "Windows PC, Porto", when: "12 days ago", Icon: Laptop },
]

function Row({ icon: Icon, title, badge }: { icon: typeof Mail; title: string; badge: React.ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {badge}
    </span>
  )
}

export default function AccordionSecurityExample() {
  const [twoStep, setTwoStep] = React.useState(false)
  const [sessions, setSessions] = React.useState(SESSIONS)

  return (
    <div className="w-full max-w-xl rounded-xl border px-4">
      <Accordion defaultValue={["two-step"]}>
        <AccordionItem value="two-step">
          <AccordionTrigger className="items-center gap-3">
            <Row icon={ShieldCheck} title="Two-step verification" badge={<Badge variant={twoStep ? "secondary" : "destructive"}>{twoStep ? "On" : "Off"}</Badge>} />
          </AccordionTrigger>
          <AccordionContent className="grid gap-3 pl-7">
            <p className="text-muted-foreground">
              {twoStep ? "Sign-ins from new devices ask for a code from your authenticator app." : "Ask for a code from an authenticator app when you sign in on a new device."}
            </p>
            <Button size="sm" variant={twoStep ? "outline" : "default"} className="justify-self-start" onClick={() => setTwoStep((v) => !v)}>
              {twoStep ? "Turn off" : "Turn on"}
            </Button>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="email">
          <AccordionTrigger className="items-center gap-3">
            <Row icon={Mail} title="Recovery email" badge={<Badge variant="outline">Check it</Badge>} />
          </AccordionTrigger>
          <AccordionContent className="grid gap-3 pl-7">
            <p className="text-muted-foreground">m•••@northwind.studio, added 2 years ago. Is it still yours?</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm">Yes, keep it</Button>
              <Button size="sm" variant="outline">
                Change
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="sessions">
          <AccordionTrigger className="items-center gap-3">
            <Row icon={Laptop} title="Signed-in devices" badge={<Badge variant="secondary">{sessions.length}</Badge>} />
          </AccordionTrigger>
          <AccordionContent className="pl-7">
            <ul className="grid gap-2">
              {sessions.map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <s.Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate">{s.device}</span>
                    <span className="text-xs text-muted-foreground">{s.when}</span>
                  </span>
                  {s.when === "This device" ? null : (
                    <Button size="xs" variant="ghost" onClick={() => setSessions((v) => v.filter((x) => x.id !== s.id))} aria-label={`Sign out ${s.device}`}>
                      Sign out
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="passkeys" disabled>
          {/* The stock trigger dims on aria-disabled; Base UI sets the disabled attribute, so dim that too. */}
          <AccordionTrigger className="items-center gap-3 disabled:opacity-50">
            <Row icon={KeyRound} title="Passkeys" badge={<Badge variant="outline">Coming soon</Badge>} />
          </AccordionTrigger>
          <AccordionContent />
        </AccordionItem>
      </Accordion>
    </div>
  )
}
