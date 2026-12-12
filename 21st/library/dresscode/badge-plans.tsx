"use client"

// Labels on a plan picker. "Most popular" and "Current plan" are badges inside the radio cards, so they are
// read with the plan's name; the yearly switch carries a "2 months free" badge whose text is true for the
// prices shown (yearly is ten times monthly).
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

const PLANS = [
  { id: "starter", name: "Starter", monthly: 0, note: "1 project, community support" },
  { id: "pro", name: "Pro", monthly: 12, note: "Unlimited projects, email support", popular: true },
  { id: "team", name: "Team", monthly: 29, note: "Shared workspace, roles, audit log" },
]
const CURRENT = "starter"

export default function BadgePlansExample() {
  const [yearly, setYearly] = React.useState(true)
  const [plan, setPlan] = React.useState("pro")
  const price = (m: number) => (m === 0 ? "Free" : yearly ? `$${m * 10}/yr` : `$${m}/mo`)

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex items-center gap-2">
        <Switch id="badge-plans-yearly" checked={yearly} onCheckedChange={setYearly} />
        <Label htmlFor="badge-plans-yearly">Bill yearly</Label>
        <Badge variant="outline">2 months free</Badge>
      </div>
      <RadioGroup value={plan} onValueChange={(v) => setPlan(v as string)} aria-label="Plan" className="gap-2">
        {PLANS.map((p) => (
          <Label
            key={p.id}
            htmlFor={`badge-plans-${p.id}`}
            className="flex items-start gap-3 rounded-lg border p-3 font-normal has-data-checked:border-primary has-data-checked:bg-primary/5"
          >
            <RadioGroupItem id={`badge-plans-${p.id}`} value={p.id} className="mt-0.5" />
            <span className="grid flex-1 gap-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium">{p.name}</span>
                {p.popular ? <Badge>Most popular</Badge> : null}
                {p.id === CURRENT ? <Badge variant="outline">Current plan</Badge> : null}
              </span>
              <span className="text-sm text-muted-foreground">{p.note}</span>
            </span>
            <span className="font-medium tabular-nums">{price(p.monthly)}</span>
          </Label>
        ))}
      </RadioGroup>
      <Button disabled={plan === CURRENT}>{plan === CURRENT ? "This is your plan" : `Switch to ${PLANS.find((p) => p.id === plan)?.name}`}</Button>
    </div>
  )
}
