"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataGrid, DataGridTable, type DataGridColumn } from "@/components/ui/data-grid";

type Line = {
  id: string;
  category: string;
  owner: string;
  budget: number;
  actual: number;
};

const initialLines: Line[] = [
  { id: "b1", category: "Cloud hosting", owner: "Platform", budget: 18000, actual: 19650 },
  { id: "b2", category: "Paid search", owner: "Marketing", budget: 12000, actual: 9800 },
  { id: "b3", category: "Contractors", owner: "Engineering", budget: 24000, actual: 22100 },
  { id: "b4", category: "Events", owner: "Marketing", budget: 8000, actual: 8950 },
  { id: "b5", category: "Software licenses", owner: "Operations", budget: 6500, actual: 6120 },
  { id: "b6", category: "Recruiting", owner: "People", budget: 9000, actual: 4300 },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const columns: DataGridColumn<Line>[] = [
  { id: "category", header: "Category", value: (l) => l.category, editable: true, width: 170, pinned: true },
  { id: "owner", header: "Owner", value: (l) => l.owner, options: ["Platform", "Marketing", "Engineering", "Operations", "People"], editable: true, width: 130 },
  { id: "budget", header: "Budget", type: "number", value: (l) => l.budget, text: (l) => money.format(l.budget), editable: true, width: 120 },
  { id: "actual", header: "Actual", type: "number", value: (l) => l.actual, text: (l) => money.format(l.actual), editable: true, width: 120 },
  {
    id: "variance",
    header: "Variance",
    type: "number",
    value: (l) => l.budget - l.actual,
    text: (l) => money.format(l.budget - l.actual),
    width: 120,
    cell: (l) => (
      <span className={l.actual > l.budget ? "font-medium text-destructive" : "text-muted-foreground"}>
        {money.format(l.budget - l.actual)}
      </span>
    ),
  },
  {
    id: "used",
    header: "Used",
    type: "number",
    value: (l) => Math.round((l.actual / l.budget) * 100),
    width: 90,
    cell: (l) => {
      const used = Math.round((l.actual / l.budget) * 100);
      return <Badge variant={used > 100 ? "destructive" : used > 90 ? "outline" : "secondary"}>{used}%</Badge>;
    },
  },
];

export default function DataGridBudgetPlanner() {
  const [lines, setLines] = React.useState(initialLines);
  const budget = lines.reduce((sum, l) => sum + l.budget, 0);
  const actual = lines.reduce((sum, l) => sum + l.actual, 0);

  return (
    <Card className="w-full gap-4">
      <CardHeader>
        <CardTitle>Q4 budget</CardTitle>
        <CardDescription>Edit budgets and actuals in place, or paste a column from a spreadsheet.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <DataGrid
          label="Q4 budget"
          rows={lines}
          columns={columns}
          getRowId={(l) => l.id}
          getRowLabel={(l) => l.category}
          defaultSort={[{ id: "variance", desc: false }]}
          onCellEdit={({ rowId, columnId, value }) => {
            if ((columnId === "budget" || columnId === "actual") && typeof value === "number" && value < 0) {
              return "Amounts can't be negative";
            }
            setLines((current) => current.map((l) => (l.id === rowId ? { ...l, [columnId]: value } : l)));
          }}
        >
          <DataGridTable />
        </DataGrid>
        <dl className="grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Budget</dt>
            <dd className="font-semibold tabular-nums">{money.format(budget)}</dd>
          </div>
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Actual</dt>
            <dd className="font-semibold tabular-nums">{money.format(actual)}</dd>
          </div>
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <dt className="text-xs text-muted-foreground">Remaining</dt>
            <dd className={budget - actual < 0 ? "font-semibold text-destructive tabular-nums" : "font-semibold tabular-nums"}>
              {money.format(budget - actual)}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
