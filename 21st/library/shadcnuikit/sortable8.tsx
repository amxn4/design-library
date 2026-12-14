"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, ArrowUpToLineIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Sortable,
  SortableContent,
  SortableItem,
  SortableItemHandle,
  SortableItemMove,
} from "@/components/ui/sortable";

const steps = [
  { id: "freeze", title: "Freeze the main branch" },
  { id: "tests", title: "Run the end-to-end suite" },
  { id: "changelog", title: "Publish the changelog" },
  { id: "deploy", title: "Deploy to production" },
  { id: "announce", title: "Announce in the community" },
];

const byId = new Map(steps.map((step) => [step.id, step]));

export default function SortableReleaseChecklist() {
  const [order, setOrder] = React.useState(steps.map((step) => step.id));
  const [lastChange, setLastChange] = React.useState<string | null>(null);

  return (
    <Sortable
      handle
      value={order}
      onValueChange={(next, details) => {
        setOrder(next);
        setLastChange(`${details.reason} via ${details.source}`);
      }}
      getItemLabel={(id) => byId.get(id)?.title}
      className="max-w-md"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-medium">Release checklist</p>
        <Badge variant="secondary" className="font-mono text-[0.6875rem]">
          {lastChange ?? "No changes yet"}
        </Badge>
      </div>
      <SortableContent aria-label="Release checklist" className="gap-1.5">
        {({ order }) =>
          order.map((id) => {
            const step = byId.get(id)!;
            return (
              <SortableItem key={id} value={id} className="bg-card flex items-center gap-1 border p-1.5">
                {({ index }) => (
                  <>
                    <SortableItemHandle />
                    <span className="text-muted-foreground w-5 text-xs tabular-nums">{index + 1}.</span>
                    <span className="w-0 min-w-0 flex-1 truncate text-sm">{step.title}</span>
                    <SortableItemMove to="first" aria-label={`Move ${step.title} to top`}>
                      <ArrowUpToLineIcon aria-hidden="true" />
                    </SortableItemMove>
                    <SortableItemMove to="previous" aria-label={`Move ${step.title} up`}>
                      <ArrowUpIcon aria-hidden="true" />
                    </SortableItemMove>
                    <SortableItemMove to="next" aria-label={`Move ${step.title} down`}>
                      <ArrowDownIcon aria-hidden="true" />
                    </SortableItemMove>
                  </>
                )}
              </SortableItem>
            );
          })
        }
      </SortableContent>
    </Sortable>
  );
}
