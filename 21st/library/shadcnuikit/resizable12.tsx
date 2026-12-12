"use client";

import * as React from "react";

import { Label } from "@/components/ui/label";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";
import { Switch } from "@/components/ui/switch";

export default function ResizableLockedDemo() {
  const [locked, setLocked] = React.useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center gap-2">
        <Switch
          id="resizable-lock"
          checked={locked}
          onCheckedChange={setLocked}
        />
        <Label htmlFor="resizable-lock">Lock layout</Label>
      </div>
      <ResizableGroup disabled={locked} className="h-48 rounded-lg border">
        <ResizablePane minSize={15}>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-3">
            <span className="text-sm font-semibold">Pinned</span>
            <span className="text-muted-foreground text-xs">Fixed divider</span>
          </div>
        </ResizablePane>
        <ResizableDivider disabled aria-label="Resize pinned" />
        <ResizablePane minSize={15}>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-3">
            <span className="text-sm font-semibold">Inbox</span>
            <span className="text-muted-foreground text-xs">3 unread</span>
          </div>
        </ResizablePane>
        <ResizableDivider variant="grip" aria-label="Resize inbox" />
        <ResizablePane minSize={15}>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-3">
            <span className="text-sm font-semibold">Message</span>
            <span className="text-muted-foreground text-xs">From Ava Chen</span>
          </div>
        </ResizablePane>
      </ResizableGroup>
    </div>
  );
}
