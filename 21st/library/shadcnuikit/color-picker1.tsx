"use client";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from "@/components/ui/color-picker";

export default function ColorPickerDemo() {
  return (
    <ColorPicker aria-label="Brand color" defaultValue="#6366f1">
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <div className="flex items-center gap-2">
        <ColorPickerSwatch />
        <ColorPickerInput aria-label="Hex" />
        <ColorPickerEyeDropper aria-label="Pick from screen" />
      </div>
    </ColorPicker>
  );
}
