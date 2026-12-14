"use client";

import * as React from "react";

export type PricingPlan = {
  name: string;
  description: string;
  monthly: number;
  yearly: number;
  features: string[];
  cta: string;
  highlighted?: boolean;
};

const defaultPlans: PricingPlan[] = [
  {
    name: "Starter",
    description: "For side projects and personal sites.",
    monthly: 0,
    yearly: 0,
    features: ["1 project", "Community support", "Basic analytics"],
    cta: "Start free",
  },
  {
    name: "Pro",
    description: "For freelancers and growing products.",
    monthly: 19,
    yearly: 15,
    features: ["Unlimited projects", "Priority support", "Advanced analytics", "Custom domain"],
    cta: "Get Pro",
    highlighted: true,
  },
  {
    name: "Team",
    description: "For teams that ship together.",
    monthly: 49,
    yearly: 39,
    features: ["Everything in Pro", "Up to 10 seats", "Shared workspaces", "SSO & audit log"],
    cta: "Contact sales",
  },
];

export type PricingSectionProps = {
  title?: string;
  subtitle?: string;
  plans?: PricingPlan[];
  currency?: string;
  yearlyBadge?: string;
  /** Render the built-in gradient backdrop. Turn off if you place it over your own colorful background. */
  backdrop?: boolean;
  onSelect?: (plan: PricingPlan, billing: "monthly" | "yearly") => void;
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

const FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');";
const FONT = { fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif" };

function GlassBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-neutral-950">
      <div className="absolute -left-32 top-10 h-[26rem] w-[26rem] rounded-full bg-red-600/45 blur-3xl" />
      <div className="absolute right-[-6rem] top-1/3 h-[24rem] w-[24rem] rounded-full bg-neutral-400/15 blur-3xl" />
      <div className="absolute bottom-[-8rem] left-1/2 h-96 w-[34rem] -translate-x-1/2 rounded-full bg-red-700/35 blur-3xl" />
    </div>
  );
}

export function PricingSection({
  title = "Simple, honest pricing",
  subtitle = "Start free. Upgrade when you need more.",
  plans = defaultPlans,
  currency = "$",
  yearlyBadge = "Save 20%",
  backdrop = true,
  onSelect,
}: PricingSectionProps) {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly");

  return (
    <section style={FONT} className="relative isolate w-full overflow-hidden px-4 py-20 text-white">
      <style>{FONT_CSS}</style>
      {backdrop ? <GlassBackdrop /> : null}
      <div className="relative mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 text-neutral-300">{subtitle}</p>

          <div
            role="radiogroup"
            aria-label="Billing period"
            className="mt-8 inline-flex items-center rounded-full border border-white/20 bg-white/10 p-1 shadow-lg shadow-black/10 backdrop-blur-xl"
          >
            {(["monthly", "yearly"] as const).map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={billing === b}
                onClick={() => setBilling(b)}
                className={
                  "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 " +
                  (billing === b ? "bg-white/25 text-white shadow-sm" : "text-white/70 hover:text-white")
                }
              >
                {b === "monthly" ? "Monthly" : "Yearly"}
                {b === "yearly" && yearlyBadge ? (
                  <span className="ml-2 rounded-full bg-red-600/25 px-2 py-0.5 text-xs font-semibold text-red-200 ring-1 ring-inset ring-red-400/40">
                    {yearlyBadge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const price = billing === "monthly" ? plan.monthly : plan.yearly;
            return (
              <div
                key={plan.name}
                className={
                  "relative flex flex-col rounded-3xl border p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 " +
                  (plan.highlighted
                    ? "border-red-500/50 bg-white/[0.12] ring-1 ring-inset ring-red-500/30 shadow-red-900/30"
                    : "border-white/15 bg-white/[0.07]")
                }
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
                />
                {plan.highlighted ? (
                  <span className="absolute -top-3 left-6 rounded-full border border-white/40 bg-red-600 px-3 py-1 uppercase tracking-wider shadow-lg shadow-red-600/40 text-xs font-semibold text-white backdrop-blur-md">
                    Most popular
                  </span>
                ) : null}
                <h3 className={"text-lg font-semibold " + (plan.highlighted ? "text-red-400" : "text-white")}>{plan.name}</h3>
                <p className="mt-1 text-sm text-white/65">{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tabular-nums tracking-tight">
                    {currency}
                    {price}
                  </span>
                  <span className="text-sm text-white/60">/ month</span>
                </div>
                {billing === "yearly" && price > 0 ? (
                  <p className="mt-1 text-xs text-white/55">
                    Billed {currency}
                    {price * 12} yearly
                  </p>
                ) : (
                  <p className="mt-1 text-xs opacity-0">.</p>
                )}
                <ul className="mt-6 flex-1 space-y-3 text-sm text-white/90">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600/20 text-red-400 ring-1 ring-inset ring-white/20">
                        <CheckIcon />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onSelect?.(plan, billing)}
                  className={
                    "mt-8 w-full rounded-2xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 " +
                    (plan.highlighted
                      ? "bg-red-600 text-white shadow-lg shadow-red-600/40 hover:bg-red-500"
                      : "border border-white/25 bg-white/10 text-white hover:bg-white/20")
                  }
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default PricingSection;
