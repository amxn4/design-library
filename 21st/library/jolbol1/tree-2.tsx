"use client";

import * as React from "react";
import { FileCodeIcon, LoaderCircleIcon } from "lucide-react";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  treeFromPaths,
  type TreeItemData,
} from "@/components/ui/tree";

const paths = [
  "src/index.ts",
  "src/lib/format.ts",
  "src/lib/parse.ts",
  "src/routes/home.tsx",
  "src/routes/about.tsx",
  "tests/",
  "package.json",
  "tsconfig.json",
];

const items = treeFromPaths(paths);
const files = new Set(paths.filter((path) => !path.endsWith("/")));

function Items({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {(state) => (
          <>
            {item.children ? <TreeItemIndicator /> : <FileCodeIcon aria-hidden="true" />}
            <span>{item.label}</span>
            {state.pending && (
              <LoaderCircleIcon aria-hidden="true" className="ms-auto animate-spin" />
            )}
          </>
        )}
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <Items items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ));
}

export default function TreeFilePaths() {
  const [opened, setOpened] = React.useState<string | null>(null);

  return (
    <div className="flex w-full max-w-64 flex-col gap-3">
      <Tree
        aria-label="Project"
        paths={paths}
        defaultExpanded={["src"]}
        defaultValue="src/index.ts"
        activation="automatic"
        onAction={async (value) => {
          if (!files.has(value)) return;
          await new Promise((resolve) => setTimeout(resolve, 600));
          setOpened(value);
        }}
      >
        <Items items={items} />
      </Tree>
      <p className="text-muted-foreground border-t px-2 pt-3 text-xs">
        {opened ? `Opened ${opened}` : "Click a file or press Enter to open it."}
      </p>
    </div>
  );
}
