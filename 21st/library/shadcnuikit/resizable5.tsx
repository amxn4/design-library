"use client";

import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

export default function ResizablePillDemo() {
  return (
    <ResizableGroup className="h-64 w-full max-w-md rounded-lg border">
      <ResizablePane defaultSize={35} minSize={20}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Navigation</span>
        </div>
      </ResizablePane>
      <ResizableDivider variant="pill" aria-label="Resize navigation" />
      <ResizablePane minSize={30}>
        <ResizableGroup orientation="vertical">
          <ResizablePane defaultSize={30} minSize={20}>
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-semibold">Toolbar</span>
            </div>
          </ResizablePane>
          <ResizableDivider variant="pill" aria-label="Resize toolbar" />
          <ResizablePane minSize={30}>
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-semibold">Workspace</span>
            </div>
          </ResizablePane>
        </ResizableGroup>
      </ResizablePane>
    </ResizableGroup>
  );
}
