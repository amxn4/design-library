"use client";

import { useState } from "react";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ShineBorder } from "@/components/ui/shine-border";
import { cn } from "@/lib/utils";

const plans = [
  {
    value: "starter",
    name: "Starter",
    detail: "1 project, community support",
    price: "$0",
  },
  {
    value: "pro",
    name: "Pro",
    detail: "Unlimited projects, email support",
    price: "$19",
  },
  {
    value: "business",
    name: "Business",
    detail: "SSO, audit logs, SLA",
    price: "$79",
  },
];

export default function ShineBorderSelectedOption() {
  const [value, setValue] = useState("pro");

  return (
    <RadioGroup
      value={value}
      onValueChange={setValue}
      className="w-full max-w-sm gap-3"
    >
      {plans.map((plan) => {
        const selected = value === plan.value;
        return (
          <Label
            key={plan.value}
            htmlFor={plan.value}
            className={cn(
              "bg-background relative flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors",
            )}
          >
            {selected && (
              <ShineBorder
                variant="beam"
                borderWidth={1.5}
                duration={4}
                className="-inset-px"
              />
            )}
            <RadioGroupItem value={plan.value} id={plan.value} />
            <span className="flex-1">
              <span className="block text-sm font-medium">{plan.name}</span>
              <span className="text-muted-foreground block text-xs font-normal">
                {plan.detail}
              </span>
            </span>
            <span className="text-sm font-medium tabular-nums">
              {plan.price}
            </span>
          </Label>
        );
      })}
    </RadioGroup>
  );
}
