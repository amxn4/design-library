"use client"

// A pricing card that works out its own total. A seat stepper (a ButtonGroup with the count between its
// buttons) and a billing switch change the price above them, CardAction shows the yearly discount, and the
// call to action fills the footer. The price is a live region, so screen readers hear each new total.
import * as React from "react"
import { Check, Minus, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"

const PER_SEAT = 12
const FEATURES = ["Unlimited invoices and quotes", "Online card and bank payments", "Shared client list and templates", "Reminders for late payments"]

export default function CardPricingExample() {
  const [seats, setSeats] = React.useState(3)
  const [yearly, setYearly] = React.useState(true)
  const monthly = seats * PER_SEAT * (yearly ? 0.8 : 1)

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Team</CardTitle>
        <CardDescription>For studios billing together.</CardDescription>
        <CardAction>{yearly ? <Badge>20% off</Badge> : null}</CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <p aria-live="polite">
          <span className="font-heading text-4xl font-medium tabular-nums">${monthly.toFixed(monthly % 1 ? 2 : 0)}</span>
          <span className="text-muted-foreground"> a month{yearly ? `, billed $${(monthly * 12).toFixed(0)} yearly` : ""}</span>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ButtonGroup aria-label="Seats">
            <Button variant="outline" size="icon" aria-label="Remove a seat" disabled={seats <= 1} onClick={() => setSeats((s) => s - 1)}>
              <Minus />
            </Button>
            <ButtonGroupText className="w-20 justify-center tabular-nums">
              {seats} {seats === 1 ? "seat" : "seats"}
            </ButtonGroupText>
            <Button variant="outline" size="icon" aria-label="Add a seat" disabled={seats >= 20} onClick={() => setSeats((s) => s + 1)}>
              <Plus />
            </Button>
          </ButtonGroup>
          <div className="flex items-center gap-2">
            <Switch id="card-pricing-yearly" checked={yearly} onCheckedChange={setYearly} />
            <Label htmlFor="card-pricing-yearly">Pay yearly</Label>
          </div>
        </div>
        <Separator />
        <ul className="grid gap-2">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Start a 14-day trial</Button>
      </CardFooter>
    </Card>
  )
}
