"use client";

import * as React from "react";
import { CopyIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataGrid, DataGridTable, type DataGridColumn } from "@/components/ui/data-grid";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Customer = {
  id: string;
  name: string;
  email: string;
  plan: "Free" | "Pro" | "Enterprise";
  seats: number;
  mrr: number;
};

const initialCustomers: Customer[] = [
  { id: "c1", name: "Lena Fischer", email: "lena@brightlabs.co", plan: "Enterprise", seats: 48, mrr: 2400 },
  { id: "c2", name: "Marco Rossi", email: "marco@pastaworks.it", plan: "Pro", seats: 6, mrr: 180 },
  { id: "c3", name: "Aiko Tanaka", email: "aiko@kumo.jp", plan: "Pro", seats: 12, mrr: 360 },
  { id: "c4", name: "Samuel Okafor", email: "sam@lagosfin.ng", plan: "Free", seats: 1, mrr: 0 },
  { id: "c5", name: "Priya Sharma", email: "priya@ledgerly.in", plan: "Enterprise", seats: 120, mrr: 6000 },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function DataGridRowActions() {
  const [customers, setCustomers] = React.useState(initialCustomers);
  const [message, setMessage] = React.useState("");

  const columns = React.useMemo<DataGridColumn<Customer>[]>(
    () => [
      {
        id: "name",
        header: "Customer",
        value: (c) => c.name,
        width: 240,
        cell: (c) => (
          <div className="flex items-center gap-2.5">
            <Avatar className="size-7">
              <AvatarFallback className="text-xs">
                {c.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 leading-tight">
              <div className="truncate font-medium">{c.name}</div>
              <div className="truncate text-xs text-muted-foreground">{c.email}</div>
            </div>
          </div>
        ),
      },
      {
        id: "plan",
        header: "Plan",
        value: (c) => c.plan,
        width: 120,
        cell: (c) => <Badge variant={c.plan === "Enterprise" ? "default" : c.plan === "Pro" ? "secondary" : "outline"}>{c.plan}</Badge>,
      },
      { id: "seats", header: "Seats", type: "number", value: (c) => c.seats, width: 90 },
      { id: "mrr", header: "MRR", type: "number", value: (c) => c.mrr, text: (c) => money.format(c.mrr), width: 110 },
      {
        id: "actions",
        header: "Actions",
        value: () => "",
        width: 80,
        sortable: false,
        hideable: false,
        resizable: false,
        pinnable: false,
        align: "end",
        cell: (c) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" tabIndex={-1} aria-label={`Actions for ${c.name}`}>
                <MoreHorizontalIcon aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setMessage(`Editing ${c.name}`)}>
                <PencilIcon aria-hidden="true" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setMessage(`Copied ${c.email}`)}>
                <CopyIcon aria-hidden="true" />
                Copy email
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                data-agent-confirm={`Removes ${c.name} from customers`}
                onSelect={() => {
                  setCustomers((current) => current.filter((item) => item.id !== c.id));
                  setMessage(`Removed ${c.name}`);
                }}
              >
                <Trash2Icon aria-hidden="true" />
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [],
  );

  return (
    <DataGrid
      label="Customers"
      rows={customers}
      columns={columns}
      getRowId={(c) => c.id}
      getRowLabel={(c) => c.name}
      defaultDensity="comfortable"
    >
      <div className="flex items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground">Press Enter on an Actions cell to reach its menu.</p>
        <span aria-live="polite" className="font-medium">
          {message}
        </span>
      </div>
      <DataGridTable />
    </DataGrid>
  );
}
