"use client";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
} from "@/components/ui/color-picker";

export default function ColorPickerVertical() {
  return (
    <ColorPicker aria-label="Highlight" space="hsl" defaultValue="hsl(340 82% 52%)" className="w-72">
      <div className="flex gap-3">
        <ColorPickerArea className="h-auto flex-1" />
        <ColorPickerSlider channel="hue" orientation="vertical" />
        <ColorPickerSlider channel="alpha" orientation="vertical" />
      </div>
      <ColorPickerInput aria-label="HSL" />
    </ColorPicker>
  );
}
