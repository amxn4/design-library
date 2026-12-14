"use client";

import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

export default function ResizableNestedDemo() {
  return (
    <ResizableGroup className="h-64 w-full max-w-md rounded-lg border">
      <ResizablePane defaultSize={50} minSize={20}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">One</span>
        </div>
      </ResizablePane>
      <ResizableDivider aria-label="Resize panel one" />
      <ResizablePane minSize={20}>
        <ResizableGroup orientation="vertical">
          <ResizablePane defaultSize={25} minSize={15}>
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-semibold">Two</span>
            </div>
          </ResizablePane>
          <ResizableDivider aria-label="Resize panel two" />
          <ResizablePane minSize={15}>
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-semibold">Three</span>
            </div>
          </ResizablePane>
        </ResizableGroup>
      </ResizablePane>
    </ResizableGroup>
  );
}
