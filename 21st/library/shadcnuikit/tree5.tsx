"use client";

import * as React from "react";
import { BookOpenIcon, BoxIcon, HistoryIcon } from "lucide-react";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  type TreeItemData,
} from "@/components/ui/tree";

const icons: Record<string, React.ElementType> = {
  "getting-started": BookOpenIcon,
  components: BoxIcon,
  changelog: HistoryIcon,
};

const pages: TreeItemData[] = [
  {
    value: "getting-started",
    label: "Getting started",
    children: [
      { value: "introduction", label: "Introduction", href: "#introduction" },
      { value: "installation", label: "Installation", href: "#installation" },
    ],
  },
  {
    value: "components",
    label: "Components",
    children: [
      { value: "accordion", label: "Accordion", href: "#accordion" },
      { value: "dialog", label: "Dialog", href: "#dialog" },
      { value: "tree", label: "Tree", href: "#tree" },
    ],
  },
  { value: "changelog", label: "Changelog", href: "#changelog" },
];

const links = new Set(
  pages
    .flatMap((page) => [page, ...(page.children ?? [])])
    .filter((page) => page.href)
    .map((page) => page.value),
);

function Items({ items }: { items: TreeItemData[] }) {
  return items.map((item) => {
    const Icon = icons[item.value];
    return (
      <TreeItem key={item.value} value={item.value}>
        <TreeItemLabel render={item.href ? <a href={item.href} /> : undefined}>
          {item.children && <TreeItemIndicator />}
          {Icon && <Icon aria-hidden="true" />}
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

export default function TreeNavigation() {
  const [current, setCurrent] = React.useState("tree");

  return (
    <nav aria-label="Docs" className="w-full max-w-56">
      <Tree
        aria-label="Docs"
        items={pages}
        mode="none"
        current={current}
        onAction={(value, { event }) => {
          if (!links.has(value)) return;
          event?.preventDefault();
          setCurrent(value);
        }}
      >
        <Items items={pages} />
      </Tree>
    </nav>
  );
}
