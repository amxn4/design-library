"use client"

import { useState } from "react"
import {
  CheckIcon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
} from "@phosphor-icons/react"

import { StatValue } from "@/components/stats/stats"
import { Text } from "@/components/text/text"
import { Title } from "@/components/title/title"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"

const COPY = {
  name: "Ceramic pour-over set",
  note: "Handmade in Lisbon. Sent in 2 to 3 days.",
  price: 64,
  max: 6,
} as const

const SIZES = ["300 ml", "500 ml", "750 ml"] as const

export default function ButtonQuantityCart() {
  const [qty, setQty] = useState(1)
  const [size, setSize] = useState<(typeof SIZES)[number]>("500 ml")
  const [added, setAdded] = useState(false)

  const change = (n: number) => {
    setQty(Math.min(COPY.max, Math.max(1, n)))
    setAdded(false)
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-5 rounded-3xl border bg-card p-6 text-card-foreground">
      <div className="space-y-1">
        <Title render={<h2 />}>{COPY.name}</Title>
        <Text size="sm" className="text-muted-foreground">
          {COPY.note}
        </Text>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Size</p>
        <ButtonGroup aria-label="Size">
          {SIZES.map((s) => (
            <Button
              key={s}
              variant={size === s ? "secondary" : "outline"}
              aria-pressed={size === s}
              onClick={() => {
                setSize(s)
                setAdded(false)
              }}
            >
              {s}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <div className="flex items-center justify-between gap-3">
        <ButtonGroup>
          <Button
            variant="outline"
            size="icon"
            aria-label="Decrease"
            disabled={qty === 1}
            onClick={() => change(qty - 1)}
          >
            <MinusIcon />
          </Button>
          <ButtonGroupText
            className="min-w-10 justify-center tabular-nums"
            aria-live="polite"
          >
            {qty}
          </ButtonGroupText>
          <Button
            variant="outline"
            size="icon"
            aria-label="Increase"
            disabled={qty === COPY.max}
            onClick={() => change(qty + 1)}
          >
            <PlusIcon />
          </Button>
        </ButtonGroup>
        <StatValue className="text-xl font-semibold tracking-normal tabular-nums">
          ${COPY.price * qty}
        </StatValue>
      </div>
      <Button
        size="lg"
        className="w-full text-base"
        onClick={() => setAdded(true)}
      >
        {added ? (
          <CheckIcon data-icon="inline-start" />
        ) : (
          <ShoppingCartIcon data-icon="inline-start" />
        )}
        {added ? `Added ${qty} to cart` : "Add to cart"}
      </Button>
    </div>
  )
}
