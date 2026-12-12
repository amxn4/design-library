"use client";

import * as React from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
  createResizableController,
} from "@/components/ui/resizable-panels";

const sections = ["Introduction", "Installation", "Usage", "API reference"];

export default function ResizablePersistedDemo() {
  const [controller] = React.useState(createResizableController);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ResizableGroup
        autoSaveId="resizable-persisted-demo"
        controller={controller}
        className="h-56 rounded-lg border"
      >
        <ResizablePane
          id="persisted-outline"
          defaultSize={35}
          minSize={20}
          maxSize={60}
        >
          <div className="flex h-full flex-col gap-3 p-4">
            <span className="text-sm font-semibold">Outline</span>
            <ul className="text-muted-foreground flex flex-col gap-2 text-sm">
              {sections.map((section) => (
                <li key={section} className="truncate">
                  {section}
                </li>
              ))}
            </ul>
          </div>
        </ResizablePane>
        <ResizableDivider variant="grip" aria-label="Resize outline" />
        <ResizablePane id="persisted-content" minSize={30}>
          <div className="flex h-full flex-col justify-center gap-1 p-6">
            <span className="font-semibold">Introduction</span>
            <p className="text-muted-foreground text-sm">
              Resize the outline, then reload the page. The layout is saved in
              local storage.
            </p>
          </div>
        </ResizablePane>
      </ResizableGroup>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => controller.setLayout([35, 65])}
      >
        <RotateCcwIcon />
        Reset layout
      </Button>
    </div>
  );
}
