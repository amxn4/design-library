"use client"

// A checkout step in two fieldsets, Contact and Shipping address, each with its own legend so a screen reader
// says which part a field is in. Pairs of short fields sit side by side from sm up and stack on phones. While
// the address saves, one disabled FormFieldset around everything locks every field at once.
import * as React from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import {
  Form,
  FormActions,
  FormField,
  FormFieldset,
  FormLabel,
  FormLegend,
  FormMessage,
} from "@/components/ui/form"

const COUNTRIES = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "IE", label: "Ireland" },
  { value: "DE", label: "Germany" },
]

export default function FormCheckoutExample() {
  const [pending, setPending] = React.useState(false)
  const [saved, setSaved] = React.useState("")

  function submit(values: Record<string, unknown>) {
    setPending(true)
    setSaved("")
    window.setTimeout(() => {
      setPending(false)
      setSaved(`Shipping to ${String(values.firstName)} in ${String(values.city)}. Next: delivery options.`)
    }, 1200)
  }

  return (
    <Form className="w-full max-w-xl" onFormSubmit={submit}>
      <FormFieldset disabled={pending} className="gap-6">
        <FormFieldset>
          <FormLegend>Contact</FormLegend>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField name="email">
              <FormLabel>Email</FormLabel>
              <Input type="email" required autoComplete="email" />
              <FormMessage match="valueMissing">We need it for the receipt.</FormMessage>
              <FormMessage match="typeMismatch">Check the email address.</FormMessage>
            </FormField>
            <FormField name="phone">
              <FormLabel>Phone (optional)</FormLabel>
              <Input type="tel" autoComplete="tel" />
            </FormField>
          </div>
        </FormFieldset>

        <FormFieldset>
          <FormLegend>Shipping address</FormLegend>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField name="firstName">
              <FormLabel>First name</FormLabel>
              <Input required autoComplete="shipping given-name" />
              <FormMessage match="valueMissing">Enter a first name.</FormMessage>
            </FormField>
            <FormField name="lastName">
              <FormLabel>Last name</FormLabel>
              <Input required autoComplete="shipping family-name" />
              <FormMessage match="valueMissing">Enter a last name.</FormMessage>
            </FormField>
            <FormField name="street" className="sm:col-span-2">
              <FormLabel>Street and number</FormLabel>
              <Input required autoComplete="shipping address-line1" />
              <FormMessage match="valueMissing">Enter the street and house number.</FormMessage>
            </FormField>
            <FormField name="city">
              <FormLabel>City</FormLabel>
              <Input required autoComplete="shipping address-level2" />
              <FormMessage match="valueMissing">Enter a city.</FormMessage>
            </FormField>
            <FormField name="postcode">
              <FormLabel>Postcode</FormLabel>
              <Input required autoComplete="shipping postal-code" pattern="[A-Za-z0-9 \-]{3,10}" />
              <FormMessage match="valueMissing">Enter a postcode.</FormMessage>
              <FormMessage match="patternMismatch">Use 3 to 10 letters, numbers or spaces.</FormMessage>
            </FormField>
            <FormField name="country" className="sm:col-span-2">
              <FormLabel>Country</FormLabel>
              <Select items={COUNTRIES} defaultValue="US">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>
        </FormFieldset>

        <FormActions>
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {pending ? "Saving…" : "Continue to delivery"}
          </Button>
          <p role="status" aria-live="polite" className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {saved ? <Check className="size-4" aria-hidden /> : null}
            {saved}
          </p>
        </FormActions>
      </FormFieldset>
    </Form>
  )
}
