"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataGrid,
  DataGridStatus,
  DataGridTable,
  DataGridToolbar,
  type DataGridColumn,
} from "@/components/ui/data-grid";

type Order = {
  id: string;
  customer: string;
  region: string;
  status: "Paid" | "Pending" | "Refunded" | "Failed";
  amount: number;
  placed: string;
  rush: boolean;
};

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const companies = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Vandelay", "Stark", "Wayne", "Wonka", "Cyberdyne"];
const suffixes = ["Labs", "Logistics", "Health", "Studio", "Foods", "Partners", "Systems", "Supply"];
const regions = ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East"];
const statuses: Order["status"][] = ["Paid", "Paid", "Paid", "Pending", "Pending", "Refunded", "Failed"];

const random = seeded(7);
const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)];

const initialOrders: Order[] = Array.from({ length: 2000 }, (_, i) => ({
  id: `ORD-${String(10000 + i * 7)}`,
  customer: `${pick(companies)} ${pick(suffixes)}`,
  region: pick(regions),
  status: pick(statuses),
  amount: Math.round(random() * 900000) / 100 + 20,
  placed: new Date(Date.UTC(2026, 10, 14 - Math.floor(random() * 120))).toISOString().slice(0, 10),
  rush: random() > 0.82,
}));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const statusVariant = {
  Paid: "secondary",
  Pending: "outline",
  Refunded: "default",
  Failed: "destructive",
} as const;

const columns: DataGridColumn<Order>[] = [
  { id: "id", header: "Order", value: (o) => o.id, pinned: true, hideable: false, width: 120, className: "font-mono" },
  { id: "customer", header: "Customer", value: (o) => o.customer, editable: true, width: 180 },
  { id: "region", header: "Region", value: (o) => o.region, options: regions, editable: true, width: 150 },
  {
    id: "status",
    header: "Status",
    value: (o) => o.status,
    options: ["Paid", "Pending", "Refunded", "Failed"],
    editable: true,
    width: 120,
    cell: (o) => <Badge variant={statusVariant[o.status]}>{o.status}</Badge>,
  },
  {
    id: "amount",
    header: "Amount",
    type: "number",
    value: (o) => o.amount,
    text: (o) => money.format(o.amount),
    editable: true,
    width: 130,
  },
  { id: "placed", header: "Placed", type: "date", value: (o) => o.placed, editable: true, width: 130 },
  { id: "rush", header: "Rush", type: "boolean", value: (o) => o.rush, editable: true, width: 90 },
];

export default function DataGridOrderManagement() {
  const [orders, setOrders] = React.useState(initialOrders);
  const [selected, setSelected] = React.useState<string[]>([]);

  const markPaid = () => {
    setOrders((current) => current.map((o) => (selected.includes(o.id) ? { ...o, status: "Paid" } : o)));
    setSelected([]);
  };

  return (
    <DataGrid
      label="Orders"
      rows={orders}
      columns={columns}
      getRowId={(o) => o.id}
      selectable
      selected={selected}
      onSelectedChange={setSelected}
      virtualize
      height={460}
      defaultSort={[{ id: "placed", desc: true }]}
      onCellEdit={({ rowId, columnId, value }) => {
        if (columnId === "amount" && typeof value === "number" && value <= 0) return "Amount must be more than 0";
        setOrders((current) => current.map((o) => (o.id === rowId ? { ...o, [columnId]: value } : o)));
      }}
    >
      <DataGridToolbar
        groupBy
        exportFilename="orders"
        selectionActions={
          <Button size="sm" onClick={markPaid}>
            <CheckIcon aria-hidden="true" />
            Mark paid
          </Button>
        }
      />
      <DataGridTable />
      <DataGridStatus />
    </DataGrid>
  );
}
