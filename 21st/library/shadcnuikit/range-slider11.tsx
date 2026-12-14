"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderIndicator,
  RangeSliderThumb,
  RangeSliderTrack,
} from "@/components/ui/range-slider";

const MIN = 8;
const MAX = 72;

export default function RangeSliderWithInput() {
  const [value, setValue] = React.useState(16);
  const [draft, setDraft] = React.useState("16");

  const commit = () => {
    const parsed = Number(draft);
    const next = Number.isNaN(parsed)
      ? value
      : Math.min(Math.max(Math.round(parsed), MIN), MAX);
    setValue(next);
    setDraft(String(next));
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Label htmlFor="font-size-input">Font size</Label>
      <div className="flex items-center gap-4">
        <RangeSlider
          value={value}
          min={MIN}
          max={MAX}
          onValueChange={(next) => {
            setValue(next);
            setDraft(String(next));
          }}
        >
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb aria-label="Font size" />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
        <Input
          id="font-size-input"
          inputMode="numeric"
          className="h-8 w-16 shrink-0 text-center tabular-nums"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
          }}
        />
      </div>
    </div>
  );
}
