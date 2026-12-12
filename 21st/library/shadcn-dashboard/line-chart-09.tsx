"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { TrendingUp } from "lucide-react";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const chartConfig = {
  revenue: { label: "Revenue", color: "var(--color-blue-700)" },
  conversion: { label: "Conversion rate", color: "var(--color-sky-400)" },
} satisfies ChartConfig;

const chartData = [
  { month: "Jan", revenue: 24200, conversion: 2.4 },
  { month: "Feb", revenue: 28900, conversion: 2.9 },
  { month: "Mar", revenue: 26100, conversion: 2.6 },
  { month: "Apr", revenue: 32400, conversion: 3.4 },
  { month: "May", revenue: 29800, conversion: 3.1 },
  { month: "Jun", revenue: 36700, conversion: 3.3 },
  { month: "Jul", revenue: 33500, conversion: 3.8 },
  { month: "Aug", revenue: 39900, conversion: 3.6 },
  { month: "Sep", revenue: 37200, conversion: 4.1 },
];

export default function LineChartDualAxis() {
  const revenue = chartData.reduce((sum, d) => sum + d.revenue, 0);
  const avgConversion = chartData.reduce((sum, d) => sum + d.conversion, 0) / chartData.length;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex gap-8">
          <div>
            <p className="text-sm text-muted-foreground">Revenue</p>
            <p className="text-2xl font-semibold text-foreground tabular-nums">${revenue.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Avg. conversion</p>
            <p className="text-2xl font-semibold text-foreground tabular-nums">{avgConversion.toFixed(1)}%</p>
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          Both up since January
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-72 w-full">
        <LineChart accessibilityLayer data={chartData} margin={{ left: 0, right: 0, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis yAxisId="revenue" tickLine={false} axisLine={false} tickMargin={8} width={48} tickFormatter={(v) => `$${v / 1000}k`} />
          <YAxis yAxisId="conversion" orientation="right" tickLine={false} axisLine={false} tickMargin={8} width={40} domain={[0, 5]} tickFormatter={(v) => `${v}%`} />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
            content={
              <ChartTooltipContent
                indicator="dot"
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">{chartConfig[name as keyof typeof chartConfig]?.label}</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {name === "revenue" ? `$${Number(value).toLocaleString()}` : `${value}%`}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Line yAxisId="revenue" dataKey="revenue" type="monotone" stroke="var(--color-revenue)" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
          <Line
            yAxisId="conversion"
            dataKey="conversion"
            type="monotone"
            stroke="var(--color-conversion)"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "var(--background)", stroke: "var(--color-conversion)", strokeWidth: 2 }}
            activeDot={{ r: 5 }}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
