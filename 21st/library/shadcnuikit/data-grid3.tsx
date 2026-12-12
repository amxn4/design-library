"use client";

import { Badge } from "@/components/ui/badge";
import {
  DataGrid,
  DataGridPagination,
  DataGridTable,
  DataGridToolbar,
  type DataGridColumn,
} from "@/components/ui/data-grid";

type Order = {
  id: string;
  customer: string;
  channel: "Online" | "Retail" | "Wholesale";
  status: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  items: number;
  total: number;
};

const customers = [
  "Harper Lewis", "Noah Walker", "Emma Wright", "Liam Scott", "Ava Green", "Lucas Hall", "Chloe Young",
  "Mason Allen", "Lily King", "James Hill", "Zoe Adams", "Henry Baker", "Grace Nelson", "Leo Carter",
];
const channels: Order["channel"][] = ["Online", "Retail", "Wholesale"];
const statuses: Order["status"][] = ["Processing", "Shipped", "Delivered", "Delivered", "Cancelled", "Shipped"];

const orders: Order[] = Array.from({ length: 42 }, (_, i) => ({
  id: `#${String(18240 + i * 3)}`,
  customer: customers[(i * 3) % customers.length],
  channel: channels[(i * 7) % channels.length],
  status: statuses[(i * 5) % statuses.length],
  items: ((i * 13) % 9) + 1,
  total: Number((((i * 6151) % 90000) / 100 + 18).toFixed(2)),
}));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: DataGridColumn<Order>[] = [
  { id: "id", header: "Order", value: (o) => o.id, width: 100, hideable: false },
  { id: "customer", header: "Customer", value: (o) => o.customer, width: 160 },
  { id: "channel", header: "Channel", value: (o) => o.channel, options: channels, width: 120 },
  {
    id: "status",
    header: "Status",
    value: (o) => o.status,
    options: ["Processing", "Shipped", "Delivered", "Cancelled"],
    width: 130,
    cell: (o) => (
      <Badge variant={o.status === "Cancelled" ? "destructive" : o.status === "Delivered" ? "secondary" : "outline"}>
        {o.status}
      </Badge>
    ),
  },
  { id: "items", header: "Items", type: "number", value: (o) => o.items, width: 90 },
  { id: "total", header: "Total", type: "number", value: (o) => o.total, text: (o) => money.format(o.total), width: 120 },
];

export default function DataGridSearchAndFilters() {
  return (
    <DataGrid
      label="Orders"
      rows={orders}
      columns={columns}
      getRowId={(o) => o.id}
      pageSize={10}
      defaultSort={[{ id: "total", desc: true }]}
      emptyState="No orders match your search."
    >
      <DataGridToolbar />
      <DataGridTable />
      <DataGridPagination />
    </DataGrid>
  );
}
