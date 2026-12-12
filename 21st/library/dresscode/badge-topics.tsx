"use client"

// Badges as toggle buttons: an onboarding step that asks for up to three topics. render={<button />} makes
// each badge a real button with aria-pressed, so Tab reaches it and Space or Enter toggles it. Picked
// topics turn solid and get a check; once three are picked the rest are disabled, and a live region
// says how many are left.
import * as React from "react"
import { Check } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const TOPICS = ["Design systems", "React", "Accessibility", "Performance", "Testing", "CSS", "TypeScript", "Animation", "Career"]
const MAX = 3

export default function BadgeTopicsExample() {
  const [picked, setPicked] = React.useState<string[]>(["React"])
  const full = picked.length >= MAX

  function toggle(t: string) {
    setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : p.length < MAX ? [...p, t] : p))
  }

  return (
    <div className="grid w-full max-w-md gap-4 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="grid gap-1">
        <h2 id="badge-topics-title" className="font-medium">
          What do you want to read about?
        </h2>
        <p className="text-sm text-muted-foreground">Pick up to {MAX}. You can change them later in Settings.</p>
      </div>
      <div role="group" aria-labelledby="badge-topics-title" className="flex flex-wrap gap-2">
        {TOPICS.map((t) => {
          const on = picked.includes(t)
          return (
            <Badge
              key={t}
              variant={on ? "default" : "outline"}
              render={<button type="button" aria-pressed={on} disabled={!on && full} onClick={() => toggle(t)} />}
              className="h-7 cursor-pointer px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50 aria-[pressed=false]:hover:bg-muted"
            >
              {on ? <Check data-icon="inline-start" /> : null}
              {t}
            </Badge>
          )
        })}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {full ? "That's three. Unpick one to change." : `${MAX - picked.length} more to pick`}
        </p>
        <Button disabled={picked.length === 0}>Continue</Button>
      </div>
    </div>
  )
}
