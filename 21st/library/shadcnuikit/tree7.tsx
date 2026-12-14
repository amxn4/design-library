"use client";

import * as React from "react";
import {
  ChevronRightIcon,
  DatabaseIcon,
  FileJsonIcon,
  LoaderCircleIcon,
  RotateCwIcon,
} from "lucide-react";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from "@/components/ui/tree";

type Node = { value: string; label: string; branch?: boolean };

const top: Node[] = [
  { value: "users", label: "users", branch: true },
  { value: "orders", label: "orders", branch: true },
  { value: "archive", label: "archive", branch: true },
];

const prefixes: Record<string, string> = { users: "user", orders: "order", archive: "backup" };

let archiveAsked = false;

async function fetchChildren(value: string, signal: AbortSignal) {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 800);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
  if (value === "archive" && !archiveAsked) {
    archiveAsked = true;
    throw new Error("Network error");
  }
  return Array.from({ length: 3 }, (_, index) => ({
    value: `${value}/${index + 1}`,
    label: `${prefixes[value]}_${index + 1}.json`,
  }));
}

function Items({ items, loaded }: { items: Node[]; loaded: Record<string, Node[]> }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value} branch={item.branch}>
      <TreeItemLabel className="data-failed:text-destructive">
        {item.branch ? (
          <>
            <TreeItemIndicator className="data-loading:rotate-0 data-failed:rotate-0">
              {(state) =>
                state.loading ? (
                  <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
                ) : state.failed ? (
                  <RotateCwIcon aria-hidden="true" className="text-destructive" />
                ) : (
                  <ChevronRightIcon aria-hidden="true" />
                )
              }
            </TreeItemIndicator>
            <DatabaseIcon aria-hidden="true" />
          </>
        ) : (
          <FileJsonIcon aria-hidden="true" />
        )}
        <span>{item.label}</span>
      </TreeItemLabel>
      {loaded[item.value] && (
        <TreeGroup>
          <Items items={loaded[item.value]} loaded={loaded} />
        </TreeGroup>
      )}
    </TreeItem>
  ));
}

export default function TreeLazyLoading() {
  const [loaded, setLoaded] = React.useState<Record<string, Node[]>>({});

  return (
    <Tree
      aria-label="Database"
      className="max-w-64"
      loadChildren={async (value, { signal }) => {
        const children = await fetchChildren(value, signal);
        setLoaded((current) => ({ ...current, [value]: children }));
      }}
      announcement={({ type, label }) =>
        ({
          expanded: "Expanded",
          collapsed: "Collapsed",
          loading: `Loading ${label}`,
          "load-failed": `${label} didn't load. Try again.`,
        })[type]
      }
    >
      <Items items={top} loaded={loaded} />
    </Tree>
  );
}
