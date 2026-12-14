"use client";

import * as React from "react";
import { MoveIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Sortable, SortableContent, SortableItem } from "@/components/ui/sortable";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const widgets: Record<string, { title: string; value: string; change: string; up: boolean }> = {
  revenue: { title: "Revenue", value: "$48,290", change: "+12.4%", up: true },
  users: { title: "Active users", value: "3,812", change: "+5.1%", up: true },
  conversion: { title: "Conversion", value: "4.6%", change: "-0.8%", up: false },
  orders: { title: "Orders", value: "1,204", change: "+9.7%", up: true },
  refunds: { title: "Refunds", value: "38", change: "-14.2%", up: false },
  session: { title: "Avg. session", value: "6m 12s", change: "+2.3%", up: true },
};

export default function SortableDashboardWidgets() {
  const [editing, setEditing] = React.useState(true);

  return (
    <div className="w-full max-w-lg">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium">Overview</p>
        <div className="flex items-center gap-2">
          <Label htmlFor="sortable-edit-layout" className="text-muted-foreground text-xs font-normal">
            Edit layout
          </Label>
          <Switch id="sortable-edit-layout" size="sm" checked={editing} onCheckedChange={setEditing} />
        </div>
      </div>
      <Sortable
        orientation="grid"
        preview
        disabled={!editing}
        defaultValue={Object.keys(widgets)}
        getItemLabel={(id) => widgets[id]?.title}
        className="data-disabled:opacity-100"
      >
        <SortableContent aria-label="Dashboard widgets" className="grid-cols-2 gap-3 sm:grid-cols-3">
          {({ order }) =>
            order.map((id) => {
              const widget = widgets[id];
              const TrendIcon = widget.up ? TrendingUpIcon : TrendingDownIcon;
              return (
                <SortableItem
                  key={id}
                  value={id}
                  className={cn(
                    "bg-card space-y-2 rounded-xl border p-3",
                    "data-placeholder:bg-muted/50 data-placeholder:border-dashed data-placeholder:opacity-100 data-placeholder:*:invisible",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-muted-foreground truncate text-xs font-medium">{widget.title}</p>
                    {editing && <MoveIcon className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />}
                  </div>
                  <p className="text-xl font-semibold tabular-nums">{widget.value}</p>
                  <Badge variant="outline" className="tabular-nums">
                    <TrendIcon aria-hidden="true" />
                    {widget.change}
                  </Badge>
                </SortableItem>
              );
            })
          }
        </SortableContent>
      </Sortable>
      <p className="text-muted-foreground mt-3 text-xs">
        {editing ? "Drag a card to rearrange the dashboard." : "Turn on Edit layout to rearrange the cards."}
      </p>
    </div>
  );
}
