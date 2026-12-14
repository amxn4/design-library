"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderIndicator,
  RangeSliderThumb,
  RangeSliderTrack,
  RangeSliderValue,
} from "@/components/ui/range-slider";

const BUCKET = 25;
const counts = [
  4, 7, 12, 18, 26, 34, 41, 38, 45, 52, 47, 40, 36, 29, 33, 27, 22, 18, 14, 16,
  11, 9, 7, 5,
];
const MAX = counts.length * BUCKET;
const peak = Math.max(...counts);

export default function RangeSliderHistogram() {
  const [value, setValue] = React.useState([150, 425]);

  const inRange = (index: number) =>
    index * BUCKET >= value[0] && (index + 1) * BUCKET <= value[1];
  const selected = counts.reduce(
    (total, count, index) => (inRange(index) ? total + count : total),
    0,
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="nightly-price-label">Nightly price</Label>
        <span className="text-muted-foreground text-xs">{selected} stays</span>
      </div>
      <RangeSlider
        aria-labelledby="nightly-price-label"
        value={value}
        onValueChange={setValue}
        max={MAX}
        step={5}
        minStepsBetweenThumbs={5}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        className="gap-0"
      >
        <div aria-hidden="true" className="flex h-20 items-end gap-0.5">
          {counts.map((count, index) => (
            <div
              key={index * BUCKET}
              style={{ height: `${(count / peak) * 100}%` }}
              className={cn(
                "flex-1 rounded-t-sm transition-colors",
                inRange(index) ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
        <RangeSliderControl>
          <RangeSliderTrack>
            <RangeSliderIndicator />
            <RangeSliderThumb index={0} aria-label="Minimum price" />
            <RangeSliderThumb index={1} aria-label="Maximum price" />
          </RangeSliderTrack>
        </RangeSliderControl>
        <RangeSliderValue className="text-foreground mt-2 text-center font-medium" />
      </RangeSlider>
    </div>
  );
}
