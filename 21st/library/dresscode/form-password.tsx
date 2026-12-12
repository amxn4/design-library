"use client"

// Rules that compare fields. validate gets every value in the form as its second argument, so "Confirm"
// can check that it matches "New password", and "New password" that it differs from the current one. A
// field only re-checks itself, so when the new password changes, actionsRef.validate("confirm") checks the
// confirmation again (once it has been typed).
import * as React from "react"
import type { Form as BaseForm } from "@base-ui/react/form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormActions, FormDescription, FormField, FormLabel, FormMessage } from "@/components/ui/form"

export default function FormPasswordExample() {
  const actions = React.useRef<BaseForm.Actions>(null)
  const confirmTyped = React.useRef(false)
  const [done, setDone] = React.useState(false)

  return (
    <Form
      actionsRef={actions}
      className="w-full max-w-sm gap-5"
      onFormSubmit={() => setDone(true)}
      onChange={() => setDone(false)}
    >
      <div className="grid gap-1">
        <h2 className="font-heading text-lg font-medium">Change password</h2>
        <p className="text-sm text-muted-foreground">You&apos;ll stay signed in on this device.</p>
      </div>

      <FormField name="current">
        <FormLabel>Current password</FormLabel>
        <Input type="password" required autoComplete="current-password" />
        <FormMessage match="valueMissing">Enter your current password.</FormMessage>
      </FormField>

      <FormField
        name="next"
        validate={(value, values) => (value && value === values.current ? "Choose a password you haven't used here." : null)}
      >
        <FormLabel>New password</FormLabel>
        <Input
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          onChange={() => {
            if (confirmTyped.current) actions.current?.validate("confirm")
          }}
        />
        <FormDescription>At least 10 characters.</FormDescription>
        <FormMessage match="valueMissing">Choose a new password.</FormMessage>
        <FormMessage match="tooShort">Use at least 10 characters.</FormMessage>
        <FormMessage match="customError" />
      </FormField>

      <FormField name="confirm" validate={(value, values) => (value !== values.next ? "This doesn't match the new password." : null)}>
        <FormLabel>Confirm new password</FormLabel>
        <Input
          type="password"
          required
          autoComplete="new-password"
          onChange={() => {
            confirmTyped.current = true
          }}
        />
        <FormMessage match="valueMissing">Type the new password again.</FormMessage>
        <FormMessage match="customError" />
      </FormField>

      <FormActions>
        <Button type="submit">Update password</Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {done ? "Password updated." : ""}
        </p>
      </FormActions>
    </Form>
  )
}
