"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Card material, light from above on the featured plan, a soft light that follows the pointer, and the sheen on its button.
const tile = "linear-gradient(180deg,color-mix(in oklab,var(--color-card) 80%,var(--color-background)),color-mix(in oklab,var(--color-card) 62%,var(--color-background)))"
const css = `
.mn-pr-tile{position:relative;isolation:isolate;border-radius:32px;background:${tile};box-shadow:inset 0 1px 0 0 color-mix(in oklab,var(--color-foreground) 9%,transparent),inset 0 0 0 1px color-mix(in oklab,var(--color-foreground) 4.5%,transparent),0 1px 1px rgb(0 0 0 / .25),0 14px 28px -18px rgb(0 0 0 / .55)}
.mn-pr-lit{background:radial-gradient(70% 55% at 50% 0%,color-mix(in oklab,var(--color-primary) 11%,transparent),transparent 70%),${tile}}
.mn-pr-lit::after{content:"";position:absolute;top:0;left:14%;right:14%;height:1px;pointer-events:none;background:linear-gradient(90deg,transparent,color-mix(in oklab,var(--color-primary) 75%,white),transparent)}
.mn-pr-tile::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(380px circle at var(--mx,50%) var(--my,0%),color-mix(in oklab,var(--color-primary) 10%,transparent),transparent 70%)}
@media (hover:hover){.mn-pr-tile:hover::before{opacity:1}}
.mn-pr-shine{position:relative;overflow:hidden;isolation:isolate}
.mn-pr-shine::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgb(255 255 255 / .45) 50%,transparent 65%);transform:translateX(-120%)}
@media (prefers-reduced-motion:no-preference){.mn-pr-shine::after{animation:mn-pr-shine 5.5s ease-in-out infinite 1.5s}}
@keyframes mn-pr-shine{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}
.mn-pr-serif{font-family:var(--font-display,var(--font-serif,ui-serif,Georgia,serif))}
`

export type PricingPlan = {
  name: string
  blurb?: string
  /** Price per month when billed monthly, and per month when billed yearly. */
  monthly: number
  yearly: number
  /** After the price, such as "/ month". */
  unit?: string
  features: string[]
  cta: string
  /** The button becomes a link. */
  href?: string
  /** Lit from above, with a badge and the accent button. */
  featured?: boolean
}

export interface PricingPlansProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  plans: PricingPlan[]
  /** ISO code; prices are written the way `locale` writes this currency. */
  currency?: string
  locale?: string
  /** The chip beside "Yearly", such as "2 months free". */
  yearlyNote?: string
  defaultYearly?: boolean
  onBillingChange?: (yearly: boolean) => void
  /** Called when a plan's button is pressed. */
  onSelect?: (plan: PricingPlan, yearly: boolean) => void
  labels?: { monthly?: string; yearly?: string; popular?: string; billed?: string }
}

const money = (v: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v)

/** Plans side by side with a monthly / yearly switch. The featured plan is lit from above and its button carries a sheen. */
export function PricingPlans({
  plans,
  currency = "USD",
  locale = "en-US",
  yearlyNote,
  defaultYearly = true,
  onBillingChange,
  onSelect,
  labels,
  className,
  ...props
}: PricingPlansProps) {
  const l = { monthly: "Monthly", yearly: "Yearly", popular: "Most popular", billed: "billed yearly · {total}", ...labels }
  const [yearly, setYearly] = React.useState(defaultYearly)
  const switchId = React.useId()
  const set = (on: boolean) => {
    setYearly(on)
    onBillingChange?.(on)
  }
  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      <style>{css}</style>
      <div className="flex items-center justify-center gap-3 text-[14px]">
        <button type="button" onClick={() => set(false)} className={cn("min-h-11 transition-colors", yearly ? "text-muted-foreground/80" : "text-foreground")}>
          {l.monthly}
        </button>
        <button
          id={switchId}
          type="button"
          role="switch"
          aria-checked={yearly}
          aria-label={`${l.yearly} billing`}
          onClick={() => set(!yearly)}
          className={cn(
            "flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            yearly ? "bg-primary" : "bg-foreground/15",
          )}
        >
          <span className={cn("size-4 rounded-full bg-background shadow transition-transform duration-300", yearly && "translate-x-4")} />
        </button>
        <button type="button" onClick={() => set(true)} className={cn("min-h-11 transition-colors", yearly ? "text-foreground" : "text-muted-foreground/80")}>
          {l.yearly}
        </button>
        {yearlyNote && <span className="rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[11.5px] text-primary">{yearlyNote}</span>}
      </div>

      <ul className="mx-auto mt-12 grid max-w-[560px] gap-5 lg:max-w-none lg:grid-cols-3">
        {plans.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly
          const button = cn(
            "flex h-11 w-full items-center justify-center rounded-full text-[14.5px] font-medium transition-[opacity,background-color] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            plan.featured ? "mn-pr-shine bg-primary text-primary-foreground hover:opacity-90" : "bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.11]",
          )
          const select = () => onSelect?.(plan, yearly)
          return (
            <li key={plan.name}>
              <div onPointerMove={follow} className={cn("mn-pr-tile flex h-full flex-col p-6 md:p-9", plan.featured && "mn-pr-lit")}>
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-primary px-2.5 py-1 font-mono text-[10.5px] tracking-[0.14em] whitespace-nowrap text-primary-foreground uppercase">
                    {l.popular}
                  </span>
                )}
                <h3 className="mn-pr-serif text-[28px] leading-9 font-[380] text-foreground">{plan.name}</h3>
                {plan.blurb && <p className="mt-2 min-h-12 text-[14.5px] leading-6 text-muted-foreground">{plan.blurb}</p>}
                <div className="mt-7 flex items-baseline gap-1.5">
                  <span className="font-mono text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-foreground tabular-nums md:text-[48px] md:leading-[52px]">
                    {money(price, currency, locale)}
                  </span>
                  {plan.unit && <span className="text-[14px] text-muted-foreground/80">{plan.unit}</span>}
                </div>
                <p className="mt-1 h-4 font-mono text-[11.5px] text-muted-foreground/80 tabular-nums">
                  {price > 0 && yearly ? l.billed.replace("{total}", money(price * 12, currency, locale)) : ""}
                </p>
                <ul className="mt-7 grid gap-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[14.5px] leading-[22px] text-foreground">
                      <Check className="mt-[3px] size-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  {plan.href ? (
                    <a href={plan.href} onClick={select} className={button}>
                      {plan.cta}
                    </a>
                  ) : (
                    <button type="button" onClick={select} className={button}>
                      {plan.cta}
                    </button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default PricingPlans
