"use client"

// Three kinds of field on one settings page. The workspace name is editable. The workspace ID is readOnly:
// it can be focused, selected and copied, and it is sent with the form. The billing email is disabled:
// skipped by Tab, not sent with the form, and its hint says who can change it.
import * as React from "react"
import { Check, Copy, Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

const WORKSPACE_ID = "ws_7Hq2Lr9KfX3m"

export default function InputReadOnlyExample() {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(t)
  }, [copied])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Workspace</CardTitle>
        <CardDescription>Settings for everyone in Northwind Studio.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="input-ro-name">Workspace name</FieldLabel>
            <Input id="input-ro-name" name="name" defaultValue="Northwind Studio" />
          </Field>
          <Field>
            <FieldLabel htmlFor="input-ro-id">Workspace ID</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="input-ro-id"
                name="workspaceId"
                readOnly
                value={WORKSPACE_ID}
                onFocus={(e) => e.currentTarget.select()}
                aria-describedby="input-ro-id-hint"
                className="font-mono text-sm"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="Copy workspace ID"
                  onClick={() => {
                    navigator.clipboard?.writeText(WORKSPACE_ID).catch(() => {})
                    setCopied(true)
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription id="input-ro-id-hint">Read-only. Use it when you call the API or write to support.</FieldDescription>
            <span role="status" aria-live="polite" className="sr-only">
              {copied ? "Workspace ID copied" : ""}
            </span>
          </Field>
          <Field data-disabled>
            <FieldLabel htmlFor="input-ro-billing">Billing email</FieldLabel>
            <InputGroup>
              <InputGroupInput id="input-ro-billing" name="billingEmail" type="email" disabled defaultValue="finance@northwind.studio" aria-describedby="input-ro-billing-hint" />
              <InputGroupAddon align="inline-end">
                <Lock aria-hidden />
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription id="input-ro-billing-hint">Managed by your company&apos;s single sign-on. Ask an owner to change it.</FieldDescription>
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>Save</Button>
      </CardFooter>
    </Card>
  )
}
