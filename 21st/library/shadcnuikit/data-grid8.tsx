"use client";

import { Badge } from "@/components/ui/badge";
import { DataGrid, DataGridGroupBy, DataGridTable, type DataGridColumn } from "@/components/ui/data-grid";

type Task = {
  id: string;
  title: string;
  status: "Backlog" | "In progress" | "In review" | "Done";
  priority: "Low" | "Medium" | "High";
  assignee: string;
  estimate: number;
};

const tasks: Task[] = [
  { id: "T-101", title: "Audit onboarding emails", status: "Backlog", priority: "Low", assignee: "Maya", estimate: 3 },
  { id: "T-102", title: "Add SSO to admin console", status: "In progress", priority: "High", assignee: "Omar", estimate: 8 },
  { id: "T-103", title: "Fix invoice rounding", status: "In review", priority: "High", assignee: "Lena", estimate: 2 },
  { id: "T-104", title: "Dark mode for reports", status: "In progress", priority: "Medium", assignee: "Maya", estimate: 5 },
  { id: "T-105", title: "Migrate cron jobs", status: "Done", priority: "Medium", assignee: "Theo", estimate: 5 },
  { id: "T-106", title: "Usage based pricing page", status: "Backlog", priority: "Medium", assignee: "Lena", estimate: 3 },
  { id: "T-107", title: "Rate limit public API", status: "In review", priority: "High", assignee: "Omar", estimate: 3 },
  { id: "T-108", title: "Archive old workspaces", status: "Done", priority: "Low", assignee: "Theo", estimate: 1 },
  { id: "T-109", title: "Export audit log to CSV", status: "In progress", priority: "Low", assignee: "Lena", estimate: 2 },
];

const columns: DataGridColumn<Task>[] = [
  { id: "id", header: "Task", value: (t) => t.id, width: 90, className: "font-mono text-muted-foreground" },
  { id: "title", header: "Title", value: (t) => t.title, width: 220 },
  { id: "status", header: "Status", value: (t) => t.status, options: ["Backlog", "In progress", "In review", "Done"], width: 130 },
  {
    id: "priority",
    header: "Priority",
    value: (t) => t.priority,
    options: ["Low", "Medium", "High"],
    width: 110,
    cell: (t) => <Badge variant={t.priority === "High" ? "default" : t.priority === "Medium" ? "secondary" : "outline"}>{t.priority}</Badge>,
  },
  { id: "assignee", header: "Assignee", value: (t) => t.assignee, groupable: true, width: 120 },
  { id: "estimate", header: "Points", type: "number", value: (t) => t.estimate, width: 90 },
];

export default function DataGridGrouping() {
  return (
    <DataGrid label="Sprint tasks" rows={tasks} columns={columns} getRowId={(t) => t.id} defaultGroupBy="status">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Enter or a click opens and closes a group.</p>
        <DataGridGroupBy />
      </div>
      <DataGridTable />
    </DataGrid>
  );
}
