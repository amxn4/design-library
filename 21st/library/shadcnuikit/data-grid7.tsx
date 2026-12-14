"use client";

import { Badge } from "@/components/ui/badge";
import {
  DataGrid,
  DataGridSearch,
  DataGridStatus,
  DataGridTable,
  type DataGridColumn,
} from "@/components/ui/data-grid";

type Shipment = {
  id: string;
  carrier: string;
  origin: string;
  destination: string;
  weight: number;
  status: "In transit" | "Delivered" | "Delayed" | "Customs";
  shipped: string;
};

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cities = ["Rotterdam", "Singapore", "Shanghai", "Los Angeles", "Hamburg", "Dubai", "Santos", "Busan", "Antwerp", "Felixstowe"];
const carriers = ["Maersk", "MSC", "CMA CGM", "Hapag-Lloyd", "Evergreen", "ONE"];
const statuses: Shipment["status"][] = ["In transit", "Delivered", "Delivered", "Delayed", "Customs", "In transit"];

const random = seeded(42);
const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)];

const shipments: Shipment[] = Array.from({ length: 10000 }, (_, i) => {
  const origin = pick(cities);
  let destination = pick(cities);
  if (destination === origin) destination = cities[(cities.indexOf(origin) + 3) % cities.length];
  const day = Math.floor(random() * 300);
  const date = new Date(Date.UTC(2026, 0, 1 + day));
  return {
    id: `SHP-${String(100000 + i)}`,
    carrier: pick(carriers),
    origin,
    destination,
    weight: Math.round(random() * 24000 + 400),
    status: pick(statuses),
    shipped: date.toISOString().slice(0, 10),
  };
});

const statusVariant = {
  "In transit": "outline",
  Delivered: "secondary",
  Delayed: "destructive",
  Customs: "default",
} as const;

const columns: DataGridColumn<Shipment>[] = [
  { id: "id", header: "Shipment", value: (s) => s.id, width: 130, pinned: true, className: "font-mono" },
  { id: "carrier", header: "Carrier", value: (s) => s.carrier, width: 130 },
  { id: "origin", header: "Origin", value: (s) => s.origin, width: 130 },
  { id: "destination", header: "Destination", value: (s) => s.destination, width: 140 },
  { id: "weight", header: "Weight (kg)", type: "number", value: (s) => s.weight, width: 120 },
  {
    id: "status",
    header: "Status",
    value: (s) => s.status,
    options: ["In transit", "Delivered", "Delayed", "Customs"],
    width: 120,
    cell: (s) => <Badge variant={statusVariant[s.status]}>{s.status}</Badge>,
  },
  { id: "shipped", header: "Shipped", type: "date", value: (s) => s.shipped, width: 130 },
];

export default function DataGridVirtualized() {
  return (
    <DataGrid
      label="Shipments"
      rows={shipments}
      columns={columns}
      getRowId={(s) => s.id}
      virtualize
      height={420}
      density="compact"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DataGridSearch placeholder="Search 10,000 shipments..." />
        <DataGridStatus />
      </div>
      <DataGridTable />
    </DataGrid>
  );
}
