"use client";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from "@/components/ui/color-picker";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function ColorPickerPopover() {
  return (
    <ColorPicker aria-label="Background" defaultValue="#22c55e" className="w-auto">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-44 justify-start gap-2 px-2">
            <ColorPickerSwatch aria-hidden="true" className="size-5 rounded-sm" />
            <span>Background</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-64 flex-col gap-3 p-3">
          <ColorPickerArea />
          <ColorPickerSlider channel="hue" />
          <ColorPickerInput aria-label="Hex" />
        </PopoverContent>
      </Popover>
    </ColorPicker>
  );
}
