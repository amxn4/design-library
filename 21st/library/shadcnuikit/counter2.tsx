"use client";

import * as React from "react";
import { ShuffleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";

export default function CounterSlide() {
  const [value, setValue] = React.useState(48250);

  return (
    <div className="flex flex-col items-center gap-5">
      <Counter
        mode="slide"
        from={0}
        value={value}
        duration={1400}
        className="text-5xl font-semibold tracking-tight"
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setValue(Math.floor(Math.random() * 99000) + 1000)}
      >
        <ShuffleIcon />
        Shuffle
      </Button>
    </div>
  );
}
