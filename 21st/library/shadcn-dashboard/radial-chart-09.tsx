"use client";

import { LabelList, PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartData = [
  { channel: "email", rate: 42, fill: "var(--color-email)" },
  { channel: "push", rate: 58, fill: "var(--color-push)" },
  { channel: "sms", rate: 71, fill: "var(--color-sms)" },
  { channel: "inApp", rate: 86, fill: "var(--color-inApp)" },
];

const chartConfig = {
  rate: { label: "Open rate" },
  email: { label: "Email", color: "var(--color-sky-400)" },
  push: { label: "Push", color: "var(--color-blue-500)" },
  sms: { label: "SMS", color: "var(--color-indigo-500)" },
  inApp: { label: "In-app", color: "var(--color-violet-600)" },
} satisfies ChartConfig;

export default function RadialChartLabeledBars() {
  const best = chartData.reduce((max, d) => (d.rate > max.rate ? d : max));

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Message open rate by channel</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">
            {Math.round(chartData.reduce((sum, d) => sum + d.rate, 0) / chartData.length)}% avg.
          </p>
        </div>
        <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-600 dark:text-violet-400">
          Best: {chartConfig[best.channel as keyof typeof chartConfig].label}
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadialBarChart data={chartData} startAngle={90} endAngle={-270} innerRadius="28%" outerRadius="100%" barSize={18}>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="channel" />} />
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="rate" background={{ fill: "var(--muted)" }} cornerRadius={9}>
            <LabelList
              position="insideStart"
              dataKey="channel"
              className="fill-white"
              fontSize={11}
              formatter={(value: unknown) => chartConfig[value as keyof typeof chartConfig]?.label}
            />
          </RadialBar>
        </RadialBarChart>
      </ChartContainer>
    </div>
  );
}
