"use client"

import { useState } from "react"
import {
  ChatCircleIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
} from "@phosphor-icons/react"

import { LinkButton } from "@/components/link-button/link-button"
import { Title } from "@/components/title/title"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

// The copy: change text here, not in the markup.
const COPY = {
  name: "Samantha Cristoforetti",
  initials: "SC",
  role: "Product analyst",
  team: "Product",
  status: "Available",
  message: "Message",
  messageSent: "Message sent",
  call: "Call",
  email: "Email",
  copy: (label: string) => `Copy ${label}`,
  copied: "Copied",
}

const DETAILS = [
  {
    id: "email",
    label: "email",
    value: "samantha@orbcore.example",
    icon: EnvelopeIcon,
  },
  { id: "phone", label: "phone", value: "+39 02 5550 0142", icon: PhoneIcon },
  { id: "office", label: "office", value: "Milan, Floor 3", icon: MapPinIcon },
  { id: "hours", label: "hours", value: "09:00 to 17:30 CET", icon: ClockIcon },
]

export default function DirectoryContactCard01() {
  const [copied, setCopied] = useState<string | null>(null)
  const [messaged, setMessaged] = useState(false)
  const email = DETAILS.find((row) => row.id === "email")?.value ?? ""
  const phone = DETAILS.find((row) => row.id === "phone")?.value ?? ""

  // Write the value to the clipboard, then flash a check for two seconds.
  function copy(id: string, value: string) {
    navigator.clipboard?.writeText(value).catch(() => {})
    setCopied(id)
    window.setTimeout(() => setCopied(null), 2000)
  }

  return (
    <section className="w-full bg-background px-6 py-16 text-foreground">
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar size="lg" className="size-16">
              <AvatarFallback className="text-lg">
                {COPY.initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <Title render={<h2 />} className="truncate">
                {COPY.name}
              </Title>
              <p className="text-sm/6 text-muted-foreground">
                {COPY.role} · {COPY.team}
              </p>
              <Badge variant="secondary" className="mt-1">
                {COPY.status}
              </Badge>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              disabled={messaged}
              onClick={() => setMessaged(true)}
            >
              {messaged ? (
                <CheckIcon aria-hidden="true" data-icon="inline-start" />
              ) : (
                <ChatCircleIcon aria-hidden="true" data-icon="inline-start" />
              )}
              {messaged ? COPY.messageSent : COPY.message}
            </Button>
            <LinkButton
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              variant="outline"
            >
              <PhoneIcon aria-hidden="true" data-icon="inline-start" />
              {COPY.call}
            </LinkButton>
            <LinkButton href={`mailto:${email}`} variant="outline">
              <EnvelopeIcon aria-hidden="true" data-icon="inline-start" />
              {COPY.email}
            </LinkButton>
          </div>
          <Separator />
          <ul className="flex flex-col gap-1">
            {DETAILS.map((row) => (
              <li key={row.id} className="flex items-center gap-3 py-1.5">
                <row.icon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <span className="min-w-0 flex-1 truncate text-sm/6">
                  {row.value}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={COPY.copy(row.label)}
                  onClick={() => copy(row.id, row.value)}
                >
                  {copied === row.id ? (
                    <CheckIcon aria-hidden="true" />
                  ) : (
                    <CopyIcon aria-hidden="true" />
                  )}
                </Button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className="sr-only">
            {messaged ? COPY.messageSent : copied ? COPY.copied : ""}
          </p>
        </CardContent>
      </Card>
    </section>
  )
}
