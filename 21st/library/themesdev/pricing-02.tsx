"use client"

import { useId, useState } from "react"
import { ArrowRight, Check, Star, Users } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type LinkRef = { label: string; href: string }

/** A per-person price that applies from `from` people up. */
export type Band = { from: number; price: number }

/**
 * The `plan` content model, priced by headcount: the monthly price is the band's per-person price times the
 * number of people. A plan with `minPeople` shows `unavailable` below that count.
 */
export type Plan = {
  name: string
  bands: Band[]
  period: string
  line: string
  lead?: string
  features: string[]
  action: LinkRef
  minPeople?: number
  unavailable?: string
  featured?: boolean
  badge?: string
}

export type Proof = { value: string; label: string }

export type PricingDesksideProps = {
  kicker: string
  title: string
  body: string
  /** The sentence around the number input: before and after the figure. */
  inputBefore: string
  inputAfter: string
  people: number
  minPeople: number
  maxPeople: number
  plans: Plan[]
  proof: Proof[]
  terms: string
}

export const pricingDesksideDefaults: PricingDesksideProps = {
  kicker: "Pricing",
  title: "IT support, priced per person",
  body: "Deskside runs the laptops, accounts and security of offices from 5 to 250 people across Flanders and Brussels. Tell us how many people you have and see the price you would pay.",
  inputBefore: "We look after",
  inputAfter: "people",
  people: 40,
  minPeople: 5,
  maxPeople: 250,
  plans: [
    {
      name: "Essentials",
      bands: [
        { from: 1, price: 18 },
        { from: 50, price: 16 },
        { from: 150, price: 14 },
      ],
      period: "a month",
      line: "A helpdesk and patched machines for teams that mostly look after themselves.",
      features: [
        "Helpdesk on weekdays, 8:00 to 18:00",
        "Updates and patches on every device",
        "Microsoft 365 or Google Workspace admin",
        "Password and two-step resets in minutes",
      ],
      action: { label: "Choose Essentials", href: "#essentials" },
    },
    {
      name: "Managed",
      bands: [
        { from: 1, price: 32 },
        { from: 50, price: 29 },
        { from: 150, price: 26 },
      ],
      period: "a month",
      line: "We run your IT end to end, so nobody in the office has to.",
      lead: "Everything in Essentials, plus",
      features: [
        "Helpdesk day and night, answered in 15 minutes",
        "Laptop set-up and a swap within one working day",
        "Endpoint security and daily cloud backup",
        "An engineer on site every quarter",
      ],
      action: { label: "Choose Managed", href: "#managed" },
      featured: true,
      badge: "Most chosen",
    },
    {
      name: "Complete",
      bands: [
        { from: 50, price: 44 },
        { from: 150, price: 39 },
      ],
      period: "a month",
      line: "A named IT lead for offices with several sites or strict audits.",
      lead: "Everything in Managed, plus",
      features: [
        "A named IT lead, one day a week on site",
        "ISO 27001 and NIS2 evidence kept for you",
        "Network, Wi-Fi and printers in every office",
      ],
      action: { label: "Talk to an engineer", href: "#complete" },
      minPeople: 50,
      unavailable: "From 50 people",
    },
  ],
  proof: [
    { value: "312", label: "offices we look after" },
    { value: "11 min", label: "average first reply" },
    { value: "4.8 / 5", label: "from 1,900 ticket reviews" },
  ],
  terms: "Prices per month, excluding 21% VAT. Rolling monthly contract with 30 days' notice. No set-up fee under 50 people.",
}

const euro = (n: number) => `€${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`

function rateFor(plan: Plan, people: number) {
  return [...plan.bands].sort((a, b) => a.from - b.from).filter((b) => people >= b.from).pop()?.price
}

