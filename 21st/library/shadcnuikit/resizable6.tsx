"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";

const pages = ["Getting started", "Installation", "Theming", "Components"];

function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState<number | null>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.borderBoxSize[0].inlineSize)),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export default function ResizableMinMaxDemo() {
  const [ref, width] = useWidth<HTMLDivElement>();
  return (
    <ResizableGroup className="h-64 w-full max-w-md rounded-lg border">
      <ResizablePane defaultSize="180px" minSize="140px" maxSize="240px">
        <div ref={ref} className="flex h-full flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">Docs</span>
            <Badge variant="secondary" className="tabular-nums">
              {width === null ? "180px" : `${width}px`}
            </Badge>
          </div>
          <ul className="text-muted-foreground flex flex-col gap-2 text-sm">
            {pages.map((page) => (
              <li key={page} className="truncate">
                {page}
              </li>
            ))}
          </ul>
        </div>
      </ResizablePane>
      <ResizableDivider variant="grip" aria-label="Resize docs navigation" />
      <ResizablePane minSize={30}>
        <div className="flex h-full flex-col justify-center gap-1 p-6">
          <span className="font-semibold">Getting started</span>
          <p className="text-muted-foreground text-sm">
            The navigation stays between 140px and 240px wide.
          </p>
        </div>
      </ResizablePane>
    </ResizableGroup>
  );
}
