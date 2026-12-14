"use client";

import * as React from "react";
import { SnowflakeIcon, SunIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  RangeSlider,
  RangeSliderControl,
  RangeSliderField,
  RangeSliderLabel,
  RangeSliderThumb,
  RangeSliderTrack,
} from "@/components/ui/range-slider";

const levels = [
  { max: 18, label: "Cool", className: "text-success" },
  { max: 24, label: "Comfortable", className: "text-warning" },
  { max: 30, label: "Warm", className: "text-destructive" },
];

export default function RangeSliderTemperature() {
  const [value, setValue] = React.useState(21);
  const level = levels.find((item) => value <= item.max) ?? levels[2];

  return (
    <RangeSliderField className="w-full max-w-sm">
      <RangeSlider
        value={value}
        onValueChange={setValue}
        min={12}
        max={30}
        step={0.5}
        format={{ style: "unit", unit: "celsius" }}
      >
        <div className="flex items-end justify-between">
          <RangeSliderLabel>Thermostat</RangeSliderLabel>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold tabular-nums">{value}°C</span>
            <span className={cn("text-xs font-medium", level.className)}>
              {level.label}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SnowflakeIcon className="text-muted-foreground size-4 shrink-0" />
          <RangeSliderControl>
            <RangeSliderTrack className="from-success via-warning to-destructive bg-linear-to-r data-[orientation=horizontal]:h-2 rtl:bg-linear-to-l">
              <RangeSliderThumb className="border-background bg-foreground size-5 border-[3px]" />
            </RangeSliderTrack>
          </RangeSliderControl>
          <SunIcon className="text-muted-foreground size-4 shrink-0" />
        </div>
      </RangeSlider>
    </RangeSliderField>
  );
}
