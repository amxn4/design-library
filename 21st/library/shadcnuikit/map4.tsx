"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";

import { Map } from "@/components/ui/map";

type MapTheme = "site" | "light" | "dark";
type ResolvedTheme = Exclude<MapTheme, "site">;

const options: { value: MapTheme; label: string }[] = [
  { value: "site", label: "Site" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function MapThemeSwitcher() {
  const [theme, setTheme] = useState<MapTheme>("site");
  const { resolvedTheme } = useTheme();

  return (
    <div className="relative h-80 w-full max-w-xl overflow-hidden rounded-xl border">
      <Map
        center={[139.7671, 35.6812]}
        zoom={11}
        theme={theme === "site" ? (resolvedTheme as ResolvedTheme) : theme}
      />
      <SegmentedControl
        aria-label="Map theme"
        value={theme}
        onValueChange={(value) => value && setTheme(value)}
        className="bg-background/90 absolute top-3 left-3 isolate z-10 inline-flex rounded-lg border p-0.5 shadow-sm backdrop-blur-sm"
      >
        <SegmentedControlIndicator className="bg-muted absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md transition-all duration-200 data-[activation-direction=none]:transition-none" />
        {options.map((option) => (
          <SegmentedControlItem
            key={option.value}
            value={option.value}
            className="text-muted-foreground data-checked:text-foreground focus-visible:ring-ring/50 h-7 rounded-md px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2"
          >
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}
