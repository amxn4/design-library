"use client"

// Errors that only the server knows: the form passes the browser's checks, the request comes back with
// { slug: "...", email: "..." }, and handing that object to Form's errors prop puts each message under its
// field and focuses the first one. Editing a field clears its own error. Try it as it is, then change both
// values and submit again.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { Form, FormActions, FormDescription, FormField, FormLabel, FormMessage } from "@/components/ui/form"

const TAKEN_SLUGS = ["northwind", "acme", "studio"]
const TAKEN_EMAILS = ["maya@northwind.studio"]

// Stands in for your API: resolves with field errors, or with nothing when the workspace was created.
function createWorkspace(values: { slug: string; email: string }) {
  return new Promise<Record<string, string> | null>((resolve) =>
    window.setTimeout(() => {
      const errors: Record<string, string> = {}
      if (TAKEN_SLUGS.includes(values.slug)) errors.slug = `${values.slug} is taken. Try ${values.slug}-team or ${values.slug}-hq.`
      if (TAKEN_EMAILS.includes(values.email.toLowerCase())) errors.email = "That email already has an account. Sign in instead, or use another."
      resolve(Object.keys(errors).length ? errors : null)
    }, 900),
  )
}

export default function FormServerErrorsExample() {
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [pending, setPending] = React.useState(false)
  const [created, setCreated] = React.useState("")

  async function submit(values: Record<string, unknown>) {
    setPending(true)
    setCreated("")
    const result = await createWorkspace({ slug: String(values.slug), email: String(values.email) })
    setPending(false)
    setErrors(result ?? {})
    if (!result) setCreated(`northwind.app/${String(values.slug)} is ready.`)
  }

  return (
    <Form className="w-full max-w-sm gap-5" errors={errors} onFormSubmit={submit}>
      <div className="grid gap-1">
        <h2 className="font-heading text-lg font-medium">New workspace</h2>
        <p className="text-sm text-muted-foreground">You can change both later in Settings.</p>
      </div>

      <FormField name="slug">
        <FormLabel>Workspace URL</FormLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>northwind.app/</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            required
            defaultValue="northwind"
            pattern="[a-z0-9-]{3,30}"
            autoComplete="off"
          />
        </InputGroup>
        <FormDescription>3 to 30 lowercase letters, numbers or dashes.</FormDescription>
        <FormMessage />
      </FormField>

      <FormField name="email">
        <FormLabel>Your email</FormLabel>
        <Input type="email" required defaultValue="maya@northwind.studio" autoComplete="email" />
        <FormMessage />
      </FormField>

      <FormActions>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : null}
          {pending ? "Creating…" : "Create workspace"}
        </Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {created}
        </p>
      </FormActions>
    </Form>
  )
}
