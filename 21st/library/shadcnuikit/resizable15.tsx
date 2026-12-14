"use client";

import * as React from "react";
import {
  BarChart3Icon,
  HomeIcon,
  PackageIcon,
  PanelLeftIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
  createResizableController,
} from "@/components/ui/resizable-panels";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Overview", icon: HomeIcon, active: true },
  { label: "Orders", icon: ShoppingCartIcon },
  { label: "Products", icon: PackageIcon },
  { label: "Customers", icon: UsersIcon },
  { label: "Reports", icon: BarChart3Icon },
  { label: "Settings", icon: SettingsIcon },
];

const stats = [
  { label: "Revenue", value: "$48,295", change: "+12.4%" },
  { label: "Orders", value: "1,284", change: "+8.1%" },
  { label: "Customers", value: "3,912", change: "+4.6%" },
];

const channels = [
  { label: "Organic search", value: 46 },
  { label: "Direct", value: 28 },
  { label: "Social", value: 17 },
  { label: "Email", value: 9 },
];

const orders = [
  { id: "#3210", customer: "Ava Chen", status: "Paid", total: "$249.00" },
  { id: "#3209", customer: "Marcus Webb", status: "Pending", total: "$89.50" },
  { id: "#3208", customer: "Priya Patel", status: "Paid", total: "$1,120.00" },
  { id: "#3207", customer: "Leo Martins", status: "Refunded", total: "$59.00" },
  { id: "#3206", customer: "Sofia Rossi", status: "Paid", total: "$420.00" },
];

export default function ResizableDashboardDemo() {
  const [controller] = React.useState(createResizableController);

  return (
    <ResizableGroup
      controller={controller}
      className="bg-background h-[32rem] w-full rounded-lg border"
    >
      <ResizablePane
        id="dashboard-sidebar"
        defaultSize={22}
        minSize={16}
        maxSize={30}
        collapsible
        collapsedSize="52px"
        className="@container/pane bg-muted/40"
      >
        <div className="flex h-full flex-col gap-4 p-2">
          <div className="flex h-8 items-center gap-2 px-1.5">
            <div className="bg-primary text-primary-foreground flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold">
              N
            </div>
            <span className="truncate text-sm font-semibold @max-[8rem]/pane:hidden">
              Northwind
            </span>
          </div>
          <nav aria-label="Dashboard" className="flex flex-col gap-1">
            {nav.map((item) => (
              <Button
                key={item.label}
                variant="ghost"
                size="sm"
                aria-label={item.label}
                className={cn(
                  "justify-start @max-[8rem]/pane:size-8 @max-[8rem]/pane:justify-center",
                  item.active && "bg-accent text-accent-foreground",
                )}
              >
                <item.icon />
                <span className="truncate @max-[8rem]/pane:hidden">
                  {item.label}
                </span>
              </Button>
            ))}
          </nav>
        </div>
      </ResizablePane>
      <ResizableDivider variant="grip" aria-label="Resize sidebar" />
      <ResizablePane minSize={50}>
        <div className="flex h-full flex-col">
          <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Toggle sidebar"
              onClick={() =>
                controller.isCollapsed("dashboard-sidebar")
                  ? controller.expand("dashboard-sidebar")
                  : controller.collapse("dashboard-sidebar")
              }
            >
              <PanelLeftIcon />
            </Button>
            <span className="text-sm font-semibold">Overview</span>
          </div>
          <ResizableGroup orientation="vertical" className="min-h-0 flex-1">
            <ResizablePane defaultSize={58} minSize={30}>
              <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="bg-card flex flex-col gap-1 rounded-lg border p-3"
                    >
                      <span className="text-muted-foreground text-xs">
                        {stat.label}
                      </span>
                      <span className="text-lg font-semibold tabular-nums">
                        {stat.value}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {stat.change} from last month
                      </span>
                    </div>
                  ))}
                </div>
                <div className="bg-card flex flex-col gap-3 rounded-lg border p-3">
                  <span className="text-sm font-medium">Traffic sources</span>
                  {channels.map((channel) => (
                    <div key={channel.label} className="flex items-center gap-3">
                      <span className="text-muted-foreground w-28 shrink-0 truncate text-xs">
                        {channel.label}
                      </span>
                      <Progress
                        value={channel.value}
                        aria-label={channel.label}
                        className="flex-1"
                      />
                      <span className="w-9 shrink-0 text-right text-xs tabular-nums">
                        {channel.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ResizablePane>
            <ResizableDivider variant="grip" aria-label="Resize overview" />
            <ResizablePane minSize={25}>
              <div className="flex h-full flex-col overflow-y-auto p-3">
                <span className="mb-2 text-sm font-medium">Recent orders</span>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              order.status === "Paid" ? "secondary" : "outline"
                            }
                          >
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {order.total}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ResizablePane>
          </ResizableGroup>
        </div>
      </ResizablePane>
    </ResizableGroup>
  );
}
