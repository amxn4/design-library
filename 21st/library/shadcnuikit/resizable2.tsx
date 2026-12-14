"use client";

import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

export default function ResizableVerticalDemo() {
  return (
    <ResizableGroup
      orientation="vertical"
      className="h-64 w-full max-w-md rounded-lg border"
    >
      <ResizablePane defaultSize={25} minSize={15}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Header</span>
        </div>
      </ResizablePane>
      <ResizableDivider aria-label="Resize header" />
      <ResizablePane minSize={30}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Content</span>
        </div>
      </ResizablePane>
    </ResizableGroup>
  );
}
