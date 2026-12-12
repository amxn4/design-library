"use client";

import * as React from "react";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import {
  PricingCard1,
  pricingCardIcons,
  type PricingCardIcon,
} from "@/components/shadcncraft/pro-marketing/pricing-card-1";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SectionHeading,
  SectionHeadingBody,
  SectionHeadingTagline,
  SectionHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/section-heading";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type Pricing3Amounts = {
  /** Price shown when monthly billing is chosen. */
  monthly: string;
  /** Price shown when yearly billing is chosen. */
  yearly: string;
};

export type Pricing3Plan = {
  /** Stable id passed to onPlanAction's host action (selectedPlan). */
  id: string;
  title: string;
  description?: string;
  icon?: PricingCardIcon;
  /** Display price, such as "$29" or "Custom"; used when amounts is omitted. */
  amount: string;
  /** Prices per billing period; switches with the billing toggle. */
  amounts?: Pricing3Amounts;
  /** Defaults to "Per month". */
  billingPeriod?: string;
  features?: string[];
  /** Button label; defaults to "Get started". */
  ctaLabel?: string;
  /** Where the plan's button goes. Left out, it calls `onPlanAction`. */
  href?: string;
  mostPopular?: boolean;
  /** Badge text; defaults to "Most Popular" on the most popular plan. */
  badge?: string;
};

export type Pricing3Props = {
  /** Section id for in-page links. */
  anchor?: string;
  tagline?: string;
  heading?: string;
  description?: string;
  plan?: Pricing3Plan;
  /** Which price the card opens on. */
  defaultBilling?: "monthly" | "yearly";
  /** Shown on the card while Yearly is chosen; "" hides it. */
  yearlyNote?: string;
  /** Line under each price; omit for "Plus local taxes", "" hides it. */
  taxNote?: string;
  /** The plan's action is running: the button says so and stays enabled. */
  planActionPending?: boolean;
  /** Called with the plan, its index and the billing period chosen. */
  onPlanAction?: (
    plan: Pricing3Plan,
    index: number,
    billing: "monthly" | "yearly"
  ) => void;
};

export function Pricing3({
  anchor,
  tagline = "Pricing",
  heading = "One plan. Everything in it.",
  description = "Every feature below ships today, with no usage caps and no upgrade wall. Cancel whenever you like.",
  plan = defaultPlan,
  defaultBilling = "yearly",
  yearlyNote = "2 months free",
  taxNote,
  planActionPending,
  onPlanAction,
}: Pricing3Props) {
  const [billing, setBilling] = React.useState(defaultBilling);
  const amount = plan.amounts
    ? billing === "yearly"
      ? plan.amounts.yearly
      : plan.amounts.monthly
    : plan.amount;
  const period =
    plan.billingPeriod ??
    (billing === "yearly" ? "Per month, billed yearly" : "Per month");
  // The saving belongs to the yearly price, so it only shows beside that price.
  // It keeps its row when monthly is chosen, so the card is the same height in
  // both modes instead of jumping as the note comes and goes.
  const yearlySaving = plan.amounts ? yearlyNote : "";
  const savingShown = billing === "yearly";
  const label = plan.ctaLabel ?? "Get started";
  const buttonBody = (
    <>
      {planActionPending ? <Spinner data-icon="inline-start" /> : null}
      {label}
    </>
  );

  return (
    <section id={anchor} className="py-6 lg:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 lg:gap-12 lg:px-8">
        {/* Section Heading */}
        <SectionHeading alignment="center" className="mx-auto w-full max-w-3xl">
          {tagline && <SectionHeadingTagline>{tagline}</SectionHeadingTagline>}
          <SectionHeadingTitle>{heading}</SectionHeadingTitle>
          {description && <SectionHeadingBody>{description}</SectionHeadingBody>}
        </SectionHeading>

        {/* Billing period */}
        <Tabs
          value={billing}
          onValueChange={(next) => setBilling(next as "monthly" | "yearly")}
          className="w-full"
        >
          <TabsList
            aria-label="Billing period"
            className="mx-auto w-full max-w-xl sm:w-fit"
          >
            <TabsTrigger value="monthly" className="px-4">
              Monthly
            </TabsTrigger>
            <TabsTrigger value="yearly" className="px-4">
              Yearly
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <PricingCard1
          // The caption takes the room left by the price, so the price row never
          // wraps to a second line and both billing modes keep one height.
          className="mx-auto w-full [&_[data-slot=pricing-card-details]]:min-w-0 [&_[data-slot=pricing-card-details]]:flex-1"
          mostPopular={plan.mostPopular}
          badge={
            yearlySaving || plan.badge ? (
              <span className="flex flex-wrap items-center justify-end gap-3">
                {yearlySaving && (
                  <span
                    aria-hidden={savingShown ? undefined : true}
                    className={cn(
                      "flex items-center gap-1.5 text-sm leading-4 font-medium",
                      !savingShown && "invisible"
                    )}
                  >
                    <IconPlaceholder
                      lucide="CheckIcon"
                      tabler="IconCheck"
                      hugeicons="Tick02Icon"
                      phosphor="CheckIcon"
                      remixicon="RiCheckLine"
                      aria-hidden
                      className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    />
                    {yearlySaving}
                  </span>
                )}
                {plan.badge && <Badge>{plan.badge}</Badge>}
              </span>
            ) : undefined
          }
          icon={plan.icon && pricingCardIcons[plan.icon]}
          title={plan.title}
          description={plan.description}
          amount={amount}
          billingPeriod={period}
          features={plan.features?.map((feature) => ({ text: feature }))}
          taxNote={taxNote}
          button={
            plan.href ? (
              <Button size="lg" asChild>
                <a
                  href={plan.href}
                  aria-busy={planActionPending || undefined}
                  onClick={() => onPlanAction?.(plan, 0, billing)}
                >
                  {buttonBody}
                </a>
              </Button>
            ) : onPlanAction ? (
              <Button
                size="lg"
                aria-busy={planActionPending || undefined}
                onClick={() => onPlanAction(plan, 0, billing)}
              >
                {buttonBody}
              </Button>
            ) : undefined
          }
        />
      </div>
    </section>
  );
}

const defaultPlan: Pricing3Plan = {
  id: "pro",
  icon: "star",
  title: "Halcyon Pro",
  description: "Everything one person needs to plan, write and ship their work.",
  amount: "$24",
  amounts: { monthly: "$24", yearly: "$20" },
  features: [
    "Unlimited projects, notes and guests",
    "50 GB of file storage",
    "Version history kept for 90 days",
    "Calendar and Slack sync",
    "Priority support, answered within four hours",
  ],
};
