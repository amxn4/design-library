"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Sortable, SortableContent, SortableItem, SortableItemHandle } from "@/components/ui/sortable";
import { cn } from "@/lib/utils";

const tasks = [
  { id: "t1", title: "Write release notes", tag: "Docs" },
  { id: "t2", title: "Fix checkout redirect", tag: "Bug" },
  { id: "t3", title: "Update pricing page", tag: "Marketing" },
  { id: "t4", title: "Review onboarding emails", tag: "Growth" },
  { id: "t5", title: "Add audit log export", tag: "Feature" },
  { id: "t6", title: "Rotate API keys", tag: "Security" },
];

const byId = new Map(tasks.map((task) => [task.id, task]));

export default function SortableGroupTasks() {
  const [selected, setSelected] = React.useState<string[]>(["t2", "t4"]);

  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => (checked ? [...current, id] : current.filter((key) => key !== id)));

  return (
    <Sortable
      handle
      defaultValue={tasks.map((task) => task.id)}
      getGroup={(id) => (selected.includes(id) ? selected : [id])}
      getItemLabel={(id) => byId.get(id)?.title}
      className="max-w-md"
    >
      <div className="mb-3 flex h-8 items-center justify-between gap-2">
        <p className="text-sm font-medium">
          Sprint backlog
          <span className="text-muted-foreground ms-2 font-normal">{selected.length} selected</span>
        </p>
        {selected.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
            Clear selection
          </Button>
        )}
      </div>
      <SortableContent aria-label="Sprint backlog" className="gap-1.5">
        {({ order }) =>
          order.map((id) => {
            const task = byId.get(id)!;
            const checked = selected.includes(id);
            return (
              <SortableItem
                key={id}
                value={id}
                className={cn(
                  "bg-card flex items-center gap-2 border py-1.5 ps-1.5 pe-3",
                  checked && "border-primary/40 bg-primary/5",
                )}
              >
                <SortableItemHandle />
                <Checkbox
                  aria-label={`Select ${task.title}`}
                  checked={checked}
                  onCheckedChange={(value) => toggle(id, value === true)}
                />
                <span className="flex-1 text-sm">{task.title}</span>
                <Badge variant="outline">{task.tag}</Badge>
              </SortableItem>
            );
          })
        }
      </SortableContent>
      <p className="text-muted-foreground mt-3 text-xs">Select a few tasks, then drag one of them to move them together.</p>
    </Sortable>
  );
}
