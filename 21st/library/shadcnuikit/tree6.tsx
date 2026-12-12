"use client";

import * as React from "react";
import { LockIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  type TreeItemData,
} from "@/components/ui/tree";

const items: TreeItemData[] = [
  {
    value: "plans",
    label: "Plans",
    children: [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
      { value: "enterprise", label: "Enterprise", disabled: true },
    ],
  },
  {
    value: "legacy",
    label: "Legacy plans",
    disabled: true,
    children: [{ value: "starter", label: "Starter" }],
  },
  { value: "custom", label: "Custom" },
];

function Items({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value} disabled={item.disabled}>
      <TreeItemLabel>
        {item.children && <TreeItemIndicator />}
        <span>{item.label}</span>
        {item.disabled && <LockIcon aria-hidden="true" className="ms-auto size-3.5" />}
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <Items items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ));
}

export default function TreeDisabled() {
  const [focusable, setFocusable] = React.useState(true);

  return (
    <div className="flex w-full max-w-64 flex-col gap-3">
      <div className="flex items-center gap-2 border-b px-2 pb-3">
        <Switch id="tree-focusable" checked={focusable} onCheckedChange={setFocusable} />
        <Label htmlFor="tree-focusable">Focusable when disabled</Label>
      </div>
      <Tree
        aria-label="Plans"
        items={items}
        defaultExpanded={["plans"]}
        focusableWhenDisabled={focusable}
      >
        <Items items={items} />
      </Tree>
    </div>
  );
}
