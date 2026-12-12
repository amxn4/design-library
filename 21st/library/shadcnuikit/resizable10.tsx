"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";
import { cn } from "@/lib/utils";

const presets = [
  { label: "25 / 75", layout: [25, 75] },
  { label: "50 / 50", layout: [50, 50] },
  { label: "75 / 25", layout: [75, 25] },
];

export default function ResizableControlledDemo() {
  const [layout, setLayout] = React.useState([25, 75]);
  const current = layout.map(Math.round).join(" / ");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <ButtonGroup aria-label="Layout presets">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              variant="outline"
              size="sm"
              aria-pressed={current === preset.label}
              className={cn(
                "tabular-nums",
                current === preset.label && "bg-accent text-accent-foreground",
              )}
              onClick={() => setLayout(preset.layout)}
            >
              {preset.label}
            </Button>
          ))}
        </ButtonGroup>
        <span className="text-muted-foreground text-xs tabular-nums">
          {current}
        </span>
      </div>
      <ResizableGroup
        layout={layout}
        onLayoutChange={setLayout}
        className="h-48 rounded-lg border"
      >
        <ResizablePane minSize={15}>
          <div className="flex h-full items-center justify-center p-6">
            <span className="font-semibold">Preview</span>
          </div>
        </ResizablePane>
        <ResizableDivider aria-label="Resize preview" />
        <ResizablePane minSize={15}>
          <div className="flex h-full items-center justify-center p-6">
            <span className="font-semibold">Properties</span>
          </div>
        </ResizablePane>
      </ResizableGroup>
    </div>
  );
}
