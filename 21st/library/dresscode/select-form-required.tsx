"use client"

// A support form whose topic is required. Select gets name and required, so its value goes out with the
// form like any input and the trigger says it is required; on a submit without a topic, the trigger turns
// aria-invalid, the error appears under it (role="alert", tied with aria-describedby) and focus goes back to it.
import * as React from "react"
import { CircleCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const TOPICS = [
  { value: "billing", label: "Billing and invoices" },
  { value: "bug", label: "Something isn't working" },
  { value: "account", label: "Account and sign-in" },
  { value: "data", label: "Importing or exporting data" },
  { value: "other", label: "Something else" },
]

export default function SelectFormRequiredExample() {
  const [topic, setTopic] = React.useState<string | null>(null)
  const [error, setError] = React.useState(false)
  const [sent, setSent] = React.useState<string | null>(null)

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const value = data.get("topic")
    if (!value) {
      setError(true)
      document.getElementById("select-form-topic")?.focus()
      return
    }
    setSent(TOPICS.find((t) => t.value === value)?.label ?? String(value))
  }

  if (sent) {
    return (
      <Card className="w-full max-w-md items-center gap-3 px-6 py-8 text-center">
        <CircleCheck className="size-6 text-primary" aria-hidden />
        <div role="status" className="grid gap-1">
          <p className="font-medium">Ticket #4821 is open</p>
          <p className="text-sm text-muted-foreground">Topic: {sent}. We reply within one working day.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSent(null)
            setTopic(null)
          }}
        >
          Send another
        </Button>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Contact support</CardTitle>
        <CardDescription>Tell us what it&apos;s about and we&apos;ll route it to the right person.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={submit}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={error || undefined}>
              <FieldLabel htmlFor="select-form-topic">Topic</FieldLabel>
              <Select
                name="topic"
                required
                items={TOPICS}
                value={topic}
                onValueChange={(v) => {
                  setTopic(v)
                  setError(false)
                }}
              >
                <SelectTrigger
                  id="select-form-topic"
                  aria-invalid={error || undefined}
                  aria-describedby={error ? "select-form-topic-error" : "select-form-topic-hint"}
                  className="w-full"
                >
                  <SelectValue placeholder="Choose a topic" />
                </SelectTrigger>
                <SelectContent>
                  {TOPICS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {error ? (
                <FieldError id="select-form-topic-error">Choose a topic so we can route your message.</FieldError>
              ) : (
                <FieldDescription id="select-form-topic-hint">Billing questions go to finance, the rest to support.</FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="select-form-details">Details</FieldLabel>
              <Textarea id="select-form-details" name="details" rows={3} placeholder="What happened, and what did you expect?" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4 justify-end">
          <Button type="submit">Send</Button>
        </CardFooter>
      </form>
    </Card>
  )
}
