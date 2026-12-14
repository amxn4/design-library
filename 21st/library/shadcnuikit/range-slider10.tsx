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

export default function RangeSliderDisabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <RangeSliderField>
        <RangeSlider defaultValue={30} disabled>
          <div className="flex items-center justify-between">
            <RangeSliderLabel>Download limit</RangeSliderLabel>
            <RangeSliderValue />
          </div>
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
        <RangeSliderDescription>Upgrade your plan to change it.</RangeSliderDescription>
      </RangeSliderField>
      <RangeSliderField>
        <RangeSlider defaultValue={[20, 70]} disabled>
          <div className="flex items-center justify-between">
            <RangeSliderLabel>Quiet hours</RangeSliderLabel>
            <RangeSliderValue />
          </div>
          <RangeSliderControl>
            <RangeSliderTrack>
              <RangeSliderIndicator />
              <RangeSliderThumb index={0} aria-label="Start" />
              <RangeSliderThumb index={1} aria-label="End" />
            </RangeSliderTrack>
          </RangeSliderControl>
        </RangeSlider>
      </RangeSliderField>
    </div>
  );
}
