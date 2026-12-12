"use client"

// Setting a new password. A button in the input group shows or hides it (aria-pressed, and a label that
// says what it will do); a four-step meter and a checklist of rules update as you type. The rules are
// tied to the input with aria-describedby, and the strength word is announced politely.
import * as React from "react"
import { Check, Eye, EyeOff, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

const RULES = [
  { label: "At least 12 characters", test: (p: string) => p.length >= 12 },
  { label: "Upper and lower case letters", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: "A number", test: (p: string) => /\d/.test(p) },
  { label: "A symbol, like ! or #", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]
const WORDS = ["Too weak", "Weak", "Fair", "Good", "Strong"]

export default function InputPasswordExample() {
  const [password, setPassword] = React.useState("")
  const [visible, setVisible] = React.useState(false)
  const passed = RULES.filter((r) => r.test(password)).length
  const score = password ? passed : 0

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>You&apos;ll stay signed in on this device; other sessions sign out.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Field>
          <FieldLabel htmlFor="input-password-new">New password</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="input-password-new"
              type={visible ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="input-password-strength input-password-rules"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
                {visible ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <div className="grid gap-1.5">
          <div className="grid grid-cols-4 gap-1" aria-hidden>
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={cn("h-1 rounded-full bg-muted transition-colors", i <= score && (score <= 1 ? "bg-destructive" : "bg-primary"))} />
            ))}
          </div>
          <p id="input-password-strength" role="status" aria-live="polite" className="text-xs text-muted-foreground">
            {password ? `Strength: ${WORDS[score]}` : "Strength shows as you type."}
          </p>
        </div>
        <ul id="input-password-rules" className="grid gap-1 text-sm">
          {RULES.map((r) => {
            const ok = r.test(password)
            return (
              <li key={r.label} className={cn("flex items-center gap-2", ok ? "text-foreground" : "text-muted-foreground")}>
                {ok ? <Check className="size-4 text-primary" aria-hidden /> : <X className="size-4" aria-hidden />}
                {r.label}
                <span className="sr-only">{ok ? "(done)" : "(missing)"}</span>
              </li>
            )
          })}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={passed < RULES.length}>
          Update password
        </Button>
      </CardFooter>
    </Card>
  )
}
