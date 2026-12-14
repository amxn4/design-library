"use client";

import * as React from "react";

import { Counter } from "@/components/ui/counter";

const units = [
  { label: "Days", seconds: 86400, max: Infinity },
  { label: "Hours", seconds: 3600, max: 24 },
  { label: "Minutes", seconds: 60, max: 60 },
  { label: "Seconds", seconds: 1, max: 60 },
];

export default function CounterCountdown() {
  const [left, setLeft] = React.useState(3 * 86400 + 14 * 3600 + 27 * 60 + 9);

  React.useEffect(() => {
    const timer = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-start gap-2 sm:gap-3">
      {units.map((unit) => (
        <div key={unit.label} className="flex flex-col items-center gap-1.5">
          <div className="bg-muted rounded-lg px-3 py-2 sm:px-4">
            <Counter
              mode="slide"
              value={Math.floor(left / unit.seconds) % unit.max}
              format={{ minimumIntegerDigits: 2 }}
              duration={600}
              className="text-3xl font-semibold sm:text-4xl"
            />
          </div>
          <span className="text-muted-foreground text-xs">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
