"use client";

import * as React from "react";
import { MailIcon, Trash2Icon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataGrid,
  DataGridPagination,
  DataGridSelection,
  DataGridTable,
  type DataGridColumn,
} from "@/components/ui/data-grid";

type Invoice = {
  id: string;
  client: string;
  status: "Paid" | "Pending" | "Overdue";
  amount: number;
  due: string;
};

const clients = ["Acme Corp", "Globex", "Initech", "Umbrella", "Hooli", "Stark Industries", "Wayne Enterprises", "Soylent"];
const statuses: Invoice["status"][] = ["Paid", "Pending", "Overdue", "Paid", "Pending"];

const invoices: Invoice[] = Array.from({ length: 24 }, (_, i) => ({
  id: `INV-${String(2041 + i)}`,
  client: clients[(i * 5) % clients.length],
  status: statuses[(i * 3) % statuses.length],
  amount: Math.round(((i * 7919) % 4800) + 240 + ((i * 37) % 100) / 100),
  due: `2026-${String(((i * 2) % 12) + 1).padStart(2, "0")}-${String(((i * 11) % 27) + 1).padStart(2, "0")}`,
}));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const statusVariant = {
  Paid: "secondary",
  Pending: "outline",
  Overdue: "destructive",
} as const;

const columns: DataGridColumn<Invoice>[] = [
  { id: "id", header: "Invoice", value: (r) => r.id, width: 120, hideable: false },
  { id: "client", header: "Client", value: (r) => r.client, width: 170 },
  {
    id: "status",
    header: "Status",
    value: (r) => r.status,
    options: ["Paid", "Pending", "Overdue"],
    cell: (r) => <Badge variant={statusVariant[r.status]}>{r.status}</Badge>,
    width: 120,
  },
  { id: "amount", header: "Amount", type: "number", value: (r) => r.amount, text: (r) => money.format(r.amount), width: 130 },
  { id: "due", header: "Due", type: "date", value: (r) => r.due, width: 130 },
];

export default function DataGridRowSelection() {
  const [rows, setRows] = React.useState(invoices);
  const [selected, setSelected] = React.useState<string[]>(["INV-2042", "INV-2044"]);
  const total = rows.filter((r) => selected.includes(r.id)).reduce((sum, r) => sum + r.amount, 0);

  return (
    <DataGrid
      label="Invoices"
      rows={rows}
      columns={columns}
      getRowId={(r) => r.id}
      selectable
      selected={selected}
      onSelectedChange={setSelected}
      pageSize={8}
    >
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Invoices</h3>
          <p className="text-xs text-muted-foreground">Space or a click checks a row; Shift extends the range.</p>
        </div>
        <DataGridSelection>
          <span className="text-sm text-muted-foreground tabular-nums">{money.format(total)}</span>
          <Button variant="outline" size="sm">
            <MailIcon aria-hidden="true" />
            Send reminder
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setRows((current) => current.filter((r) => !selected.includes(r.id)));
              setSelected([]);
            }}
          >
            <Trash2Icon aria-hidden="true" />
            Delete
          </Button>
        </DataGridSelection>
      </div>
      <DataGridTable />
      <DataGridPagination pageSizes={[8, 16, 24]} />
    </DataGrid>
  );
}
