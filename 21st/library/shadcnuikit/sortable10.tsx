"use client";

import { FileTextIcon, FolderIcon } from "lucide-react";

import {
  SortableTree,
  SortableTreeContent,
  SortableTreeItem,
  type SortableTreeRow,
} from "@/components/ui/sortable";
import { cn } from "@/lib/utils";

const pages: Record<string, string> = {
  "getting-started": "Getting started",
  installation: "Installation",
  "project-setup": "Project setup",
  components: "Components",
  button: "Button",
  dialog: "Dialog",
  forms: "Forms",
  theming: "Theming",
  colors: "Colors",
  changelog: "Changelog",
};

const rows: SortableTreeRow[] = [
  { key: "getting-started", depth: 0 },
  { key: "installation", depth: 1 },
  { key: "project-setup", depth: 1 },
  { key: "components", depth: 0 },
  { key: "button", depth: 1 },
  { key: "dialog", depth: 1 },
  { key: "forms", depth: 1 },
  { key: "theming", depth: 0 },
  { key: "colors", depth: 1 },
  { key: "changelog", depth: 0 },
];

export default function SortableDocsOutline() {
  return (
    <SortableTree
      defaultValue={rows}
      maxDepth={2}
      indent={20}
      getItemLabel={(key) => pages[key]}
      className="bg-card max-w-xs rounded-xl border p-2"
    >
      <p className="text-muted-foreground px-2 pt-1 pb-2 text-xs font-medium">Docs navigation</p>
      <SortableTreeContent aria-label="Docs navigation" className="gap-0.5">
        {({ rows }) =>
          rows.map((row, index) => {
            const hasChildren = rows[index + 1]?.depth > row.depth;
            const Icon = hasChildren ? FolderIcon : FileTextIcon;
            return (
              <SortableTreeItem
                key={row.key}
                value={row.key}
                className="hover:bg-accent/60 data-grabbed:bg-background flex h-8 items-center gap-2 px-2 text-sm"
              >
                <Icon className="text-muted-foreground size-4" aria-hidden="true" />
                <span className={cn(hasChildren && "font-medium")}>{pages[row.key]}</span>
              </SortableTreeItem>
            );
          })
        }
      </SortableTreeContent>
      <p className="text-muted-foreground px-2 pt-2 text-xs">
        Drag sideways to nest a page. With the keyboard, use Left and Right while moving.
      </p>
    </SortableTree>
  );
}
