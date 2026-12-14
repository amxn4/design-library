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

export default function RangeSliderRtl() {
  return (
    <div dir="rtl" className="w-full max-w-sm">
      <RangeSliderField>
        <RangeSlider
          defaultValue={[20, 60]}
          step={5}
          format={{ style: "unit", unit: "percent" }}
        >
          <div className="flex items-center justify-between">
            <RangeSliderLabel>Discount range</RangeSliderLabel>
            <RangeSliderValue />
          </div>
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb index={0} aria-label="Minimum discount" />
              <RangeSliderThumb index={1} aria-label="Maximum discount" />
            </RangeSliderTrack>
          </RangeSliderControl>
          <RangeSliderMarks marks={[0, 25, 50, 75, 100]} />
        </RangeSlider>
      </RangeSliderField>
    </div>
  );
}
