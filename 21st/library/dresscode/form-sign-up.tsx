"use client"

// A sign-up form checked by the browser's own rules: required, type="email", minLength and pattern, with no
// schema library. Each FormMessage has a match, so every rule gets its own words instead of the browser's.
// Nothing shows until the first submit; after that each field re-checks as you type. The first field that
// fails gets focus, and onFormSubmit only runs when all of them pass.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormActions,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

export default function FormSignUpExample() {
  const [done, setDone] = React.useState<string | null>(null)

  if (done) {
    return (
      <div className="grid w-full max-w-sm gap-3 rounded-xl border p-6" role="status">
        <p className="font-heading text-lg font-medium">Check your inbox</p>
        <p className="text-sm text-muted-foreground">We sent a link to {done}. It works for 24 hours.</p>
        <Button variant="outline" className="w-fit" onClick={() => setDone(null)}>
          Start over
        </Button>
      </div>
    )
  }

  return (
    <Form className="w-full max-w-sm gap-5" onFormSubmit={(values) => setDone(String(values.email))}>
      <div className="grid gap-1">
        <h2 className="font-heading text-lg font-medium">Create your account</h2>
        <p className="text-sm text-muted-foreground">Free for 14 days. No card needed.</p>
      </div>

      <FormField name="name">
        <FormLabel>Full name</FormLabel>
        <Input required autoComplete="name" />
        <FormMessage match="valueMissing">Enter your name.</FormMessage>
      </FormField>

      <FormField name="email">
        <FormLabel>Work email</FormLabel>
        <Input type="email" required autoComplete="email" placeholder="you@company.com" />
        <FormMessage match="valueMissing">Enter your email.</FormMessage>
        <FormMessage match="typeMismatch">That doesn&apos;t look like an email address.</FormMessage>
      </FormField>

      <FormField name="password">
        <FormLabel>Password</FormLabel>
        <Input type="password" required minLength={8} pattern=".*[0-9].*" autoComplete="new-password" />
        <FormDescription>At least 8 characters, with a number.</FormDescription>
        <FormMessage match="valueMissing">Choose a password.</FormMessage>
        <FormMessage match="tooShort">Use at least 8 characters.</FormMessage>
        <FormMessage match="patternMismatch">Add at least one number.</FormMessage>
      </FormField>

      <FormField name="terms">
        <FormItem>
          <Checkbox required />
          <FormLabel>I agree to the Terms and the Privacy Policy</FormLabel>
        </FormItem>
        <FormMessage match="valueMissing">You need to agree before you can sign up.</FormMessage>
      </FormField>

      <FormActions>
        <Button type="submit" className="w-full">
          Create account
        </Button>
      </FormActions>
    </Form>
  )
}
