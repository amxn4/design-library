"use client";

import * as React from "react";

import { Label } from "@/components/ui/label";
import { Masonry } from "@/components/ui/masonry";
import { Slider } from "@/components/ui/slider";

const tiles = [120, 180, 96, 150, 210, 110, 170, 130, 190, 100, 160, 140].map(
  (height, index) => ({ id: index + 1, height }),
);

export default function MasonryColumnsAndGap() {
  const [columns, setColumns] = React.useState(3);
  const [gap, setGap] = React.useState(12);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label id="masonry-columns">Columns</Label>
            <span className="text-muted-foreground text-sm tabular-nums">
              {columns}
            </span>
          </div>
          <Slider
            aria-labelledby="masonry-columns"
            min={1}
            max={5}
            step={1}
            value={[columns]}
            onValueChange={([value]) => setColumns(value)}
          />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label id="masonry-gap">Gap</Label>
            <span className="text-muted-foreground text-sm tabular-nums">
              {gap}px
            </span>
          </div>
          <Slider
            aria-labelledby="masonry-gap"
            min={0}
            max={32}
            step={4}
            value={[gap]}
            onValueChange={([value]) => setGap(value)}
          />
        </div>
      </div>
      <Masonry aria-label="Tiles" columns={columns} gap={gap}>
        {tiles.map((tile) => (
          <div
            key={tile.id}
            style={{ height: tile.height }}
            className="bg-muted text-muted-foreground flex items-center justify-center rounded-lg text-sm font-medium tabular-nums"
          >
            {tile.id}
          </div>
        ))}
      </Masonry>
    </div>
  );
}
