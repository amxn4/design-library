"use client";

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

const thresholds = ["Warning", "Critical", "Shutdown"];

export default function RangeSliderMultipleThumbs() {
  return (
    <RangeSliderField className="w-full max-w-sm">
      <RangeSlider
        defaultValue={[60, 80, 95]}
        step={5}
        minStepsBetweenThumbs={1}
        format={{ style: "unit", unit: "percent" }}
      >
        <div className="flex items-center justify-between">
          <RangeSliderLabel>CPU alerts</RangeSliderLabel>
          <RangeSliderValue />
        </div>
        <RangeSliderControl className="mt-6">
          <RangeSliderTrack>
            <RangeSliderIndicator />
            {thresholds.map((label, index) => (
              <RangeSliderThumb
                key={label}
                index={index}
                aria-label={`${label} threshold`}
                tooltip={(value) => `${label} ${value}%`}
              />
            ))}
          </RangeSliderTrack>
        </RangeSliderControl>
      </RangeSlider>
    </RangeSliderField>
  );
}
