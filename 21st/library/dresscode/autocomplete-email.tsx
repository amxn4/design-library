"use client"

// An invite field that finishes email addresses. Nothing is suggested until there's an "@"; then the common
// domains that start with what follows it are offered as whole addresses, and a known typo ("gmial.com") is
// answered with the address it probably meant. The suggestions are built from the text itself, so the
// component's own filtering is off (filter={null}). The field is type="text" with inputMode="email" so phones
// show the email keyboard and the caret keys keep working; any address can be typed, suggested or not.
import * as React from "react"
import { MailIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroupAddon } from "@/components/ui/input-group"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/ui/autocomplete"

const DOMAINS = ["gmail.com", "outlook.com", "icloud.com", "yahoo.com", "hotmail.com", "proton.me", "hey.com", "fastmail.com", "aol.com", "live.com"]

// Domains people mistype often, and what they meant.
const TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "outlok.com": "outlook.com",
  "hotmial.com": "hotmail.com",
  "hotnail.com": "hotmail.com",
  "yaho.com": "yahoo.com",
  "iclod.com": "icloud.com",
}

type Suggestion = { address: string; local: string; domain: string; fix: boolean }

function suggest(text: string): Suggestion[] {
  const at = text.indexOf("@")
  if (at < 1 || text.indexOf("@", at + 1) !== -1) return []
  const local = text.slice(0, at)
  const typed = text.slice(at + 1).toLowerCase()
  const fix = TYPOS[typed]
  if (fix) return [{ address: `${local}@${fix}`, local, domain: fix, fix: true }]
  return DOMAINS.filter((d) => d.startsWith(typed) && d !== typed)
    .slice(0, 5)
    .map((domain) => ({ address: `${local}@${domain}`, local, domain, fix: false }))
}

const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)

export default function AutocompleteEmailExample() {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [invited, setInvited] = React.useState<string[]>([])
  const suggestions = suggest(email.trim())

  function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const address = email.trim()
    if (!looksLikeEmail(address)) {
      setError(address ? "That doesn't look like an email address yet." : "Enter an email address.")
      document.getElementById("email-invite")?.focus()
      return
    }
    setError(null)
    setInvited((list) => [address, ...list.filter((a) => a !== address)])
    setEmail("")
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Invite a teammate</CardTitle>
        <CardDescription>They&apos;ll get an email with a link to join the Fieldline workspace.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={invite}>
        <CardContent>
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor="email-invite">Email address</FieldLabel>
            <Autocomplete
              items={suggestions}
              filter={null}
              itemToStringValue={(s: Suggestion) => s.address}
              value={email}
              onValueChange={(next) => {
                setEmail(next)
                setError(null)
              }}
              autoHighlight
            >
              <AutocompleteInput
                id="email-invite"
                inputMode="email"
                placeholder="name@company.com"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "email-invite-error" : "email-invite-hint"}
                className="w-full"
              >
                <InputGroupAddon>
                  <MailIcon aria-hidden="true" />
                </InputGroupAddon>
              </AutocompleteInput>
              <AutocompleteContent>
                <AutocompleteList>
                  {(s: Suggestion) => (
                    <AutocompleteItem key={s.address} value={s}>
                      <span className="min-w-0 truncate">
                        {s.fix ? <span className="text-muted-foreground">Did you mean </span> : null}
                        <span className="text-muted-foreground">{s.local}@</span>
                        <span className="font-medium">{s.domain}</span>
                        {s.fix ? <span className="text-muted-foreground">?</span> : null}
                      </span>
                    </AutocompleteItem>
                  )}
                </AutocompleteList>
              </AutocompleteContent>
            </Autocomplete>
            {error ? (
              <FieldError id="email-invite-error">{error}</FieldError>
            ) : (
              <FieldDescription id="email-invite-hint">After the @, pick a common domain or keep typing your own.</FieldDescription>
            )}
          </Field>
        </CardContent>
        <CardFooter className="mt-4 flex-col items-stretch gap-3">
          <Button type="submit" className="self-end">
            Send invite
          </Button>
          <div role="status" aria-live="polite" className="text-sm">
            {invited.length ? (
              <>
                <span className="text-muted-foreground">Invited: </span>
                {invited.join(", ")}
              </>
            ) : null}
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}
