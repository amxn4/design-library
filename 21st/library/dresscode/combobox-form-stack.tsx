"use client"

// Starting a project from a form. Each combobox has a name, so the form's data carries the chosen
// framework and database as plain values (itemToStringValue says which); the framework is required, and a
// submit without one marks the input aria-invalid, shows why under it and puts focus back in it.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type Option = { value: string; label: string; note: string }

const FRAMEWORKS: Option[] = [
  { value: "next", label: "Next.js", note: "React, full stack" },
  { value: "react-router", label: "React Router", note: "React, full stack" },
  { value: "astro", label: "Astro", note: "Content sites" },
  { value: "sveltekit", label: "SvelteKit", note: "Svelte, full stack" },
  { value: "nuxt", label: "Nuxt", note: "Vue, full stack" },
  { value: "vite-react", label: "Vite + React", note: "Single-page app" },
]

const DATABASES: Option[] = [
  { value: "postgres", label: "PostgreSQL", note: "Relational" },
  { value: "mysql", label: "MySQL", note: "Relational" },
  { value: "sqlite", label: "SQLite", note: "A file, no server" },
  { value: "mongodb", label: "MongoDB", note: "Documents" },
  { value: "redis", label: "Redis", note: "Key-value" },
]

function OptionPicker({ id, name, items, placeholder, invalid, describedBy, onChange }: {
  id: string
  name: string
  items: Option[]
  placeholder: string
  invalid?: boolean
  describedBy: string
  onChange?: () => void
}) {
  return (
    <Combobox name={name} items={items} itemToStringValue={(o: Option) => o.value} onValueChange={onChange}>
      <ComboboxInput id={id} placeholder={placeholder} aria-invalid={invalid || undefined} aria-describedby={describedBy} className="w-full" />
      <ComboboxContent>
        <ComboboxEmpty>Nothing by that name.</ComboboxEmpty>
        <ComboboxList>
          {(o: Option) => (
            <ComboboxItem key={o.value} value={o}>
              {o.label}
              <span className="ml-auto text-xs text-muted-foreground">{o.note}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

export default function ComboboxFormStackExample() {
  const [error, setError] = React.useState(false)
  const [command, setCommand] = React.useState<string | null>(null)

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get("name") || "my-app")
    const framework = String(data.get("framework") ?? "")
    const database = String(data.get("database") ?? "")
    if (!framework) {
      setError(true)
      setCommand(null)
      document.getElementById("combobox-form-framework")?.focus()
      return
    }
    setCommand(`npx create-acme@latest ${name} --framework ${framework}${database ? ` --db ${database}` : ""}`)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>New project</CardTitle>
        <CardDescription>We&apos;ll set up the repository and the first deploy.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={submit}>
        <CardContent>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="combobox-form-name">Project name</FieldLabel>
              <Input id="combobox-form-name" name="name" defaultValue="acme-store" autoComplete="off" />
            </Field>
            <Field data-invalid={error || undefined}>
              <FieldLabel htmlFor="combobox-form-framework">Framework</FieldLabel>
              <OptionPicker
                id="combobox-form-framework"
                name="framework"
                items={FRAMEWORKS}
                placeholder="Search frameworks"
                invalid={error}
                describedBy={error ? "combobox-form-framework-error" : "combobox-form-framework-hint"}
                onChange={() => setError(false)}
              />
              {error ? (
                <FieldError id="combobox-form-framework-error">Pick a framework; it decides the starter files.</FieldError>
              ) : (
                <FieldDescription id="combobox-form-framework-hint">Required.</FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="combobox-form-database">Database</FieldLabel>
              <OptionPicker id="combobox-form-database" name="database" items={DATABASES} placeholder="Optional" describedBy="combobox-form-database-hint" />
              <FieldDescription id="combobox-form-database-hint">Leave it empty to add one later.</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4 flex-col items-stretch gap-3">
          <Button type="submit" className="self-end">
            Create project
          </Button>
          <p role="status" aria-live="polite" className={command ? "text-sm" : "sr-only"}>
            {command ? (
              <>
                <span className="text-muted-foreground">The form sent: </span>
                <code className="break-words">{command}</code>
              </>
            ) : null}
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
