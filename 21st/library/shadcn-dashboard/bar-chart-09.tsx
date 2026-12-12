"use client";

import { Target } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const TARGET = 40000;

const chartConfig = {
  sales: {
    label: "Sales",
    color: "var(--color-emerald-500)",
  },
  target: {
    label: "Target",
    color: "var(--color-zinc-400)",
  },
} satisfies ChartConfig;

const chartData = [
  { month: "Jan", sales: 34200 },
  { month: "Feb", sales: 42800 },
  { month: "Mar", sales: 38100 },
  { month: "Apr", sales: 46500 },
  { month: "May", sales: 36900 },
  { month: "Jun", sales: 49300 },
  { month: "Jul", sales: 41700 },
  { month: "Aug", sales: 52400 },
  { month: "Sep", sales: 39200 },
  { month: "Oct", sales: 47800 },
  { month: "Nov", sales: 43600 },
  { month: "Dec", sales: 55100 },
];

const formatCurrency = (value: number) => `$${(value / 1000).toFixed(0)}k`;

export default function BarChartTarget() {
  const hit = chartData.filter((d) => d.sales >= TARGET).length;
  const total = chartData.reduce((sum, d) => sum + d.sales, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Annual sales</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${total.toLocaleString()}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-[2px] bg-emerald-500" />
            Above target
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-[2px] bg-rose-400" />
            Below target
          </span>
          <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Target className="size-3.5" />
            {hit} of {chartData.length} months hit
          </span>
        </div>
      </div>

      <ChartContainer config={chartConfig} className="h-80 w-full">
        <BarChart accessibilityLayer data={chartData} margin={{ left: -4, right: 12, top: 16 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={formatCurrency} />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={
              <ChartTooltipContent
                hideIndicator
                formatter={(value) => {
                  const diff = Number(value) - TARGET;
                  return (
                    <div className="grid w-full gap-1">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted-foreground">Sales</span>
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          ${Number(value).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted-foreground">vs target</span>
                        <span
                          className={
                            diff >= 0
                              ? "font-mono font-medium text-emerald-600 tabular-nums dark:text-emerald-400"
                              : "font-mono font-medium text-rose-600 tabular-nums dark:text-rose-400"
                          }
                        >
                          {diff >= 0 ? "+" : "-"}${Math.abs(diff).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                }}
              />
            }
          />
          <Bar dataKey="sales" radius={[4, 4, 0, 0]} barSize={28}>
            {chartData.map((d) => (
              <Cell
                key={d.month}
                fill={d.sales >= TARGET ? "var(--color-emerald-500)" : "var(--color-rose-400)"}
              />
            ))}
          </Bar>
          <ReferenceLine
            y={TARGET}
            stroke="var(--color-target)"
            strokeDasharray="6 4"
            strokeWidth={1.5}
            label={{
              value: `Target ${formatCurrency(TARGET)}`,
              position: "insideTopRight",
              fill: "var(--muted-foreground)",
              fontSize: 11,
            }}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
