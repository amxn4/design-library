"use client";

import * as React from "react";
import { InboxIcon, RefreshCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataGrid, DataGridTable, type DataGridColumn } from "@/components/ui/data-grid";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Deploy = {
  id: string;
  service: string;
  branch: string;
  author: string;
  duration: number;
};

const deploys: Deploy[] = [
  { id: "d-4821", service: "api-gateway", branch: "main", author: "Nina", duration: 94 },
  { id: "d-4820", service: "billing-worker", branch: "fix/retry", author: "Arjun", duration: 61 },
  { id: "d-4819", service: "web-app", branch: "main", author: "Chen", duration: 182 },
  { id: "d-4818", service: "search-indexer", branch: "feat/facets", author: "Nina", duration: 127 },
];

const columns: DataGridColumn<Deploy>[] = [
  { id: "id", header: "Deploy", value: (d) => d.id, width: 100, className: "font-mono" },
  { id: "service", header: "Service", value: (d) => d.service, width: 150 },
  { id: "branch", header: "Branch", value: (d) => d.branch, width: 130 },
  { id: "author", header: "Author", value: (d) => d.author, width: 110 },
  { id: "duration", header: "Duration", type: "number", value: (d) => d.duration, text: (d) => `${Math.floor(d.duration / 60)}m ${d.duration % 60}s`, width: 110 },
];

type View = "data" | "loading" | "empty";

export default function DataGridStates() {
  const [view, setView] = React.useState<View>("loading");

  return (
    <DataGrid
      label="Recent deploys"
      rows={view === "data" ? deploys : []}
      columns={columns}
      getRowId={(d) => d.id}
      loading={view === "loading"}
      emptyState={
        <Empty className="gap-3 p-0">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <InboxIcon aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-sm">No deploys yet</EmptyTitle>
            <EmptyDescription className="text-xs">Push to a tracked branch to start one.</EmptyDescription>
          </EmptyHeader>
          <Button size="sm" variant="outline" onClick={() => setView("data")}>
            <RefreshCwIcon aria-hidden="true" />
            Refresh
          </Button>
        </Empty>
      }
    >
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={view}
        onValueChange={(value) => value && setView(value as View)}
        aria-label="Grid state"
        className="self-start"
      >
        <ToggleGroupItem value="loading">Loading</ToggleGroupItem>
        <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
        <ToggleGroupItem value="data">Data</ToggleGroupItem>
      </ToggleGroup>
      <DataGridTable />
    </DataGrid>
  );
}
