"use client"

// An error summary above a form. Submitting with mistakes shows a destructive Alert that lists them, each
// a link that moves focus to its field; the alert takes focus itself, and since the stock Alert has
// role="alert", screen readers read it as it appears. Each field also gets aria-invalid and its own message.
import * as React from "react"
import { CircleAlert } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Values = { name: string; email: string; company: string }
const FIELDS: { id: keyof Values; label: string; type: string; check: (v: string) => string | null }[] = [
  { id: "name", label: "Full name", type: "text", check: (v) => (v.trim() ? null : "Enter your full name") },
  { id: "email", label: "Work email", type: "email", check: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : "Enter an email like name@company.com") },
  { id: "company", label: "Company", type: "text", check: (v) => (v.trim().length >= 2 ? null : "Enter your company's name") },
]

export default function AlertFormErrorsExample() {
  const [values, setValues] = React.useState<Values>({ name: "", email: "dana@", company: "" })
  const [errors, setErrors] = React.useState<Partial<Record<keyof Values, string>>>({})
  const [sent, setSent] = React.useState(false)
  const summaryRef = React.useRef<HTMLDivElement>(null)
  const list = FIELDS.filter((f) => errors[f.id])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next = Object.fromEntries(FIELDS.map((f) => [f.id, f.check(values[f.id])]).filter(([, m]) => m))
    setErrors(next)
    setSent(Object.keys(next).length === 0)
    if (Object.keys(next).length) requestAnimationFrame(() => summaryRef.current?.focus())
  }

  return (
    <form noValidate onSubmit={submit} className="grid w-full max-w-sm gap-4">
      {list.length ? (
        <Alert variant="destructive" ref={summaryRef} tabIndex={-1} className="outline-none focus-visible:ring-3 focus-visible:ring-destructive/30">
          <CircleAlert />
          <AlertTitle>{list.length === 1 ? "1 thing to fix" : `${list.length} things to fix`} before you continue</AlertTitle>
          <AlertDescription>
            <ul className="mt-1 grid list-disc gap-0.5 pl-4">
              {list.map((f) => (
                <li key={f.id}>
                  <a
                    href={`#alert-form-${f.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      document.getElementById(`alert-form-${f.id}`)?.focus()
                    }}
                  >
                    {errors[f.id]}
                  </a>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      {sent ? (
        <Alert>
          <AlertTitle>Request sent</AlertTitle>
          <AlertDescription>We&apos;ll email {values.email} within one working day.</AlertDescription>
        </Alert>
      ) : null}

      {FIELDS.map((f) => (
        <div key={f.id} className="grid gap-1.5">
          <Label htmlFor={`alert-form-${f.id}`}>{f.label}</Label>
          <Input
            id={`alert-form-${f.id}`}
            type={f.type}
            value={values[f.id]}
            aria-invalid={errors[f.id] ? true : undefined}
            aria-describedby={errors[f.id] ? `alert-form-${f.id}-error` : undefined}
            onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
          />
          {errors[f.id] ? (
            <p id={`alert-form-${f.id}-error`} className="text-sm text-destructive">
              {errors[f.id]}
            </p>
          ) : null}
        </div>
      ))}
      <Button type="submit">Request a demo</Button>
    </form>
  )
}
