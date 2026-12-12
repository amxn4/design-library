"use client"

// A shop's checkout settings, one section per accordion item, with form fields inside. Each trigger shows a
// one-line summary of its section's current state under the title, worked out from the same state the fields
// edit, so you can read every setting without opening anything. multiple lets you edit two side by side.
import * as React from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

const METHODS = [
  { id: "cards", label: "Cards" },
  { id: "bank", label: "Bank transfer" },
  { id: "later", label: "Pay in 3 installments" },
]

function Summary({ title, summary }: { title: string; summary: string }) {
  return (
    <span className="grid gap-0.5">
      <span>{title}</span>
      <span className="font-normal text-muted-foreground">{summary}</span>
    </span>
  )
}

export default function AccordionSettingsExample() {
  const [threshold, setThreshold] = React.useState("75")
  const [express, setExpress] = React.useState(true)
  const [methods, setMethods] = React.useState<string[]>(["cards", "bank"])
  const [tax, setTax] = React.useState("included")
  const [copyMe, setCopyMe] = React.useState(false)

  const shipping = `${Number(threshold) > 0 ? `Free over $${threshold}` : "Never free"}, express ${express ? "on" : "off"}`
  const payments = methods.length ? METHODS.filter((m) => methods.includes(m.id)).map((m) => m.label).join(", ") : "No payment method: checkout is closed"
  const taxes = tax === "included" ? "Prices include tax" : "Tax added at checkout"
  const emails = copyMe ? "To the customer, with a copy to you" : "To the customer only"

  return (
    <div className="w-full max-w-xl rounded-xl border px-4">
      <Accordion multiple defaultValue={["shipping"]}>
        <AccordionItem value="shipping">
          <AccordionTrigger>
            <Summary title="Shipping" summary={shipping} />
          </AccordionTrigger>
          <AccordionContent className="grid gap-4 pt-1">
            <div className="grid gap-2">
              <Label htmlFor="accordion-settings-threshold">Free shipping on orders over ($)</Label>
              <Input
                id="accordion-settings-threshold"
                type="number"
                min={0}
                inputMode="numeric"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="max-w-32"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="accordion-settings-express">Offer next-day express</Label>
              <Switch id="accordion-settings-express" checked={express} onCheckedChange={setExpress} />
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="payments">
          <AccordionTrigger>
            <Summary title="Payment methods" summary={payments} />
          </AccordionTrigger>
          <AccordionContent className="grid gap-3 pt-1">
            {METHODS.map((m) => (
              <div key={m.id} className="flex items-center gap-2">
                <Checkbox
                  id={`accordion-settings-${m.id}`}
                  checked={methods.includes(m.id)}
                  onCheckedChange={(on) => setMethods((v) => (on ? [...v, m.id] : v.filter((x) => x !== m.id)))}
                />
                <Label htmlFor={`accordion-settings-${m.id}`} className="font-normal">
                  {m.label}
                </Label>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="taxes">
          <AccordionTrigger>
            <Summary title="Taxes" summary={taxes} />
          </AccordionTrigger>
          <AccordionContent className="pt-1">
            <RadioGroup value={tax} onValueChange={(v) => setTax(v as string)} aria-label="How prices show tax">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="included" id="accordion-settings-tax-in" />
                <Label htmlFor="accordion-settings-tax-in" className="font-normal">
                  Prices include tax
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="added" id="accordion-settings-tax-add" />
                <Label htmlFor="accordion-settings-tax-add" className="font-normal">
                  Add tax at checkout
                </Label>
              </div>
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="emails">
          <AccordionTrigger>
            <Summary title="Order emails" summary={emails} />
          </AccordionTrigger>
          <AccordionContent className="pt-1">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="accordion-settings-copy">Send me a copy of each order email</Label>
              <Switch id="accordion-settings-copy" checked={copyMe} onCheckedChange={setCopyMe} />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
