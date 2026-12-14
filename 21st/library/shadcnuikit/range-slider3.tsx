"use client";

import * as React from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderIndicator,
  RangeSliderThumb,
  RangeSliderTrack,
} from "@/components/ui/range-slider";

const MIN = 0;
const MAX = 2000;
const STEP = 10;

export default function RangeSliderPriceInputs() {
  const [value, setValue] = React.useState([300, 1200]);
  const [draft, setDraft] = React.useState(["300", "1200"]);

  const update = (next: number[]) => {
    setValue(next);
    setDraft(next.map(String));
  };

  const commit = (index: number) => {
    const parsed = Number(draft[index]);
    if (Number.isNaN(parsed)) {
      setDraft(value.map(String));
      return;
    }
    const next = [...value];
    next[index] =
      index === 0
        ? Math.min(Math.max(parsed, MIN), value[1])
        : Math.max(Math.min(parsed, MAX), value[0]);
    update(next);
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Label id="price-range-label">Price range</Label>
      <RangeSlider
        aria-labelledby="price-range-label"
        value={value}
        onValueChange={update}
        min={MIN}
        max={MAX}
        step={STEP}
      >
        <RangeSliderControl>
          <RangeSliderTrack>
            <RangeSliderIndicator />
            <RangeSliderThumb index={0} aria-label="Minimum price" />
            <RangeSliderThumb index={1} aria-label="Maximum price" />
          </RangeSliderTrack>
        </RangeSliderControl>
      </RangeSlider>
      <div className="flex items-center gap-3">
        {["Minimum price", "Maximum price"].map((label, index) => (
          <React.Fragment key={label}>
            {index === 1 && <span className="text-muted-foreground">-</span>}
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>$</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                aria-label={label}
                inputMode="numeric"
                value={draft[index]}
                onChange={(event) => {
                  const next = [...draft];
                  next[index] = event.target.value;
                  setDraft(next);
                }}
                onBlur={() => commit(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") commit(index);
                }}
              />
            </InputGroup>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
