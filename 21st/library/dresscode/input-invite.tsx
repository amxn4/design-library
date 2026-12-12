"use client"

// Inviting teammates by email: the Invite button sits inside the input group, and both are one form, so
// Enter in the field sends too. Several addresses can go at once, split by commas or spaces; bad ones stay
// in the field with an error, good ones join the pending list, and the result is announced.
import * as React from "react"
import { Mail, X } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function InputInviteExample() {
  const [text, setText] = React.useState("")
  const [pending, setPending] = React.useState(["tomas@northwind.studio"])
  const [error, setError] = React.useState<string | null>(null)
  const [said, setSaid] = React.useState("")

  function invite(e: React.FormEvent) {
    e.preventDefault()
    const parts = text.split(/[\s,;]+/).filter(Boolean)
    if (!parts.length) {
      setError("Enter at least one email address.")
      return
    }
    const bad = parts.filter((p) => !EMAIL.test(p))
    const good = parts.filter((p) => EMAIL.test(p) && !pending.includes(p.toLowerCase())).map((p) => p.toLowerCase())
    setPending((prev) => [...prev, ...good])
    setText(bad.join(", "))
    setError(bad.length ? `${bad.length === 1 ? "This doesn't look like an email address" : "These don't look like email addresses"}: ${bad.join(", ")}` : null)
    setSaid(good.length ? `Invited ${good.join(", ")}` : "")
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Invite your team</CardTitle>
        <CardDescription>They join Northwind Studio as editors. {2 + pending.length} of 10 seats used.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <form noValidate onSubmit={invite}>
          <Field data-invalid={Boolean(error) || undefined}>
            <FieldLabel htmlFor="input-invite-emails">Email addresses</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <Mail aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                id="input-invite-emails"
                type="text"
                inputMode="email"
                autoComplete="off"
                placeholder="name@company.com"
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setError(null)
                }}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? "input-invite-error" : "input-invite-hint"}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton type="submit" variant="default" size="xs" className="px-2">
                  Invite
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {error ? (
              <FieldError id="input-invite-error">{error}</FieldError>
            ) : (
              <FieldDescription id="input-invite-hint">Separate several with commas.</FieldDescription>
            )}
          </Field>
        </form>
        <span role="status" aria-live="polite" className="sr-only">
          {said}
        </span>
        <div className="grid gap-2">
          <p className="text-sm font-medium">Pending invites</p>
          {pending.length ? (
            <ul className="grid gap-1">
              {pending.map((p) => (
                <li key={p} className="flex items-center gap-3 py-1">
                  <Avatar size="sm" aria-hidden>
                    <AvatarFallback>{p[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1 truncate text-sm">{p}</span>
                  <Badge variant="secondary">Invited</Badge>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Cancel invite for ${p}`}
                    onClick={() => {
                      setPending((prev) => prev.filter((x) => x !== p))
                      setSaid(`Canceled the invite for ${p}`)
                    }}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No one is waiting to join.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
