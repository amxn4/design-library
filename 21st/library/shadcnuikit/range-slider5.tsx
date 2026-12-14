"use client";

import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderField,
  RangeSliderIndicator,
  RangeSliderLabel,
  RangeSliderThumb,
  RangeSliderTrack,
} from "@/components/ui/range-slider";

export default function RangeSliderTooltip() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-10">
      <RangeSliderField>
        <RangeSliderLabel>Opacity</RangeSliderLabel>
        <RangeSlider defaultValue={65} format={{ style: "unit", unit: "percent" }}>
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb tooltip={(value) => `${value}%`} />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
      </RangeSliderField>
      <RangeSliderField>
        <RangeSliderLabel>Age range</RangeSliderLabel>
        <RangeSlider defaultValue={[24, 45]} min={18} max={80} className="pt-8">
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator
                tooltip={([min, max]) => `${min} - ${max}`}
                tooltipVisibility="always"
              />
              <RangeSliderThumb
                index={0}
                aria-label="Minimum age"
                tooltip={(value) => value}
                tooltipVisibility="always"
              />
              <RangeSliderThumb
                index={1}
                aria-label="Maximum age"
                tooltip={(value) => value}
                tooltipVisibility="always"
              />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
      </RangeSliderField>
    </div>
  );
}
