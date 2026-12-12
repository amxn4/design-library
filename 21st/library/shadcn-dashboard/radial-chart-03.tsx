"use client";

import { RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// Each bar fades from a darker to a lighter blue shade
const gradients = [
  { id: "rc3-chrome", from: "var(--color-blue-800)", to: "var(--color-blue-600)" },
  { id: "rc3-safari", from: "var(--color-blue-700)", to: "var(--color-blue-500)" },
  { id: "rc3-firefox", from: "var(--color-blue-600)", to: "var(--color-blue-400)" },
  { id: "rc3-edge", from: "var(--color-blue-500)", to: "var(--color-blue-300)" },
  { id: "rc3-other", from: "var(--color-blue-400)", to: "var(--color-blue-200)" },
];

const chartData = [
  { browser: "chrome", label: "Chrome", visitors: 275, fill: "url(#rc3-chrome)" },
  { browser: "safari", label: "Safari", visitors: 200, fill: "url(#rc3-safari)" },
  { browser: "firefox", label: "Firefox", visitors: 187, fill: "url(#rc3-firefox)" },
  { browser: "edge", label: "Edge", visitors: 173, fill: "url(#rc3-edge)" },
  { browser: "other", label: "Other", visitors: 90, fill: "url(#rc3-other)" },
];

const chartConfig = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--color-blue-700)" },
  safari: { label: "Safari", color: "var(--color-blue-600)" },
  firefox: { label: "Firefox", color: "var(--color-blue-500)" },
  edge: { label: "Edge", color: "var(--color-blue-400)" },
  other: { label: "Other", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

export default function RadialChart03() {
  const total = chartData.reduce((sum, d) => sum + d.visitors, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Unique visitors</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          Chrome leads at {Math.round((chartData[0].visitors / total) * 100)}%
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-64">
        <RadialBarChart data={chartData} startAngle={90} endAngle={-270} innerRadius={28} outerRadius={105}>
          <defs>
            {gradients.map((g) => (
              <linearGradient key={g.id} id={g.id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={g.from} />
                <stop offset="100%" stopColor={g.to} />
              </linearGradient>
            ))}
          </defs>
          <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="browser" hideLabel />} />
          <RadialBar dataKey="visitors" background={{ fill: "var(--muted)" }} cornerRadius={0} />
        </RadialBarChart>
      </ChartContainer>

      <div className="flex flex-wrap justify-center gap-4">
        {chartData.map((item, index) => (
          <div key={item.browser} className="flex items-center gap-1.5">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: `linear-gradient(${gradients[index].from}, ${gradients[index].to})` }}
            />
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
