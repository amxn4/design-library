"use client";

import * as React from "react";
import {
  ArchiveIcon,
  BriefcaseIcon,
  FolderIcon,
  InboxIcon,
  Trash2Icon,
} from "lucide-react";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  type TreeItemData,
} from "@/components/ui/tree";

const icons: Record<string, React.ElementType> = {
  inbox: InboxIcon,
  projects: BriefcaseIcon,
  archive: ArchiveIcon,
  trash: Trash2Icon,
};

const items: TreeItemData[] = [
  {
    value: "inbox",
    label: "Inbox",
    children: [
      { value: "updates", label: "Updates" },
      { value: "forums", label: "Forums" },
      { value: "promotions", label: "Promotions" },
    ],
  },
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "website", label: "Website" },
      { value: "mobile", label: "Mobile app" },
    ],
  },
  { value: "archive", label: "Archive" },
  { value: "trash", label: "Trash" },
];

function Items({ items }: { items: TreeItemData[] }) {
  return items.map((item) => {
    const Icon = icons[item.value] ?? FolderIcon;
    return (
      <TreeItem key={item.value} value={item.value}>
        <TreeItemLabel>
          {item.children && <TreeItemIndicator />}
          <Icon aria-hidden="true" />
          <span>{item.label}</span>
        </TreeItemLabel>
        {item.children && (
          <TreeGroup>
            <Items items={item.children} />
          </TreeGroup>
        )}
      </TreeItem>
    );
  });
}

export default function TreeMultipleSelection() {
  const [value, setValue] = React.useState<string[]>(["updates", "website"]);

  return (
    <div className="flex w-full max-w-64 flex-col gap-3">
      <Tree
        aria-label="Folders"
        items={items}
        mode="multiple"
        value={value}
        onValueChange={setValue}
        expandOnPress={false}
        defaultExpanded={["inbox", "projects"]}
      >
        <Items items={items} />
      </Tree>
      <p className="text-muted-foreground border-t px-2 pt-3 text-xs">
        {value.length} selected. Hold ⌘ or Ctrl to add, Shift for a range.
      </p>
    </div>
  );
}
