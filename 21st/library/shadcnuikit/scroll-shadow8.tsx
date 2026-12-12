"use client";

import * as React from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollShadow } from "@/components/ui/scroll-shadow";

const files = [
  "brand-guidelines.pdf",
  "q4-roadmap.key",
  "invoice-1042.pdf",
  "team-photo.jpg",
  "pricing-table.xlsx",
  "launch-video.mp4",
  "contract-draft.docx",
  "logo-pack.zip",
  "user-interviews.csv",
  "wireframes.fig",
];

export default function ScrollShadowDynamicContent() {
  const [count, setCount] = React.useState(3);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          Attachments{" "}
          <span className="text-muted-foreground tabular-nums">{count}</span>
        </span>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Remove file"
            disabled={count === 0}
            onClick={() => setCount((value) => value - 1)}
          >
            <MinusIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Add file"
            disabled={count === files.length}
            onClick={() => setCount((value) => value + 1)}
          >
            <PlusIcon />
          </Button>
        </div>
      </div>
      <ScrollShadow aria-label="Attachments" className="h-44 rounded-xl border bg-card">
        <ul className="flex flex-col p-1.5">
          {files.slice(0, count).map((file) => (
            <li key={file} className="rounded-md px-2.5 py-2 text-sm">
              {file}
            </li>
          ))}
        </ul>
      </ScrollShadow>
      <p className="text-xs text-muted-foreground">
        Add files until the list overflows. The fade appears only then.
      </p>
    </div>
  );
}
