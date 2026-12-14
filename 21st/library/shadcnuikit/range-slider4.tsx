"use client";

import * as React from "react";
import { Volume2Icon, VolumeXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderIndicator,
  RangeSliderThumb,
  RangeSliderTrack,
} from "@/components/ui/range-slider";

export default function RangeSliderVolume() {
  const [volume, setVolume] = React.useState(60);

  return (
    <div className="flex w-full max-w-sm items-center gap-2">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Mute"
        onClick={() => setVolume(0)}
      >
        <VolumeXIcon />
      </Button>
      <RangeSlider value={volume} onValueChange={setVolume}>
        <RangeSliderControl>
          <RangeSliderTrack>
            <RangeSliderIndicator />
            <RangeSliderThumb aria-label="Volume" />
          </RangeSliderTrack>
        </RangeSliderControl>
      </RangeSlider>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Maximum volume"
        onClick={() => setVolume(100)}
      >
        <Volume2Icon />
      </Button>
    </div>
  );
}
