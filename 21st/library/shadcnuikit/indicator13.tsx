"use client";

import * as React from "react";
import { MessageSquareIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const increments = [1, 3, 7, 12, 25, 50];

export default function IndicatorOdometerDemo() {
  const [count, setCount] = React.useState(8);
  const [step, setStep] = React.useState(0);

  return (
    <div className="flex flex-col items-center gap-6">
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label={`Comments, ${count} new`}>
          <MessageSquareIcon />
        </Button>
        <IndicatorBadge count={count} max={999} size="lg" countAnimation="roll" />
      </Indicator>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={() => {
            setCount((c) => c + increments[step % increments.length]);
            setStep((s) => s + 1);
          }}
        >
          Add +{increments[step % increments.length]}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setCount(8);
            setStep(0);
          }}
        >
          <RotateCcwIcon />
          Reset
        </Button>
      </div>
    </div>
  );
}
