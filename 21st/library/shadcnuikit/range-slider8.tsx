"use client";

import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderDescription,
  RangeSliderField,
  RangeSliderIndicator,
  RangeSliderLabel,
  RangeSliderThumb,
  RangeSliderTrack,
  RangeSliderValue,
} from "@/components/ui/range-slider";

const formatTime = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const suffix = hours < 12 || hours === 24 ? "AM" : "PM";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${String(minutes % 60).padStart(2, "0")} ${suffix}`;
};

export default function RangeSliderMinDistance() {
  return (
    <RangeSliderField className="w-full max-w-sm">
      <RangeSlider
        defaultValue={[540, 1020]}
        min={0}
        max={1440}
        step={15}
        minStepsBetweenThumbs={8}
        format={formatTime}
      >
        <div className="flex items-center justify-between">
          <RangeSliderLabel>Opening hours</RangeSliderLabel>
          <RangeSliderValue />
        </div>
        <RangeSliderControl>
          <RangeSliderTrack>
            <RangeSliderIndicator />
            <RangeSliderThumb index={0} aria-label="Opens at" />
            <RangeSliderThumb index={1} aria-label="Closes at" />
          </RangeSliderTrack>
        </RangeSliderControl>
      </RangeSlider>
      <RangeSliderDescription>
        Shifts must be at least two hours long.
      </RangeSliderDescription>
    </RangeSliderField>
  );
}
