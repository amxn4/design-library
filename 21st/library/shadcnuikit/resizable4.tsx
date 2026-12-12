"use client";

import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

export default function ResizableGripDemo() {
  return (
    <ResizableGroup className="h-64 w-full max-w-md rounded-lg border">
      <ResizablePane defaultSize={40} minSize={20}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Sidebar</span>
        </div>
      </ResizablePane>
      <ResizableDivider variant="grip" aria-label="Resize sidebar" />
      <ResizablePane minSize={30}>
        <ResizableGroup orientation="vertical">
          <ResizablePane defaultSize={60} minSize={20}>
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-semibold">Editor</span>
            </div>
          </ResizablePane>
          <ResizableDivider variant="grip" aria-label="Resize editor" />
          <ResizablePane minSize={20}>
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-semibold">Console</span>
            </div>
          </ResizablePane>
        </ResizableGroup>
      </ResizablePane>
    </ResizableGroup>
  );
}
