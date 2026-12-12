"use client";

import { useState } from "react";

import { Ripple } from "@/components/ui/ripple";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const filters = ["All", "Design", "Engineering", "Marketing", "Sales"];

export default function RippleFilterChips() {
  const [value, setValue] = useState<string[]>(["Design"]);

  return (
    <ToggleGroup
      type="multiple"
      variant="outline"
      value={value}
      onValueChange={setValue}
      spacing={2}
      className="flex-wrap justify-center"
    >
      {filters.map((filter) => (
        <ToggleGroupItem
          key={filter}
          value={filter}
          className="relative overflow-hidden rounded-full px-4"
        >
          <Ripple />
          {filter}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
