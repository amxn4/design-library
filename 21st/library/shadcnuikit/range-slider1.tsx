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

export default function RangeSliderBasic() {
  return (
    <RangeSliderField className="w-full max-w-sm">
      <RangeSlider defaultValue={40}>
        <div className="flex items-center justify-between">
          <RangeSliderLabel>Brightness</RangeSliderLabel>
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
  );
}
