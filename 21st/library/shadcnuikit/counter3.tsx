"use client";

import * as React from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";

export default function CounterStepper() {
  const [count, setCount] = React.useState(8);

  return (
    <div className="flex items-center gap-4">
      <Button
        variant="outline"
        size="icon"
        aria-label="Decrease"
        disabled={count <= 0}
        onClick={() => setCount((value) => value - 1)}
      >
        <MinusIcon />
      </Button>
      <Counter
        mode="slide"
        value={count}
        duration={500}
        announce
        className="min-w-16 justify-center text-4xl font-semibold"
      />
      <Button
        variant="outline"
        size="icon"
        aria-label="Increase"
        onClick={() => setCount((value) => value + 1)}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
