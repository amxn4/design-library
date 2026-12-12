"use client"

// A failed payment on a billing page. The destructive Alert says what happened, what happens next and what
// to do, with the buttons under it. Retry shows a spinner; the first try fails again and the alert says so,
// the second succeeds and the alert turns into a plain one with the receipt.
import * as React from "react"
import { CircleAlert, CircleCheck, CreditCard } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"

type State = "failed" | "retrying" | "failed-again" | "paid"

export default function AlertPaymentExample() {
  const [state, setState] = React.useState<State>("failed")
  const tries = React.useRef(0)

  function retry() {
    setState("retrying")
    tries.current += 1
    setTimeout(() => setState(tries.current === 1 ? "failed-again" : "paid"), 1200)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Billing</CardTitle>
        <CardDescription>Pro plan, $49.00 a month</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {state === "paid" ? (
          <Alert>
            <CircleCheck />
            <AlertTitle>Payment received</AlertTitle>
            <AlertDescription>
              $49.00 was charged to the Visa ending in 4242. <a href="#receipt">View receipt</a>
            </AlertDescription>
          </Alert>
        ) : (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>{state === "failed-again" ? "The card was declined again" : "Your payment didn't go through"}</AlertTitle>
            <AlertDescription>
              {state === "failed-again"
                ? "Your bank declined the charge. Try another card, or ask your bank to allow it."
                : "We couldn't charge $49.00 to the Visa ending in 4242 on Dec 1. We'll try again on Dec 4; your projects stay online until Dec 8."}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <div className="flex items-center gap-3">
            <CreditCard className="size-5 text-muted-foreground" />
            <div className="grid text-sm">
              <span className="font-medium">Visa ending in 4242</span>
              <span className="text-muted-foreground">Expires 08/27</span>
            </div>
          </div>
          <Button variant="outline" size="sm">
            Update card
          </Button>
        </div>

        {state !== "paid" ? (
          <Button onClick={retry} disabled={state === "retrying"}>
            {state === "retrying" ? <Spinner data-icon="inline-start" /> : null}
            {state === "retrying" ? "Charging $49.00" : "Retry payment"}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}
