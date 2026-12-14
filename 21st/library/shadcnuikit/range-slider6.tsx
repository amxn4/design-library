"use client";

import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderField,
  RangeSliderIndicator,
  RangeSliderLabel,
  RangeSliderMarks,
  RangeSliderThumb,
  RangeSliderTrack,
  RangeSliderValue,
} from "@/components/ui/range-slider";

const plans = [
  { value: 0, label: "1 GB" },
  { value: 1, label: "5 GB" },
  { value: 2, label: "20 GB" },
  { value: 3, label: "50 GB" },
  { value: 4, label: "100 GB" },
];

export default function RangeSliderMarksDemo() {
  return (
    <RangeSliderField className="w-full max-w-sm">
      <RangeSlider
        defaultValue={2}
        min={0}
        max={4}
        step={1}
        format={(index) => plans[index]?.label ?? ""}
      >
        <div className="flex items-center justify-between">
          <RangeSliderLabel>Storage</RangeSliderLabel>
          <RangeSliderValue />
        </div>
        <RangeSliderControl>
          <RangeSliderTrack>
            <RangeSliderIndicator />
            <RangeSliderThumb />
          </RangeSliderTrack>
        </RangeSliderControl>
        <RangeSliderMarks marks={plans} min={0} max={4} />
      </RangeSlider>
    </RangeSliderField>
  );
}
