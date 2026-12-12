"use client";

import {
  ColorPicker,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "@/components/ui/color-picker";
import { Label } from "@/components/ui/label";

const presets = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#64748b",
];

export default function ColorPickerPresets() {
  return (
    <ColorPicker aria-label="Label color" space="srgb" format="hex" defaultValue="#0ea5e9">
      <ColorPickerSwatches aria-label="Presets" className="grid grid-cols-5 gap-3">
        {presets.map((preset) => (
          <ColorPickerSwatchItem key={preset} value={preset} className="size-full aspect-square" />
        ))}
      </ColorPickerSwatches>
      <div className="flex items-end gap-2">
        {(["red", "green", "blue"] as const).map((channel) => (
          <div key={channel} className="flex flex-1 flex-col gap-1.5">
            <Label className="text-muted-foreground text-xs">{channel[0].toUpperCase()}</Label>
            <ColorPickerChannelInput channel={channel} />
          </div>
        ))}
        <ColorPickerEyeDropper aria-label="Pick from screen" />
      </div>
    </ColorPicker>
  );
}
