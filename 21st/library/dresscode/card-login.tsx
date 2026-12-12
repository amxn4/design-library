"use client"

// A sign-in card. CardAction holds the "Sign up" link in the header's corner, the form fields sit in
// CardContent and the two ways in sit in CardFooter, stacked full width. The form checks itself on submit,
// ties each error to its field with aria-describedby, and shows a spinner while it signs in.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"

export default function CardLoginExample() {
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({})
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle")

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get("email") ?? "")
    const password = String(data.get("password") ?? "")
    const next = {
      email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter the email you signed up with.",
      password: password.length >= 8 ? undefined : "Passwords are at least 8 characters.",
    }
    setErrors(next)
    if (next.email || next.password) return
    setState("busy")
    window.setTimeout(() => setState("done"), 1200)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in to Northwind</CardTitle>
        <CardDescription>Use your work email.</CardDescription>
        <CardAction>
          <Button variant="link" className="h-auto px-0" nativeButton={false} render={<a href="#sign-up" />}>
            Sign up
          </Button>
        </CardAction>
      </CardHeader>
      <form onSubmit={submit} noValidate className="contents">
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="card-login-email">Email</Label>
            <Input
              id="card-login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "card-login-email-error" : undefined}
            />
            {errors.email ? (
              <p id="card-login-email-error" className="text-xs text-destructive">
                {errors.email}
              </p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="card-login-password">Password</Label>
              <a href="#forgot" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                Forgot password?
              </a>
            </div>
            <Input
              id="card-login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "card-login-password-error" : undefined}
            />
            {errors.password ? (
              <p id="card-login-password-error" className="text-xs text-destructive">
                {errors.password}
              </p>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full" disabled={state === "busy"}>
            {state === "busy" ? <Spinner data-icon="inline-start" /> : null}
            {state === "busy" ? "Signing in…" : "Sign in"}
          </Button>
          <Button type="button" variant="outline" className="w-full">
            Email me a sign-in link
          </Button>
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
            {state === "done" ? "Signed in. Taking you to your dashboard…" : ""}
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
