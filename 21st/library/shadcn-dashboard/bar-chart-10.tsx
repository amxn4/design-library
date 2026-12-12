"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { product: "Wireless Headphones", revenue: 48200, fill: "var(--color-violet-500)" },
  { product: "Smart Watch", revenue: 39600, fill: "var(--color-blue-500)" },
  { product: "Mechanical Keyboard", revenue: 31400, fill: "var(--color-sky-500)" },
  { product: "4K Monitor", revenue: 26800, fill: "var(--color-emerald-500)" },
  { product: "USB-C Hub", revenue: 18900, fill: "var(--color-amber-500)" },
  { product: "Laptop Stand", revenue: 12300, fill: "var(--color-pink-500)" },
];

const chartConfig = {
  revenue: { label: "Revenue" },
} satisfies ChartConfig;

const formatCurrency = (value: number) => `$${(value / 1000).toFixed(1)}k`;

export default function BarChartTopProducts() {
  const total = chartData.reduce((sum, d) => sum + d.revenue, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Top products by revenue</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${total.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          18.4% this quarter
        </span>
      </div>

      <ChartContainer config={chartConfig} className="h-72 w-full">
        <BarChart
          accessibilityLayer
          data={chartData}
          layout="vertical"
          margin={{ left: 0, right: 56 }}
          barCategoryGap="18%"
        >
          <YAxis dataKey="product" type="category" hide />
          <XAxis dataKey="revenue" type="number" hide />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel nameKey="product" />}
          />
          <Bar dataKey="revenue" radius={6}>
            <LabelList
              dataKey="product"
              position="insideLeft"
              offset={12}
              fill="white"
              fontSize={12}
              fontWeight={500}
            />
            <LabelList
              dataKey="revenue"
              position="right"
              offset={8}
              fill="var(--foreground)"
              fontSize={12}
              fontWeight={600}
              formatter={(value: unknown) => formatCurrency(Number(value))}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}
