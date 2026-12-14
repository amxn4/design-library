"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";
import { Slider } from "@/components/ui/slider";

const src =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80";

const presets = [0, 25, 50, 75, 100];

export default function ComparisonControlled() {
  const [value, setValue] = React.useState(50);

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <Comparison
        value={value}
        onValueChange={setValue}
        aria-label="Staged and empty room"
      >
        <ComparisonItem position="after">
          <img src={src} alt="Living room staged with furniture" className="size-full object-cover" />
          <ComparisonLabel>Staged</ComparisonLabel>
        </ComparisonItem>
        <ComparisonItem position="before">
          <img
            src={src}
            alt="Living room before staging"
            className="size-full object-cover grayscale brightness-110"
          />
          <ComparisonLabel>Empty</ComparisonLabel>
        </ComparisonItem>
        <ComparisonHandle />
      </Comparison>
      <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <Slider
            value={[value]}
            onValueChange={([next]) => setValue(next)}
            max={100}
            step={1}
            aria-label="Reveal amount"
          />
          <span className="text-muted-foreground w-10 text-end text-sm tabular-nums">
            {Math.round(value)}%
          </span>
        </div>
        <div className="flex gap-1">
          {presets.map((preset) => (
            <Button
              key={preset}
              size="sm"
              variant={Math.round(value) === preset ? "secondary" : "ghost"}
              onClick={() => setValue(preset)}
            >
              {preset}%
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
