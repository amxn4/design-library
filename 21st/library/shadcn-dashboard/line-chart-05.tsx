"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { TrendingDown, TrendingUp } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

const metrics = {
  revenue: { label: "Revenue", format: (v: number) => `$${v.toLocaleString()}`, change: 12.4 },
  users: { label: "Users", format: (v: number) => v.toLocaleString(), change: 6.8 },
  sessions: { label: "Sessions", format: (v: number) => v.toLocaleString(), change: -2.3 },
};

type Metric = keyof typeof metrics;

const chartData = [
  { month: "Jan", revenue: 18200, users: 1240, sessions: 4100 },
  { month: "Feb", revenue: 21400, users: 1380, sessions: 4600 },
  { month: "Mar", revenue: 19600, users: 1310, sessions: 4300 },
  { month: "Apr", revenue: 24800, users: 1520, sessions: 4900 },
  { month: "May", revenue: 22100, users: 1460, sessions: 4500 },
  { month: "Jun", revenue: 27300, users: 1670, sessions: 5200 },
  { month: "Jul", revenue: 25200, users: 1590, sessions: 4700 },
  { month: "Aug", revenue: 29800, users: 1780, sessions: 5000 },
  { month: "Sep", revenue: 27600, users: 1720, sessions: 4600 },
  { month: "Oct", revenue: 32400, users: 1890, sessions: 4900 },
];

const chartConfig = {
  value: { label: "Value", color: "var(--color-blue-600)" },
} satisfies ChartConfig;

export default function LineChartInteractive() {
  const [metric, setMetric] = useState<Metric>("revenue");
  const data = chartData.map((d) => ({ month: d.month, value: d[metric] }));

  return (
    <div className="mx-auto w-full max-w-[80%] overflow-hidden rounded-xl border bg-background">
      <div className="grid grid-cols-3 border-b">
        {(Object.keys(metrics) as Metric[]).map((key) => {
          const total = chartData.reduce((sum, d) => sum + d[key], 0);
          const up = metrics[key].change >= 0;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              className={cn(
                "relative flex cursor-pointer flex-col gap-1 border-r px-5 py-4 text-left transition-colors last:border-r-0",
                metric === key ? "bg-blue-500/5" : "hover:bg-muted/40",
              )}
            >
              {metric === key && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600" />}
              <span className="text-xs text-muted-foreground">{metrics[key].label}</span>
              <span className="text-xl font-semibold text-foreground tabular-nums">{metrics[key].format(total)}</span>
              <span
                className={cn(
                  "flex items-center gap-0.5 text-xs font-medium",
                  up ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
                )}
              >
                {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                {Math.abs(metrics[key].change)}%
              </span>
            </button>
          );
        })}
      </div>

      <div className="p-5">
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <LineChart accessibilityLayer data={data} margin={{ left: 0, right: 12, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={56}
              tickFormatter={(v) => (metric === "revenue" ? `$${Number(v) / 1000}k` : Number(v).toLocaleString())}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="text-muted-foreground">{metrics[metric].label}</span>
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {metrics[metric].format(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Line
              key={metric}
              dataKey="value"
              type="monotone"
              stroke="var(--color-value)"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "var(--background)", stroke: "var(--color-value)", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "var(--color-value)", stroke: "var(--background)", strokeWidth: 2 }}
            />
          </LineChart>
        </ChartContainer>
      </div>
    </div>
  );
}
