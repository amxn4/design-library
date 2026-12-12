"use client";

import * as React from "react";

import { Masonry } from "@/components/ui/masonry";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const tiles = [180, 90, 120, 100, 160, 140, 90, 200, 110, 130, 150, 100].map(
  (height, index) => ({ id: index + 1, height }),
);

export default function MasonryOrdering() {
  const [ordering, setOrdering] = React.useState<"balanced" | "sequential">(
    "balanced",
  );

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        aria-label="Ordering"
        value={ordering}
        onValueChange={(value) => {
          if (value) setOrdering(value as typeof ordering);
        }}
      >
        <ToggleGroupItem value="balanced">Balanced</ToggleGroupItem>
        <ToggleGroupItem value="sequential">Sequential</ToggleGroupItem>
      </ToggleGroup>
      <Masonry aria-label="Tiles" columns={3} gap={8} ordering={ordering}>
        {tiles.map((tile) => (
          <div
            key={tile.id}
            style={{ height: tile.height }}
            className="bg-muted text-muted-foreground flex items-center justify-center rounded-md text-sm font-medium tabular-nums"
          >
            {tile.id}
          </div>
        ))}
      </Masonry>
      <p className="text-muted-foreground text-center text-sm text-balance">
        {ordering === "balanced"
          ? "Each tile goes to the shortest column, so columns end at a similar height."
          : "Tiles fill columns left to right in turn, so rows keep their reading order."}
      </p>
    </div>
  );
}
