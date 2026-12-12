"use client"

// One billing page, four kinds of toast, each where it belongs: success when the invoice email saves, info
// when an export starts in the background, warning before a downgrade that costs seats, error when the card
// can't be removed. toast.success, info, warning and error only change the icon; the description says what
// happens next.
import * as React from "react"
import { ArrowDownToLine, CreditCard, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

export default function ToastTypesExample() {
  const [email, setEmail] = React.useState("billing@northwind.studio")

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Billing</CardTitle>
        <CardDescription>Northwind Studio, Team plan with 5 seats.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            toast.success("Invoice email saved", { description: `The next invoice, on Jan 1, goes to ${email}.` })
          }}
        >
          <Label htmlFor="toast-types-email">Send invoices to</Label>
          <div className="flex gap-2">
            <Input id="toast-types-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Save</Button>
          </div>
        </form>
        <Separator />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => toast.info("Export started", { description: "We'll email a CSV of 2026's invoices when it's ready, usually within a minute." })}
          >
            <ArrowDownToLine data-icon="inline-start" />
            Export invoices
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.warning("Starter has 3 seats", { description: "You have 5 members. Pick 2 to remove before you switch on Jan 1." })
            }
          >
            <CreditCard data-icon="inline-start" />
            Switch to Starter
          </Button>
          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() =>
              toast.error("Couldn't remove Visa ending 4242", { description: "It pays for your subscription. Add another card first." })
            }
          >
            <Trash2 data-icon="inline-start" />
            Remove card
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
