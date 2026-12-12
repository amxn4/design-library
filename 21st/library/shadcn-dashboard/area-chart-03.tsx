"use client";

import { TrendingUp } from "lucide-react"

import { Area, ComposedChart, Line, XAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  offline: {
    label: "Offline store",
    color: "var(--color-sky-500)",
  },
} satisfies ChartConfig;

const rawData = [
  { month: "Jan", v: 58 },
  { month: "", v: 67 },
  { month: "", v: 74 },
  { month: "", v: 77 },
  { month: "", v: 77 },
  { month: "Feb", v: 75 },
  { month: "", v: 73 },
  { month: "", v: 71 },
  { month: "", v: 69 },
  { month: "", v: 67 },
  { month: "Mar", v: 62 },
  { month: "", v: 55 },
  { month: "", v: 47 },
  { month: "", v: 40 },
  { month: "", v: 35 },
  { month: "Apr", v: 35 },
  { month: "", v: 38 },
  { month: "", v: 43 },
  { month: "", v: 50 },
  { month: "", v: 55 },
  { month: "May", v: 59 },
  { month: "", v: 62 },
  { month: "", v: 65 },
  { month: "", v: 70 },
  { month: "", v: 75 },
  { month: "Jun", v: 79 },
  { month: "", v: 81 },
  { month: "", v: 78 },
  { month: "", v: 72 },
  { month: "", v: 64 },
  { month: "Jul", v: 55 },
  { month: "", v: 49 },
  { month: "", v: 45 },
  { month: "", v: 43 },
  { month: "", v: 43 },
  { month: "Aug", v: 42 },
  { month: "", v: 41 },
];

const chartData = rawData.map((d) => ({ month: d.month, offline: d.v, online: d.v }));

export default function SalesTrendChart() {
  const totalOrders = chartData.reduce((sum, d) => sum + d.offline, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Offline store orders</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{totalOrders.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          4.3% this period
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-80 w-full">
        <ComposedChart
          data={chartData}
          margin={{ top: 20, right: 10, left: 10, bottom: 20 }}
        >

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tickMargin={16}
            interval={0}
          />

          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="dot" />}
          />

          <Area
            type="linear"
            dataKey="online"
            fill="var(--color-emerald-500)"
            stroke="none"
            strokeWidth={0}
            opacity={0.3}
          />

          <Line
            type="linear"
            dataKey="offline"
            stroke="var(--color-offline)"
            strokeWidth={1.5}
            dot={{ r: 2, fill: "var(--color-offline)", strokeWidth: 0 }}
            activeDot={{ r: 4 }}
          />

          <ChartLegend verticalAlign="bottom" content={<ChartLegendContent />} />
        </ComposedChart>
      </ChartContainer>
    </div>
  );
}
