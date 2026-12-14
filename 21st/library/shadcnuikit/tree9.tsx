"use client";

import { MoonIcon, SearchIcon } from "lucide-react";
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
    value: "planets",
    label: "Planets",
    children: [
      { value: "mercury", label: "Mercury" },
      { value: "venus", label: "Venus" },
      { value: "earth", label: "Earth", children: [{ value: "moon", label: "The Moon" }] },
      {
        value: "mars",
        label: "Mars",
        children: [
          { value: "phobos", label: "Phobos" },
          { value: "deimos", label: "Deimos" },
        ],
      },
    ],
  },
  {
    value: "dwarf-planets",
    label: "Dwarf planets",
    children: [
      { value: "ceres", label: "Ceres" },
      { value: "pluto", label: "Pluto", children: [{ value: "charon", label: "Charon" }] },
    ],
  },
];

const moons = new Set(["moon", "phobos", "deimos", "charon"]);

function Items({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {item.children && <TreeItemIndicator />}
        <span>{item.label}</span>
        {moons.has(item.value) && <MoonIcon aria-hidden="true" className="ms-auto size-3.5" />}
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <Items items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ));
}

export default function TreeFindInPage() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-3">
      <p className="text-muted-foreground flex items-center gap-2 border-b px-2 pb-3 text-xs">
        <SearchIcon aria-hidden="true" className="size-3.5" />
        Press ⌘F and search for Phobos.
      </p>
      <Tree aria-label="Solar system" items={items} hiddenUntilFound>
        <Items items={items} />
      </Tree>
    </div>
  );
}
