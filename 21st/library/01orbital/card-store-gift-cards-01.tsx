"use client"

import { useState, type SubmitEvent } from "react"
import { GiftIcon } from "@phosphor-icons/react"

import { StatLabel, StatValue } from "@/components/stats/stats"
import { Title } from "@/components/title/title"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const COPY = {
  title: "Gift cards & credit",
  description: "Your balance applies automatically at checkout.",
  balance: "Available balance",
  redeemLabel: "Redeem a code",
  placeholder: "XXXX-XXXX-XXXX",
  redeem: "Redeem",
  invalid: "That code does not look right. Check it and try again.",
  recent: "Recent activity",
} as const

const ACTIVITY = [
  {
    id: 1,
    label: "Birthday gift card from Sam",
    amount: "+$50.00",
    date: "Nov 2",
  },
  { id: 2, label: "Order #47990", amount: "-$48.00", date: "Oct 29" },
  { id: 3, label: "Refund, order #46880", amount: "+$36.00", date: "Oct 3" },
] as const

const CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/

export default function StoreGiftCards01() {
  const [code, setCode] = useState("")
  const [balance, setBalance] = useState(38)
  const [error, setError] = useState(false)

  const redeem = (e: SubmitEvent) => {
    e.preventDefault()
    if (CODE.test(code.trim().toUpperCase())) {
      setBalance((b) => b + 25)
      setCode("")
      setError(false)
    } else setError(true)
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle className="text-lg">{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
          <GiftIcon className="size-8" />
          <div>
            <StatLabel className="text-muted-foreground">
              {COPY.balance}
            </StatLabel>
            <StatValue className="text-2xl font-medium tracking-normal tabular-nums">
              ${balance.toFixed(2)}
            </StatValue>
          </div>
        </div>
        <form onSubmit={redeem} className="flex flex-col gap-2">
          <label htmlFor="gc-code" className="font-medium">
            {COPY.redeemLabel}
          </label>
          <div className="flex gap-2">
            <Input
              id="gc-code"
              value={code}
              placeholder={COPY.placeholder}
              aria-invalid={error}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button type="submit">{COPY.redeem}</Button>
          </div>
          {error && (
            <p role="alert" className="text-destructive">
              {COPY.invalid}
            </p>
          )}
        </form>
        <div className="flex flex-col gap-2">
          <Title render={<h3 />}>{COPY.recent}</Title>
          <ul className="flex flex-col divide-y">
            {ACTIVITY.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2">
                <span className="flex-1">{a.label}</span>
                <span className="text-muted-foreground">{a.date}</span>
                <span className="w-20 text-right tabular-nums">{a.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
