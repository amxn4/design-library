"use client";

import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderIndicator,
  RangeSliderThumb,
  RangeSliderTrack,
} from "@/components/ui/range-slider";

const bands = [
  { label: "60 Hz", value: 6 },
  { label: "230 Hz", value: 3 },
  { label: "910 Hz", value: -2 },
  { label: "3.6 kHz", value: 4 },
  { label: "14 kHz", value: 8 },
];

export default function RangeSliderVertical() {
  return (
    <div className="flex items-stretch justify-center gap-6">
      {bands.map((band) => (
        <div key={band.label} className="flex flex-col items-center gap-2">
          <RangeSlider
            orientation="vertical"
            defaultValue={band.value}
            min={-12}
            max={12}
            className="h-44"
          >
            <RangeSliderControl>
              <RangeSliderTrack>
                <RangeSliderIndicator />
                <RangeSliderThumb
                  aria-label={`${band.label} gain`}
                  tooltip={(value) => `${value > 0 ? "+" : ""}${value} dB`}
                />
              </RangeSliderTrack>
            </RangeSliderControl>
          </RangeSlider>
          <span className="text-muted-foreground text-xs">{band.label}</span>
        </div>
      ))}
    </div>
  );
}
