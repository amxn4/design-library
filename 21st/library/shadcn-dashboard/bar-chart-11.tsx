"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  current: {
    label: "2026",
    color: "var(--color-blue-700)",
  },
  previous: {
    label: "2025",
    color: "var(--color-blue-300)",
  },
} satisfies ChartConfig;

const chartData = [
  { month: "Jan", current: 18400, previous: 15200 },
  { month: "Feb", current: 22900, previous: 19800 },
  { month: "Mar", current: 19700, previous: 21400 },
  { month: "Apr", current: 26300, previous: 18900 },
  { month: "May", current: 21800, previous: 23100 },
  { month: "Jun", current: 28600, previous: 22400 },
  { month: "Jul", current: 24100, previous: 25600 },
  { month: "Aug", current: 31200, previous: 24300 },
];

const formatCurrency = (value: number) => `$${(value / 1000).toFixed(0)}k`;

export default function BarChartYearOverYear() {
  const current = chartData.reduce((sum, d) => sum + d.current, 0);
  const previous = chartData.reduce((sum, d) => sum + d.previous, 0);
  const change = ((current - previous) / previous) * 100;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Revenue, year to date</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${current.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          {change.toFixed(1)}% vs 2025
        </span>
      </div>

      <ChartContainer config={chartConfig} className="h-80 w-full">
        <BarChart accessibilityLayer data={chartData} margin={{ left: -4, right: 12 }} barSize={14} barGap={4}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={formatCurrency} />
          <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="previous" fill="var(--color-previous)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="current" fill="var(--color-current)" radius={[4, 4, 0, 0]} />
          <ChartLegend content={<ChartLegendContent />} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
