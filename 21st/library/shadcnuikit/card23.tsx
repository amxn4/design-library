"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Counter } from "@/components/ui/counter";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const features = [
  "Unlimited projects and boards",
  "Up to 25 team members",
  "10,000 automation runs a month",
  "Version history for 90 days",
  "Priority email support",
];

const prices = { monthly: 29, yearly: 23 };

type Billing = keyof typeof prices;

export default function CardPricingPlan() {
  const [billing, setBilling] = React.useState<Billing>("monthly");

  return (
    <Card className="ring-primary w-full max-w-sm ring-2">
      <CardHeader>
        <CardTitle>Growth</CardTitle>
        <CardDescription>For teams shipping every week.</CardDescription>
        <CardAction>
          <Badge>Popular</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={billing}
          onValueChange={(value) => value && setBilling(value as Billing)}
          className="w-full"
        >
          <ToggleGroupItem value="monthly" className="flex-1">
            Monthly
          </ToggleGroupItem>
          <ToggleGroupItem value="yearly" className="flex-1">
            Yearly
            <span className="text-success text-xs">Save 20%</span>
          </ToggleGroupItem>
        </ToggleGroup>
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline gap-1">
            <Counter
              mode="slide"
              value={prices[billing]}
              startOnView={false}
              duration={600}
              format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
              className="text-4xl font-semibold tracking-tight"
            />
            <span className="text-muted-foreground">per seat / month</span>
          </div>
          <p className="text-muted-foreground text-xs">
            {billing === "yearly"
              ? `Billed $${prices.yearly * 12} per seat yearly`
              : "Billed monthly, cancel anytime"}
          </p>
        </div>
        <ul className="flex flex-col gap-2.5">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <CheckIcon className="text-primary size-4 shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button size="lg" className="w-full">
          Start 14-day trial
        </Button>
        <span className="text-muted-foreground text-xs">
          No credit card required
        </span>
      </CardFooter>
    </Card>
  );
}