function PlanCard({ plan, people }: { plan: Plan; people: number }) {
  const open = people >= (plan.minPeople ?? 0)
  const rate = rateFor(plan, people)
  const f = plan.featured
  return (
    <Card
      className={cn(
        "relative gap-0 overflow-visible rounded-3xl p-8 text-base lg:p-10",
        f && "bg-foreground text-background shadow-2xl shadow-foreground/20 ring-0 lg:-my-6 lg:py-14"
      )}
    >
      {plan.badge && (
        <Badge
          className={cn(
            "absolute -top-3.5 left-1/2 h-7 -translate-x-1/2 rounded-full border border-foreground/10 px-3.5 text-[13px]",
            f ? "bg-background text-foreground" : ""
          )}
        >
          <Star data-icon="inline-start" aria-hidden className="fill-current" />
          {plan.badge}
        </Badge>
      )}
      <h3 className="text-[24px] leading-[1.15] font-semibold tracking-[-0.01em]">{plan.name}</h3>
      <p className={cn("mt-3 text-[16px] lg:min-h-[4.5em] leading-[1.5]", f ? "text-background/70" : "text-muted-foreground")}>
        {plan.line}
      </p>

      <div className={cn("mt-8 border-t pt-8", f ? "border-background/15" : "border-border")} aria-live="polite">
        {open && rate !== undefined ? (
          <>
            <p className="flex items-baseline gap-2">
              <span className="text-[60px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">
                {euro(rate * people)}
              </span>
              <span className={cn("text-[16px]", f ? "text-background/70" : "text-muted-foreground")}>{plan.period}</span>
            </p>
            <p className={cn("mt-3 text-[15px] leading-[1.25] tabular-nums", f ? "text-background/70" : "text-muted-foreground")}>
              {euro(rate)} per person × {people} people
            </p>
          </>
        ) : (
          <>
            <p className="text-[36px] leading-[1.08] font-semibold tracking-[-0.018em]">{plan.unavailable}</p>
            <p className="mt-3 text-[15px] leading-[1.25] text-muted-foreground tabular-nums">
              {rate === undefined && plan.bands[0] ? `${euro(plan.bands[0].price)} per person from ${plan.bands[0].from} people` : ""}
            </p>
          </>
        )}
      </div>

      <a
        href={plan.action.href}
        className={cn(
          buttonVariants({ size: "lg", variant: f ? "secondary" : "outline" }),
          "mt-8 h-12 w-full rounded-full text-[15px]",
          f && "bg-background text-foreground hover:bg-background/90"
        )}
      >
        {plan.action.label}
        <ArrowRight data-icon="inline-end" aria-hidden />
      </a>

      <div className="mt-9">
        {plan.lead && (
          <p
            className={cn(
              "mb-4 text-[12px] font-medium tracking-[0.08em] uppercase",
              f ? "text-background/70" : "text-muted-foreground"
            )}
          >
            {plan.lead}
          </p>
        )}
        <ul className="grid gap-3.5">
          {plan.features.map((x) => (
            <li key={x} className="flex gap-3 text-[15px] leading-[1.4]">
              <Check className="mt-0.5 size-[18px] shrink-0" aria-hidden />
              {x}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

export function PricingDeskside(props: PricingDesksideProps | Partial<Record<keyof PricingDesksideProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as PricingDesksideProps) : pricingDesksideDefaults)
  const [people, setPeople] = useState(c.people)
  const [draft, setDraft] = useState(String(c.people))
  const id = useId()
  const clamp = (n: number) => Math.min(c.maxPeople, Math.max(c.minPeople, Math.round(n)))
  const fill = ((people - c.minPeople) / (c.maxPeople - c.minPeople)) * 100

  return (
    <section aria-labelledby="deskside-title" className="bg-muted/40 py-24 lg:py-28">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="mx-auto max-w-[720px] text-center">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="deskside-title"
            className="mt-4 text-[40px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[56px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[58ch] text-[17px] leading-[1.5] text-muted-foreground lg:text-[18px]">
            {c.body}
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-[560px] rounded-3xl bg-card p-6 ring-1 ring-border sm:px-8">
          <div className="flex items-center justify-center gap-x-3 text-[17px] leading-[1.25] font-medium sm:gap-x-4 sm:text-[20px]">
            <Users className="hidden size-6 text-muted-foreground sm:block" aria-hidden />
            <Label htmlFor={`${id}-n`} className="text-[17px] font-medium sm:text-[20px]">
              {c.inputBefore}
            </Label>
            <Input
              id={`${id}-n`}
              type="number"
              inputMode="numeric"
              min={c.minPeople}
              max={c.maxPeople}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                const n = Number(e.target.value)
                if (e.target.value !== "" && n >= c.minPeople && n <= c.maxPeople) setPeople(Math.round(n))
              }}
              onBlur={() => setDraft(String(people))}
              className="h-12 w-20 shrink-0 [appearance:textfield] sm:w-24 rounded-xl text-center [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-[22px] font-semibold tabular-nums md:text-[22px]"
            />
            <span aria-hidden>{c.inputAfter}</span>
          </div>
          <input
            type="range"
            aria-label={`Number of ${c.inputAfter}`}
            min={c.minPeople}
            max={c.maxPeople}
            value={people}
            onChange={(e) => {
              const n = clamp(Number(e.target.value))
              setPeople(n)
              setDraft(String(n))
            }}
            style={{
              background: `linear-gradient(to right, var(--foreground) ${fill}%, var(--border) ${fill}%)`,
            }}
            className="mt-6 h-2 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-md"
          />
          <div className="mt-3 flex justify-between text-[13px] text-muted-foreground tabular-nums" aria-hidden>
            <span>{c.minPeople}</span>
            <span>50</span>
            <span>150</span>
            <span>{c.maxPeople}</span>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-6 lg:grid-cols-3 lg:gap-5">
          {c.plans.map((p) => (
            <PlanCard key={p.name} plan={p} people={people} />
          ))}
        </div>

        <div className="mt-16 flex flex-col items-center gap-6 border-t border-border pt-8 lg:flex-row lg:justify-between lg:gap-12">
          <ul className="flex flex-wrap justify-center gap-x-10 gap-y-3 lg:shrink-0 lg:flex-nowrap">
            {c.proof.map((s) => (
              <li key={s.label} className="flex items-baseline gap-2">
                <span className="text-[20px] font-semibold tracking-[-0.01em] tabular-nums">{s.value}</span>
                <span className="text-[15px] text-muted-foreground">{s.label}</span>
              </li>
            ))}
          </ul>
          <p className="max-w-[46ch] text-center text-[14px] leading-[1.5] text-muted-foreground lg:text-right">{c.terms}</p>
        </div>
      </div>
    </section>
  )
}
