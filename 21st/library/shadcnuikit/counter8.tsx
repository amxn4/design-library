"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

const plans = [
  {
    name: "Starter",
    description: "For solo makers and side projects.",
    price: { monthly: 12, yearly: 9 },
    features: ["3 projects", "Basic analytics", "Email support"],
  },
  {
    name: "Team",
    description: "For growing teams that ship weekly.",
    price: { monthly: 39, yearly: 29 },
    features: ["Unlimited projects", "Advanced analytics", "Priority support"],
    featured: true,
  },
];

export default function CounterPricing() {
  const [billing, setBilling] = React.useState<Billing>("monthly");

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <ToggleGroup
        type="single"
        variant="outline"
        value={billing}
        onValueChange={(value) => value && setBilling(value as Billing)}
      >
        <ToggleGroupItem value="monthly" className="px-4">
          Monthly
        </ToggleGroupItem>
        <ToggleGroupItem value="yearly" className="px-4">
          Yearly
        </ToggleGroupItem>
      </ToggleGroup>
      <div className="grid w-full gap-4 sm:grid-cols-2">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={cn("bg-card flex flex-col gap-5 rounded-xl border p-5", plan.featured && "ring-primary ring-1")}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-medium">{plan.name}</span>
                {billing === "yearly" ? <Badge variant="secondary">Save 25%</Badge> : null}
              </div>
              <span className="text-muted-foreground text-sm">{plan.description}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <Counter
                mode="slide"
                value={plan.price[billing]}
                duration={700}
                format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
                className="text-4xl font-semibold tracking-tight"
              />
              <span className="text-muted-foreground text-sm">/ month</span>
            </div>
            <ul className="flex flex-col gap-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <CheckIcon className="text-muted-foreground size-4" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button variant={plan.featured ? "default" : "outline"}>Get {plan.name}</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
