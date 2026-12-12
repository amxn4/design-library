"use client";

import { CircleCheck } from "lucide-react";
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
  done: {
    label: "Done",
    color: "var(--color-emerald-500)",
  },
  progress: {
    label: "In progress",
    color: "var(--color-amber-400)",
  },
  blocked: {
    label: "Blocked",
    color: "var(--color-rose-500)",
  },
} satisfies ChartConfig;

const chartData = [
  { week: "W1", done: 18, progress: 12, blocked: 4 },
  { week: "W2", done: 24, progress: 9, blocked: 6 },
  { week: "W3", done: 21, progress: 14, blocked: 3 },
  { week: "W4", done: 29, progress: 10, blocked: 5 },
  { week: "W5", done: 25, progress: 15, blocked: 2 },
  { week: "W6", done: 33, progress: 11, blocked: 4 },
  { week: "W7", done: 28, progress: 13, blocked: 6 },
  { week: "W8", done: 36, progress: 9, blocked: 3 },
];

export default function BarChartTaskStatus() {
  const totals = chartData.reduce(
    (acc, d) => ({ done: acc.done + d.done, all: acc.all + d.done + d.progress + d.blocked }),
    { done: 0, all: 0 },
  );
  const completion = (totals.done / totals.all) * 100;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Tasks completed</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">
            {totals.done} <span className="text-base font-normal text-muted-foreground">/ {totals.all}</span>
          </p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CircleCheck className="size-3.5" />
          {completion.toFixed(0)}% completion rate
        </span>
      </div>

      <ChartContainer config={chartConfig} className="h-80 w-full">
        <BarChart accessibilityLayer data={chartData} margin={{ left: -20, right: 12 }} barSize={16}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltipContent indicator="dot" />} />
          {/* Fully rounded segments with a background-colored outline read as stacked pills */}
          <Bar dataKey="done" stackId="tasks" fill="var(--color-done)" radius={8} stroke="var(--background)" strokeWidth={2} />
          <Bar dataKey="progress" stackId="tasks" fill="var(--color-progress)" radius={8} stroke="var(--background)" strokeWidth={2} />
          <Bar dataKey="blocked" stackId="tasks" fill="var(--color-blocked)" radius={8} stroke="var(--background)" strokeWidth={2} />
          <ChartLegend content={<ChartLegendContent />} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
