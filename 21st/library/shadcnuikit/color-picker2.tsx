"use client";

import * as React from "react";
import { formatColor, parseColor } from "@ui-sdk/core/color";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from "@/components/ui/color-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Format = "hex" | "srgb" | "hsl" | "oklch";

export default function ColorPickerWithAlpha() {
  const [format, setFormat] = React.useState<Format>("hex");
  const [value, setValue] = React.useState("#0ea5e999");

  const changeFormat = (next: Format) => {
    const color = parseColor(value);
    if (color) setValue(formatColor(color, next));
    setFormat(next);
  };

  return (
    <ColorPicker
      aria-label="Overlay color"
      format={format}
      value={value}
      onValueChange={setValue}
      className="w-72"
    >
      <ColorPickerArea />
      <div className="flex items-center gap-3">
        <ColorPickerEyeDropper aria-label="Pick from screen" />
        <div className="flex flex-1 flex-col gap-3">
          <ColorPickerSlider channel="hue" />
          <ColorPickerSlider channel="alpha" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Select value={format} onValueChange={(next) => changeFormat(next as Format)}>
          <SelectTrigger aria-label="Format" className="w-24 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hex">HEX</SelectItem>
            <SelectItem value="srgb">RGB</SelectItem>
            <SelectItem value="hsl">HSL</SelectItem>
            <SelectItem value="oklch">OKLCH</SelectItem>
          </SelectContent>
        </Select>
        <ColorPickerInput aria-label="Color value" />
        <ColorPickerSwatch />
      </div>
    </ColorPicker>
  );
}
