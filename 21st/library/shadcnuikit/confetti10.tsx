"use client";

import * as React from "react";
import { PiggyBankIcon, RotateCcwIcon } from "lucide-react";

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
import { useConfetti } from "@/components/ui/confetti-cannon";
import { Progress } from "@/components/ui/progress";

const goal = 2000;
const step = 400;
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function ConfettiGoalReached() {
  const { fire } = useConfetti();
  const [saved, setSaved] = React.useState(1200);
  const reached = saved >= goal;
  const percent = Math.round((saved / goal) * 100);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Trip to Lisbon</CardTitle>
        <CardDescription>Savings goal for summer</CardDescription>
        <CardAction>
          {reached ? (
            <Badge>Goal reached</Badge>
          ) : (
            <Badge variant="secondary">{percent}%</Badge>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-2xl font-semibold tabular-nums">{currency.format(saved)}</span>
          <span className="text-muted-foreground text-sm">of {currency.format(goal)}</span>
        </div>
        <Progress value={percent} aria-label="Savings progress" className="h-2" />
      </CardContent>
      <CardFooter className="gap-2">
        <Button
          className="flex-1"
          disabled={reached}
          onClick={() => {
            const next = Math.min(goal, saved + step);
            setSaved(next);
            if (next >= goal) {
              fire({ preset: "fireworks", duration: 2000, announcement: "Savings goal reached" });
            }
          }}
        >
          <PiggyBankIcon />
          Add {currency.format(step)}
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Reset savings"
          onClick={() => setSaved(1200)}
        >
          <RotateCcwIcon />
        </Button>
      </CardFooter>
    </Card>
  );
}
