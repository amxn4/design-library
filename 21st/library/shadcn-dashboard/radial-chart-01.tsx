"use client";

import { TrendingUp } from "lucide-react";
import { RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartData = [
  { browser: "chrome", label: "Chrome", visitors: 275, fill: "var(--color-chrome)", color: "var(--color-blue-300)" },
  { browser: "safari", label: "Safari", visitors: 200, fill: "var(--color-safari)", color: "var(--color-blue-400)" },
  { browser: "firefox", label: "Firefox", visitors: 187, fill: "var(--color-firefox)", color: "var(--color-blue-500)" },
  { browser: "edge", label: "Edge", visitors: 173, fill: "var(--color-edge)", color: "var(--color-blue-600)" },
  { browser: "other", label: "Other", visitors: 90, fill: "var(--color-other)", color: "var(--color-blue-700)" },
];

const chartConfig = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--color-blue-300)" },
  safari: { label: "Safari", color: "var(--color-blue-400)" },
  firefox: { label: "Firefox", color: "var(--color-blue-500)" },
  edge: { label: "Edge", color: "var(--color-blue-600)" },
  other: { label: "Other", color: "var(--color-blue-700)" },
} satisfies ChartConfig;

export default function RadialChart01() {
  const total = chartData.reduce((sum, d) => sum + d.visitors, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Visitors by browser</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          5.2% this month
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-64">
        <RadialBarChart data={chartData} startAngle={90} endAngle={-270} innerRadius={28} outerRadius={105}>
          <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="browser" hideLabel />} />
          <RadialBar dataKey="visitors" background={{ fill: "var(--muted)" }} cornerRadius={0} />
        </RadialBarChart>
      </ChartContainer>

      <div className="flex flex-wrap justify-center gap-4">
        {chartData.map((item) => (
          <div key={item.browser} className="flex items-center gap-1.5">
            <span className="size-2 shrink-0 rounded-full" style={{ background: item.color }} />
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
