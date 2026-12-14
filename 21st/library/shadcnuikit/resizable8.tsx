"use client";

import * as React from "react";

import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

const shortcuts = [
  { keys: ["←", "→"], label: "Move 5%" },
  { keys: ["Shift", "←"], label: "Move 25%" },
  { keys: ["Home", "End"], label: "Min or max" },
  { keys: ["Enter"], label: "Collapse" },
];

export default function ResizableKeyboardDemo() {
  const [layout, setLayout] = React.useState([50, 50]);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ResizableGroup
        step={5}
        largeStep={25}
        onLayoutChange={setLayout}
        className="h-44 rounded-lg border"
      >
        <ResizablePane defaultSize={50} minSize={20} collapsible>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-4">
            <span className="font-semibold">Original</span>
            <span className="text-muted-foreground text-sm tabular-nums">
              {Math.round(layout[0])}%
            </span>
          </div>
        </ResizablePane>
        <ResizableDivider variant="grip" aria-label="Resize original" />
        <ResizablePane defaultSize={50} minSize={20}>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-4">
            <span className="font-semibold">Changes</span>
            <span className="text-muted-foreground text-sm tabular-nums">
              {Math.round(layout[1])}%
            </span>
          </div>
        </ResizablePane>
      </ResizableGroup>
      <ul className="text-muted-foreground grid grid-cols-2 gap-2 text-xs">
        {shortcuts.map((shortcut) => (
          <li key={shortcut.label} className="flex items-center gap-2">
            <KbdGroup>
              {shortcut.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </KbdGroup>
            {shortcut.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
