"use client";

import { TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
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
    label: "This year",
    color: "var(--color-violet-500)",
  },
  previous: {
    label: "Last year",
    color: "var(--color-zinc-400)",
  },
} satisfies ChartConfig;

const chartData = [
  { month: "Jan", current: 24400, previous: 20800 },
  { month: "Feb", current: 31200, previous: 25300 },
  { month: "Mar", current: 27100, previous: 29400 },
  { month: "Apr", current: 36300, previous: 24100 },
  { month: "May", current: 29400, previous: 30200 },
  { month: "Jun", current: 38200, previous: 27300 },
  { month: "Jul", current: 33100, previous: 33600 },
  { month: "Aug", current: 42400, previous: 28200 },
  { month: "Sep", current: 35200, previous: 34400 },
  { month: "Oct", current: 40100, previous: 31100 },
  { month: "Nov", current: 34300, previous: 36700 },
  { month: "Dec", current: 44600, previous: 32300 },
];

const formatCurrency = (value: number) => `$${(value / 1000).toFixed(0)}k`;

export default function AreaChartPeriodComparison() {
  const current = chartData.reduce((sum, d) => sum + d.current, 0);
  const previous = chartData.reduce((sum, d) => sum + d.previous, 0);
  const change = ((current - previous) / previous) * 100;

  return (
    <div className="mx-auto w-full max-w-[80%] rounded-xl border bg-background p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Revenue</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${current.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          {change.toFixed(1)}% vs last year
        </span>
      </div>

      <ChartContainer config={chartConfig} className="h-80 w-full">
        <AreaChart accessibilityLayer data={chartData} margin={{ left: -4, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={formatCurrency} />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                indicator="line"
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      {chartConfig[name as keyof typeof chartConfig]?.label}
                    </span>
                    <span className="font-mono font-medium tabular-nums">
                      ${Number(value).toLocaleString()}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Area
            dataKey="previous"
            type="monotone"
            fill="none"
            stroke="var(--color-previous)"
            strokeWidth={2}
            strokeDasharray="5 5"
          />
          <Area
            dataKey="current"
            type="monotone"
            fill="var(--color-current)"
            fillOpacity={0.2}
            stroke="var(--color-current)"
            strokeWidth={2}
            activeDot={{ r: 5 }}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
