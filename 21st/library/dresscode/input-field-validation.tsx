"use client"

// Sign-up fields that check themselves. Each Input sits in a Field with a FieldLabel and a hint; a field is
// checked when you leave it (not while you are still typing the first time), then again on every change.
// An invalid field gets aria-invalid, its error replaces the hint in aria-describedby, and submit focuses
// the first field that is wrong.
import * as React from "react"
import { CircleCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const TAKEN = ["admin", "maya", "support", "studio"]

function usernameError(v: string) {
  if (!v) return "Pick a username."
  if (v.length < 3) return "Use at least 3 characters."
  if (v.length > 20) return "Use 20 characters or fewer."
  if (!/^[a-z0-9-]+$/.test(v)) return "Use lowercase letters, numbers and hyphens only."
  if (TAKEN.includes(v)) return `@${v} is taken. Try @${v}-${v.length + 7}?`
  return null
}

function emailError(v: string) {
  if (!v) return "Enter your work email."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That doesn't look like an email address."
  return null
}

const FIELDS = [
  { id: "input-validate-username", name: "username" as const, check: usernameError },
  { id: "input-validate-email", name: "email" as const, check: emailError },
]

export default function InputFieldValidationExample() {
  const [values, setValues] = React.useState({ username: "", email: "" })
  const [touched, setTouched] = React.useState({ username: false, email: false })
  const [done, setDone] = React.useState(false)

  const errors = { username: usernameError(values.username), email: emailError(values.email) }
  const shown = (k: "username" | "email") => (touched[k] ? errors[k] : null)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setTouched({ username: true, email: true })
    const firstBad = FIELDS.find((f) => f.check(values[f.name]))
    if (firstBad) {
      document.getElementById(firstBad.id)?.focus()
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <Card className="w-full max-w-sm items-center gap-3 px-6 py-8 text-center">
        <CircleCheck className="size-6 text-primary" aria-hidden />
        <p role="status" className="text-sm">
          Welcome, @{values.username}. We sent a link to {values.email}.
        </p>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>Free for up to three projects.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={submit}>
        <CardContent>
          <FieldGroup className="gap-4">
            <Field data-invalid={Boolean(shown("username")) || undefined}>
              <FieldLabel htmlFor="input-validate-username">Username</FieldLabel>
              <Input
                id="input-validate-username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={values.username}
                onChange={(e) => setValues((v) => ({ ...v, username: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                aria-invalid={Boolean(shown("username")) || undefined}
                aria-describedby={shown("username") ? "input-validate-username-error" : "input-validate-username-hint"}
              />
              {shown("username") ? (
                <FieldError id="input-validate-username-error">{shown("username")}</FieldError>
              ) : (
                <FieldDescription id="input-validate-username-hint">
                  Your page will be example.com/@{values.username || "username"}
                </FieldDescription>
              )}
            </Field>
            <Field data-invalid={Boolean(shown("email")) || undefined}>
              <FieldLabel htmlFor="input-validate-email">Work email</FieldLabel>
              <Input
                id="input-validate-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={values.email}
                onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={Boolean(shown("email")) || undefined}
                aria-describedby={shown("email") ? "input-validate-email-error" : "input-validate-email-hint"}
              />
              {shown("email") ? (
                <FieldError id="input-validate-email-error">{shown("email")}</FieldError>
              ) : (
                <FieldDescription id="input-validate-email-hint">We&apos;ll send a sign-in link, no password needed.</FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4">
          <Button type="submit" className="w-full">
            Create account
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
