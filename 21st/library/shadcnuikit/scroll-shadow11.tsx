"use client";

import * as React from "react";

import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const filters = [
  "Remote",
  "Full time",
  "Part time",
  "Contract",
  "Senior",
  "Junior",
  "Design",
  "Engineering",
  "Marketing",
  "Visa sponsor",
  "Equity",
  "4 day week",
];

export default function ScrollShadowFilterChips() {
  const [selected, setSelected] = React.useState<string[]>(["Remote", "Design"]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Job filters</span>
        <span className="text-xs text-muted-foreground">{selected.length} selected</span>
      </div>
      <ScrollShadow orientation="horizontal" hideScrollbar size={32}>
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="sm"
          spacing={2}
          value={selected}
          onValueChange={setSelected}
          aria-label="Job filters"
          className="py-1"
        >
          {filters.map((filter) => (
            <ToggleGroupItem
              key={filter}
              value={filter}
              className="rounded-full px-3 whitespace-nowrap data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {filter}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </ScrollShadow>
    </div>
  );
}
