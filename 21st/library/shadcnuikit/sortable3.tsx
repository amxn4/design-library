"use client";

import { CodeIcon, FileTextIcon, ImageIcon, PaletteIcon, TableIcon } from "lucide-react";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Sortable, SortableContent, SortableItem } from "@/components/ui/sortable";

const tabs = [
  { id: "readme", title: "README.md", icon: FileTextIcon },
  { id: "app", title: "app.tsx", icon: CodeIcon },
  { id: "theme", title: "theme.css", icon: PaletteIcon },
  { id: "data", title: "users.csv", icon: TableIcon },
  { id: "logo", title: "logo.svg", icon: ImageIcon },
];

const byId = new Map(tabs.map((tab) => [tab.id, tab]));

export default function SortableEditorTabs() {
  return (
    <Sortable
      orientation="horizontal"
      preview
      defaultValue={tabs.map((tab) => tab.id)}
      getItemLabel={(id) => byId.get(id)?.title}
      className="max-w-xl"
    >
      <ScrollArea className="bg-muted/50 rounded-lg border contain-inline-size">
        <SortableContent aria-label="Open files" className="w-max gap-1.5 p-1.5">
          {({ order }) =>
            order.map((id) => {
              const tab = byId.get(id)!;
              const Icon = tab.icon;
              return (
                <SortableItem
                  key={id}
                  value={id}
                  className="bg-background flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium shadow-xs"
                >
                  <Icon className="text-muted-foreground size-3.5" aria-hidden="true" />
                  {tab.title}
                </SortableItem>
              );
            })
          }
        </SortableContent>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <p className="text-muted-foreground mt-3 text-xs">Drag a tab, or focus one and press Space, then Left or Right.</p>
    </Sortable>
  );
}
