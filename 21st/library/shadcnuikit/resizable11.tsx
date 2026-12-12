"use client";

import { Badge } from "@/components/ui/badge";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

const panes = [
  { id: "tracking-files", label: "Files", defaultSize: 25 },
  { id: "tracking-editor", label: "Editor", defaultSize: 50 },
  { id: "tracking-preview", label: "Preview", defaultSize: 25 },
];

export default function ResizableSizeTrackingDemo() {
  return (
    <ResizableGroup className="h-52 w-full max-w-md rounded-lg border">
      {panes.map((pane, index) => [
        index > 0 && (
          <ResizableDivider
            key={`${pane.id}-divider`}
            variant="pill"
            aria-label={`Resize ${panes[index - 1].label.toLowerCase()}`}
          />
        ),
        <ResizablePane
          key={pane.id}
          id={pane.id}
          defaultSize={pane.defaultSize}
          minSize={15}
        >
          {(state) => (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-3">
              <span className="truncate text-sm font-semibold">
                {pane.label}
              </span>
              <Badge variant="secondary" className="tabular-nums">
                {Math.round(state.size)}%
              </Badge>
            </div>
          )}
        </ResizablePane>,
      ])}
    </ResizableGroup>
  );
}
