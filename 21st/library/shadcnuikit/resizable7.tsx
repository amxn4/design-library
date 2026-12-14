"use client";

import * as React from "react";
import {
  FolderIcon,
  HomeIcon,
  InboxIcon,
  PanelLeftIcon,
  SettingsIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
  createResizableController,
} from "@/components/ui/resizable-panels";

const items = [
  { label: "Home", icon: HomeIcon },
  { label: "Inbox", icon: InboxIcon },
  { label: "Projects", icon: FolderIcon },
  { label: "Settings", icon: SettingsIcon },
];

export default function ResizableCollapsibleDemo() {
  const [controller] = React.useState(createResizableController);
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <ResizableGroup
      controller={controller}
      onLayoutChange={() => setCollapsed(controller.isCollapsed("rail-nav"))}
      className="h-64 w-full max-w-md rounded-lg border"
    >
      <ResizablePane
        id="rail-nav"
        defaultSize={35}
        minSize={25}
        maxSize={50}
        collapsible
        collapsedSize="52px"
        className="@container/pane"
      >
        <nav aria-label="Workspace" className="flex flex-col gap-1 p-2">
          {items.map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              size="sm"
              aria-label={item.label}
              className="justify-start @max-[8rem]/pane:size-8 @max-[8rem]/pane:justify-center"
            >
              <item.icon />
              <span className="truncate @max-[8rem]/pane:hidden">
                {item.label}
              </span>
            </Button>
          ))}
        </nav>
      </ResizablePane>
      <ResizableDivider aria-label="Resize navigation" />
      <ResizablePane minSize={40}>
        <div className="flex h-full flex-col items-start gap-3 p-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              collapsed
                ? controller.expand("rail-nav")
                : controller.collapse("rail-nav")
            }
          >
            <PanelLeftIcon />
            {collapsed ? "Expand" : "Collapse"}
          </Button>
          <p className="text-muted-foreground text-sm">
            Drag the divider past the minimum, double click it, or focus it and
            press Enter to collapse the navigation to an icon rail.
          </p>
        </div>
      </ResizablePane>
    </ResizableGroup>
  );
}
