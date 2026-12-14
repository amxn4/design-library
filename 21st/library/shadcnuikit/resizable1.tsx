"use client";

import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

export default function ResizableHorizontalDemo() {
  return (
    <ResizableGroup className="h-52 w-full max-w-md rounded-lg border">
      <ResizablePane defaultSize={30} minSize={15}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Sidebar</span>
        </div>
      </ResizablePane>
      <ResizableDivider aria-label="Resize sidebar" />
      <ResizablePane minSize={30}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Content</span>
        </div>
      </ResizablePane>
    </ResizableGroup>
  );
}
