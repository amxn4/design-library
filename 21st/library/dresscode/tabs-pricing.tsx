"use client"

// Monthly and yearly prices as two tabs inside a pricing card. Each panel is its own set of prices and notes,
// so tabs fit (if only one number changed, a ToggleGroup would be lighter). The yearly trigger carries a
// "Save 20%" badge, the plans are a RadioGroup of choice cards, and the plan you pick stays picked when you
// switch billing because both panels read the same state.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const PLANS = [
  { id: "solo", name: "Solo", monthly: 12, yearly: 115, note: "One person, unlimited clients" },
  { id: "team", name: "Team", monthly: 29, yearly: 278, note: "Up to 10 people, shared templates" },
]
type Billing = "monthly" | "yearly"

export default function TabsPricingExample() {
  const [plan, setPlan] = React.useState("team")
  const [billing, setBilling] = React.useState<Billing>("yearly")
  const picked = PLANS.find((p) => p.id === plan) ?? PLANS[0]

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Choose a plan</CardTitle>
        <CardDescription>Every plan has unlimited invoices and online payments.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={billing} onValueChange={(v) => setBilling(v as Billing)}>
          <TabsList className="w-full">
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">
              Yearly
              <Badge variant="secondary" className="h-4 px-1.5">
                Save 20%
              </Badge>
            </TabsTrigger>
          </TabsList>
          {(["monthly", "yearly"] as const).map((period) => (
            <TabsContent key={period} value={period} className="grid gap-3 pt-2">
              <RadioGroup value={plan} onValueChange={(v) => setPlan(v as string)} aria-label={`Plans, billed ${period}`}>
                {PLANS.map((p) => (
                  <FieldLabel key={p.id} htmlFor={`tabs-pricing-${period}-${p.id}`}>
                    <Field orientation="horizontal">
                      <RadioGroupItem value={p.id} id={`tabs-pricing-${period}-${p.id}`} />
                      <FieldContent>
                        <FieldTitle>{p.name}</FieldTitle>
                        <FieldDescription className="text-xs">{p.note}</FieldDescription>
                      </FieldContent>
                      <span className="text-right">
                        <span className="block font-heading text-lg font-medium tabular-nums">${period === "monthly" ? p.monthly : p.yearly}</span>
                        <span className="block text-xs text-muted-foreground">{period === "monthly" ? "a month" : "a year"}</span>
                      </span>
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              <p className="text-xs text-muted-foreground">
                {period === "monthly" ? "Billed every month. Cancel any time." : "Billed once a year, 20% less than paying monthly."}
              </p>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
      <CardFooter>
        <Button className="w-full">
          Start {picked.name} at ${billing === "monthly" ? `${picked.monthly} a month` : `${picked.yearly} a year`}
        </Button>
      </CardFooter>
    </Card>
  )
}
