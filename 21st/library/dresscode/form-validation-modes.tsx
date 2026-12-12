"use client"

// When to check, per field. validationMode="onBlur" waits until you leave the field, so nobody sees "invalid
// email" halfway through typing it. "onChange" checks every keystroke, right for a short code with a strict
// shape. The website field keeps the default, "onSubmit": quiet until the first submit, then live.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormActions, FormDescription, FormField, FormLabel, FormMessage } from "@/components/ui/form"

export default function FormValidationModesExample() {
  const [saved, setSaved] = React.useState(false)

  return (
    <Form className="w-full max-w-sm gap-5" onFormSubmit={() => setSaved(true)} onChange={() => setSaved(false)}>
      <div className="grid gap-1">
        <h2 className="font-heading text-lg font-medium">Billing contact</h2>
        <p className="text-sm text-muted-foreground">Where invoices and receipts go.</p>
      </div>

      <FormField name="email" validationMode="onBlur">
        <FormLabel>Billing email</FormLabel>
        <Input type="email" required autoComplete="email" />
        <FormDescription>Checked when you leave the field.</FormDescription>
        <FormMessage match="valueMissing">Enter the email that should get invoices.</FormMessage>
        <FormMessage match="typeMismatch">Check the address: it needs an @ and a domain.</FormMessage>
      </FormField>

      <FormField
        name="vat"
        validationMode="onChange"
        validate={(value) => {
          const v = String(value ?? "").replace(/\s/g, "")
          if (!v) return null
          if (!/^[A-Z]*$/i.test(v.slice(0, 2))) return "Start with the two-letter country code, like IE or DE."
          if (v.length < 10) return `Keep going: at least ${10 - v.length} more ${10 - v.length === 1 ? "character" : "characters"}.`
          if (!/^[A-Z]{2}[0-9A-Z]{8,12}$/i.test(v)) return "Use letters and numbers only, 14 at most."
          return null
        }}
      >
        <FormLabel>VAT number (optional)</FormLabel>
        <Input autoComplete="off" placeholder="DE123456789" className="uppercase placeholder:normal-case" />
        <FormDescription>Checked as you type.</FormDescription>
        <FormMessage />
      </FormField>

      <FormField name="website">
        <FormLabel>Company website (optional)</FormLabel>
        <Input type="url" placeholder="https://" autoComplete="url" />
        <FormDescription>Checked when you submit, then as you fix it.</FormDescription>
        <FormMessage match="typeMismatch">Include https:// at the start.</FormMessage>
      </FormField>

      <FormActions>
        <Button type="submit">Save contact</Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {saved ? "Saved. The next invoice uses these details." : ""}
        </p>
      </FormActions>
    </Form>
  )
}
