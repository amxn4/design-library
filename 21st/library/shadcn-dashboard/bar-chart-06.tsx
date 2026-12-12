"use client";

import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { TrendingUp } from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { browser: "Chrome", visitors: 275, fill: "var(--color-blue-500)" },
  { browser: "Safari", visitors: 200, fill: "var(--color-sky-500)" },
  { browser: "Firefox", visitors: 187, fill: "var(--color-orange-500)" },
  { browser: "Edge", visitors: 173, fill: "var(--color-emerald-500)" },
  { browser: "Other", visitors: 90, fill: "var(--color-violet-500)" },
];

const chartConfig = {
  visitors: { label: "Visitors" },
  Chrome: { label: "Chrome" },
  Safari: { label: "Safari" },
  Firefox: { label: "Firefox" },
  Edge: { label: "Edge" },
  Other: { label: "Other" },
} satisfies ChartConfig;

function HorizontalSegmentedBar(props: any) {
  const { x, y, width, height, payload } = props;
  if (!width || width <= 0) return null;

  const blockW = 4;
  const gap = 4;
  const pitch = blockW + gap;
  const numBlocks = Math.floor(width / pitch);

  return (
    <g>
      {Array.from({ length: numBlocks }).map((_, i) => (
        <rect
          key={i}
          x={x + i * pitch}
          y={y}
          width={blockW}
          height={height}
          fill={payload.fill}
          rx={1}
        />
      ))}
    </g>
  );
}

export default function ChartBarHorizontalCode() {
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
          5.8% this month
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-64 w-full">
        <BarChart
          data={chartData}
          layout="vertical"
          barSize={18}
          barCategoryGap="30%"
          margin={{ top: 4, right: 16, bottom: 4, left: 10 }}
        >
          <YAxis
            dataKey="browser"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={56}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <XAxis dataKey="visitors" type="number" hide domain={[0, 300]} />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Bar
            dataKey="visitors"
            shape={(props: any) => <HorizontalSegmentedBar {...props} />}
            isAnimationActive
            animationBegin={0}
            animationDuration={700}
            animationEasing="ease-out"
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
