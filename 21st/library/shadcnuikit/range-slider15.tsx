"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderField,
  RangeSliderIndicator,
  RangeSliderLabel,
  RangeSliderThumb,
  RangeSliderTrack,
  RangeSliderValue,
} from "@/components/ui/range-slider";

export default function RangeSliderForm() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = [...new FormData(event.currentTarget)].map(
          ([name, value]) => `${name}=${value}`,
        );
        setSubmitted(data.join("&"));
      }}
      onReset={() => setSubmitted(null)}
    >
      <RangeSliderField>
        <RangeSlider
          name="distance"
          defaultValue={25}
          max={100}
          step={5}
          format={{ style: "unit", unit: "kilometer" }}
        >
          <div className="flex items-center justify-between">
            <RangeSliderLabel>Search radius</RangeSliderLabel>
            <RangeSliderValue />
          </div>
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
      </RangeSliderField>
      <RangeSliderField>
        <RangeSlider
          name="salary"
          defaultValue={[60, 120]}
          min={30}
          max={200}
          step={5}
          format={(value) => `$${value}k`}
        >
          <div className="flex items-center justify-between">
            <RangeSliderLabel>Salary</RangeSliderLabel>
            <RangeSliderValue />
          </div>
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb index={0} aria-label="Minimum salary" />
              <RangeSliderThumb index={1} aria-label="Maximum salary" />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
      </RangeSliderField>
      <div className="flex gap-2">
        <Button type="submit">Apply filters</Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      {submitted && (
        <code className="bg-muted text-muted-foreground rounded-md px-3 py-2 font-mono text-xs">
          {submitted}
        </code>
      )}
    </form>
  );
}
