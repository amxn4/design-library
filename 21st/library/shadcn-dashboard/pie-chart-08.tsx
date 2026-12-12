"use client";

import { Pie, PieChart, type PieLabelRenderProps } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { expense: "payroll", amount: 64000, fill: "var(--color-payroll)" },
  { expense: "marketing", amount: 21500, fill: "var(--color-marketing)" },
  { expense: "software", amount: 12800, fill: "var(--color-software)" },
  { expense: "office", amount: 9400, fill: "var(--color-office)" },
  { expense: "travel", amount: 5300, fill: "var(--color-travel)" },
];

const chartConfig = {
  amount: { label: "Amount" },
  payroll: { label: "Payroll", color: "var(--color-blue-700)" },
  marketing: { label: "Marketing", color: "var(--color-blue-500)" },
  software: { label: "Software", color: "var(--color-sky-400)" },
  office: { label: "Office", color: "var(--color-teal-400)" },
  travel: { label: "Travel", color: "var(--color-slate-400)" },
} satisfies ChartConfig;

const renderLabel = ({ percent }: PieLabelRenderProps) => `${((percent ?? 0) * 100).toFixed(0)}%`;

export default function PieChartLabeledExpenses() {
  const total = chartData.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Operating expenses, Q3</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${total.toLocaleString()}</p>
        </div>
        <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
          92% of budget used
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-80 [&_.recharts-pie-label-text]:fill-foreground">
        <PieChart>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="expense" />} />
          <Pie
            data={chartData}
            dataKey="amount"
            nameKey="expense"
            outerRadius="70%"
            stroke="var(--background)"
            strokeWidth={2}
            label={renderLabel}
            labelLine={{ stroke: "var(--border)" }}
          />
          <ChartLegend content={<ChartLegendContent nameKey="expense" className="flex-wrap gap-2" />} />
        </PieChart>
      </ChartContainer>
    </div>
  );
}
