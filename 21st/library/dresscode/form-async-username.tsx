"use client"

// A username checked against the server while you type. validate runs 500ms after you stop typing
// (validationDebounceTime): it answers the format question itself and returns a promise for the server's,
// and whatever it settles on becomes the field's error. A status line says "Checking…", then whether the
// name is free. A promise can't block a submit, so onFormSubmit asks the server once more and sends a taken
// name back through Form's errors prop. Taken here: maya, admin, support and design.
import * as React from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { Form, FormActions, FormDescription, FormField, FormLabel, FormMessage } from "@/components/ui/form"

const TAKEN = ["maya", "admin", "support", "design"]
const FORMAT = /^[a-z0-9_]{3,20}$/

// Stands in for GET /api/usernames/:name.
function isAvailable(name: string) {
  return new Promise<boolean>((resolve) => window.setTimeout(() => resolve(!TAKEN.includes(name)), 600))
}

const taken = (name: string) => `@${name} is taken. Try @${name}_studio or @${name}.design.`

export default function FormAsyncUsernameExample() {
  const [checking, setChecking] = React.useState(false)
  const [available, setAvailable] = React.useState<string | null>(null)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [claimed, setClaimed] = React.useState<string | null>(null)
  const latest = React.useRef("")

  // The format is checked right away (and blocks a submit); only the server question is async.
  function validate(value: unknown) {
    const name = String(value ?? "").trim().toLowerCase()
    latest.current = name
    setAvailable(null)
    setChecking(false)
    if (!name) return "Pick a username."
    if (!FORMAT.test(name)) return "Use 3 to 20 lowercase letters, numbers or underscores."
    setChecking(true)
    return isAvailable(name).then((free) => {
      if (latest.current !== name) return null // a newer check has started
      setChecking(false)
      setAvailable(free ? name : null)
      return free ? null : taken(name)
    })
  }

  if (claimed) {
    return (
      <div className="grid w-full max-w-sm gap-3 rounded-xl border p-6" role="status">
        <p className="font-heading text-lg font-medium">You&apos;re @{claimed}</p>
        <p className="text-sm text-muted-foreground">People can mention you and find your boards with it.</p>
        <Button
          variant="outline"
          className="w-fit"
          onClick={() => {
            setClaimed(null)
            setAvailable(null)
          }}
        >
          Pick another
        </Button>
      </div>
    )
  }

  return (
    <Form
      className="w-full max-w-sm gap-5"
      errors={errors}
      onFormSubmit={async (values) => {
        const name = String(values.username ?? "").trim().toLowerCase()
        if (!FORMAT.test(name)) return
        const free = await isAvailable(name)
        if (free) setClaimed(name)
        else setErrors({ username: taken(name) })
      }}
    >
      <div className="grid gap-1">
        <h2 className="font-heading text-lg font-medium">Choose a username</h2>
        <p className="text-sm text-muted-foreground">It&apos;s how teammates mention you.</p>
      </div>

      <FormField name="username" validationMode="onChange" validationDebounceTime={500} validate={validate}>
        <FormLabel>Username</FormLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>@</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="maya" />
          <InputGroupAddon align="inline-end">
            {checking ? <Spinner /> : available ? <Check className="text-primary" aria-hidden /> : null}
          </InputGroupAddon>
        </InputGroup>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground empty:hidden">
          {checking ? "Checking…" : available ? `@${available} is available.` : ""}
        </p>
        <FormMessage />
        <FormDescription>You can change it once every 30 days.</FormDescription>
      </FormField>

      <FormActions>
        <Button type="submit" disabled={checking}>
          Claim username
        </Button>
      </FormActions>
    </Form>
  )
}
