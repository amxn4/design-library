"use client";

import { Bar, BarChart, XAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const data = [
  { day: "Mon", running: 450, swimming: 300 },
  { day: "Tue", running: 380, swimming: 420 },
  { day: "Wed", running: 520, swimming: 120 },
  { day: "Thu", running: 140, swimming: 550 },
  { day: "Fri", running: 600, swimming: 350 },
];

const config = {
  running: { label: "Running", color: "var(--chart-1)" },
  swimming: { label: "Swimming", color: "var(--chart-2)" },
} satisfies ChartConfig;

const indicators = ["dot", "line", "dashed"] as const;

// The tooltip is forced open on the third day so the three indicator styles can be compared.
export default function ChartTooltipIndicators() {
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-3">
      {indicators.map((indicator) => (
        <div key={indicator} className="space-y-2">
          <p className="text-muted-foreground text-center text-xs">
            indicator=&quot;{indicator}&quot;
          </p>
          <ChartContainer config={config} className="aspect-auto h-44 w-full">
            <BarChart accessibilityLayer data={data}>
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                defaultIndex={2}
                active
                cursor={false}
                content={<ChartTooltipContent indicator={indicator} />}
              />
              <Bar
                dataKey="running"
                stackId="a"
                fill="var(--color-running)"
                radius={[0, 0, 4, 4]}
              />
              <Bar
                dataKey="swimming"
                stackId="a"
                fill="var(--color-swimming)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </div>
      ))}
    </div>
  );
}
