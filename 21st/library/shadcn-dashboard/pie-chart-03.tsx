"use client";

import { Cell, Pie, PieChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const rings = [
  { key: "outer", label: "Outer", value: 80, color: "var(--color-blue-700)", ir: "83%", or: "95%" },
  { key: "middle", label: "Middle", value: 62, color: "var(--color-blue-500)", ir: "58%", or: "70%" },
  { key: "inner", label: "Inner", value: 45, color: "var(--color-blue-300)", ir: "33%", or: "45%" },
];

const chartConfig = {
  outer: { label: "Outer", color: "var(--color-blue-700)" },
  middle: { label: "Middle", color: "var(--color-blue-500)" },
  inner: { label: "Inner", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

export default function PieChart03() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Goal completion</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">62%</p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          3 goals tracked
        </span>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-70">
        <ChartContainer config={chartConfig} className="size-full">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            {rings.flatMap((ring) => [
              <Pie
                key={`${ring.key}-bg`}
                data={[{ value: 100 }]}
                dataKey="value"
                innerRadius={ring.ir}
                outerRadius={ring.or}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                isAnimationActive={false}
              >
                <Cell fill={ring.color} fillOpacity={0.15} />
              </Pie>,
              <Pie
                key={`${ring.key}-fg`}
                data={[
                  { value: ring.value, name: ring.key },
                  { value: 100 - ring.value },
                ]}
                dataKey="value"
                nameKey="name"
                innerRadius={ring.ir}
                outerRadius={ring.or}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                isAnimationActive={false}
              >
                <Cell fill={ring.color} />
                <Cell fillOpacity={0} />
              </Pie>,
            ])}
          </PieChart>
        </ChartContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0">
          <span className="text-sm font-normal leading-5 text-muted-foreground">Avg score</span>
          <span className="text-xl font-semibold tracking-tight text-foreground">62%</span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {rings.map((ring) => (
          <div key={ring.key} className="flex items-center gap-1.5 text-xs">
            <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: ring.color }} />
            <span className="text-muted-foreground">{ring.label}</span>
            <span className="font-medium text-foreground tabular-nums">{ring.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
