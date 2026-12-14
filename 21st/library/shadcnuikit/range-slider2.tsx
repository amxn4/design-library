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

export default function RangeSliderRange() {
  return (
    <RangeSliderField className="w-full max-w-sm">
      <RangeSlider
        defaultValue={[250, 750]}
        max={1000}
        step={10}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      >
        <div className="flex items-center justify-between">
          <RangeSliderLabel>Budget</RangeSliderLabel>
          <RangeSliderValue />
        </div>
        <RangeSliderControl>
          <RangeSliderTrack>
            <RangeSliderIndicator />
            <RangeSliderThumb index={0} aria-label="Minimum budget" />
            <RangeSliderThumb index={1} aria-label="Maximum budget" />
          </RangeSliderTrack>
        </RangeSliderControl>
      </RangeSlider>
    </RangeSliderField>
  );
}
