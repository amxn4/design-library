"use client"

// A one-page checkout in three steps. The accordion is controlled: Continue checks the step, closes it,
// opens the next and moves focus to the next step's trigger. Steps you haven't reached are disabled items,
// and a finished step shows a check and what you chose in its trigger, so you can reopen it to change it.
import * as React from "react"
import { Check } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

const STEPS = ["contact", "delivery", "review"] as const
type Step = (typeof STEPS)[number]
const DELIVERY = {
  standard: { label: "Standard, 3 to 5 working days", price: 0 },
  express: { label: "Express, next working day", price: 14.95 },
}
type Delivery = keyof typeof DELIVERY
const SUBTOTAL = 148

function StepTitle({ n, title, done, summary }: { n: number; title: string; done: boolean; summary?: string }) {
  return (
    <span className="flex min-w-0 flex-1 items-start gap-3">
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums",
          done && "border-primary bg-primary text-primary-foreground"
        )}
      >
        {done ? <Check className="size-3" aria-label="Done" role="img" /> : n}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span>{title}</span>
        {done && summary ? <span className="truncate font-normal text-muted-foreground">{summary}</span> : null}
      </span>
    </span>
  )
}

export default function AccordionCheckoutExample() {
  const [open, setOpen] = React.useState<Step | "">("contact")
  const [reached, setReached] = React.useState(0)
  const [email, setEmail] = React.useState("")
  const [emailError, setEmailError] = React.useState(false)
  const [delivery, setDelivery] = React.useState<Delivery>("standard")
  const [placed, setPlaced] = React.useState(false)
  const triggers = React.useRef<Partial<Record<Step, HTMLButtonElement | null>>>({})

  function next(from: Step) {
    const i = STEPS.indexOf(from)
    const to = STEPS[i + 1]
    setReached((r) => Math.max(r, i + 1))
    setOpen(to)
    // The next trigger is enabled after this render; focus it then.
    window.requestAnimationFrame(() => triggers.current[to]?.focus())
  }

  const total = SUBTOTAL + DELIVERY[delivery].price

  return (
    <div className="w-full max-w-md rounded-xl border px-4">
      <Accordion value={open ? [open] : []} onValueChange={(v) => setOpen((v[0] as Step) ?? "")}>
        <AccordionItem value="contact" disabled={placed}>
          <AccordionTrigger className="disabled:opacity-50" ref={(el) => void (triggers.current.contact = el)}>
            <StepTitle n={1} title="Contact" done={reached > 0} summary={email} />
          </AccordionTrigger>
          <AccordionContent>
            <form
              className="grid gap-2 pl-8"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                const ok = /^\S+@\S+\.\S+$/.test(email)
                setEmailError(!ok)
                if (ok) next("contact")
              }}
            >
              <Label htmlFor="accordion-checkout-email">Email for the receipt</Label>
              <Input
                id="accordion-checkout-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={emailError || undefined}
                aria-describedby={emailError ? "accordion-checkout-email-error" : undefined}
              />
              {emailError ? (
                <p id="accordion-checkout-email-error" className="text-xs text-destructive">
                  Enter an email like name@example.com.
                </p>
              ) : null}
              <Button type="submit" className="mt-1 justify-self-start">
                Continue
              </Button>
            </form>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="delivery" disabled={reached < 1 || placed}>
          <AccordionTrigger className="disabled:opacity-50" ref={(el) => void (triggers.current.delivery = el)}>
            <StepTitle n={2} title="Delivery" done={reached > 1} summary={DELIVERY[delivery].label} />
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid gap-3 pl-8">
              <RadioGroup value={delivery} onValueChange={(v) => setDelivery(v as Delivery)} aria-label="Delivery speed">
                {(Object.keys(DELIVERY) as Delivery[]).map((d) => (
                  <div key={d} className="flex items-center gap-2">
                    <RadioGroupItem value={d} id={`accordion-checkout-${d}`} />
                    <Label htmlFor={`accordion-checkout-${d}`} className="flex-1 font-normal">
                      {DELIVERY[d].label}
                    </Label>
                    <span className="text-muted-foreground tabular-nums">{DELIVERY[d].price ? `$${DELIVERY[d].price}` : "Free"}</span>
                  </div>
                ))}
              </RadioGroup>
              <Button className="justify-self-start" onClick={() => next("delivery")}>
                Continue
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="review" disabled={reached < 2}>
          <AccordionTrigger className="disabled:opacity-50" ref={(el) => void (triggers.current.review = el)}>
            <StepTitle n={3} title="Review and pay" done={placed} summary={`Paid $${total.toFixed(2)}`} />
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid gap-3 pl-8">
              <dl className="grid grid-cols-[1fr_auto] gap-1 tabular-nums">
                <dt className="text-muted-foreground">2 items</dt>
                <dd>${SUBTOTAL.toFixed(2)}</dd>
                <dt className="text-muted-foreground">Delivery</dt>
                <dd>{DELIVERY[delivery].price ? `$${DELIVERY[delivery].price}` : "Free"}</dd>
                <dt className="font-medium">Total</dt>
                <dd className="font-medium">${total.toFixed(2)}</dd>
              </dl>
              <Button className="justify-self-start" disabled={placed} onClick={() => setPlaced(true)}>
                {placed ? "Order placed" : `Pay $${total.toFixed(2)}`}
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <p role="status" aria-live="polite" className="sr-only">
        {placed ? `Order placed. A receipt is on its way to ${email}.` : ""}
      </p>
    </div>
  )
}
