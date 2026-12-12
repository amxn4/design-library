import { FileCodeIcon, FilePenIcon, FilePlusIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

type FileStep = {
  path: string;
  verb: "Read" | "Edited" | "Created";
  added?: number;
  removed?: number;
};

const files: FileStep[] = [
  { path: "app/pricing/page.tsx", verb: "Read" },
  { path: "components/plan-card.tsx", verb: "Edited", added: 12, removed: 4 },
  { path: "lib/annual-discount.ts", verb: "Created", added: 18, removed: 0 },
];

const icons = { Read: FileCodeIcon, Edited: FilePenIcon, Created: FilePlusIcon };

export default function TaskFileLinksDemo() {
  return (
    <Trace className="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceTitle>Added an annual discount to the pricing cards</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          {files.map((file) => {
            const Icon = icons[file.verb];
            return (
              <a key={file.path} href={`#${file.path}`}>
                <TraceLine>
                  <TraceIcon>
                    <Icon />
                  </TraceIcon>
                  <TraceTitle>
                    {file.verb} <span className="font-mono text-xs">{file.path}</span>
                  </TraceTitle>
                  {file.added !== undefined && (
                    <span className="ms-auto flex shrink-0 gap-1">
                      <Badge variant="secondary" className="text-success font-mono">
                        +{file.added}
                        <span className="sr-only"> lines added</span>
                      </Badge>
                      {file.removed ? (
                        <Badge variant="secondary" className="text-destructive font-mono">
                          -{file.removed}
                          <span className="sr-only"> lines removed</span>
                        </Badge>
                      ) : null}
                    </span>
                  )}
                </TraceLine>
              </a>
            );
          })}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
