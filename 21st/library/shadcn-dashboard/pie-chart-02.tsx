"use client";

import { TrendingUp } from "lucide-react";
import { Cell, Label, Pie, PieChart, Tooltip, TooltipContentProps } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";

const segments = [
  { name: "Segment 1", count: 11, color: "var(--color-blue-700)" },
  { name: "Segment 2", count: 11, color: "var(--color-blue-600)" },
  { name: "Segment 3", count: 11, color: "var(--color-blue-500)" },
  { name: "Segment 4", count: 11, color: "var(--color-blue-400)" },
  { name: "Segment 5", count: 11, color: "var(--color-blue-300)" },
];

const chartData = segments.flatMap(({ name, count, color }) =>
  Array.from({ length: count }, () => ({ value: 1, name, color }))
);

const chartConfig = {
  "Segment 1": { label: "Segment 1", color: "var(--color-blue-700)" },
  "Segment 2": { label: "Segment 2", color: "var(--color-blue-600)" },
  "Segment 3": { label: "Segment 3", color: "var(--color-blue-500)" },
  "Segment 4": { label: "Segment 4", color: "var(--color-blue-400)" },
  "Segment 5": { label: "Segment 5", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

function CustomTooltip({ active, payload }: Partial<TooltipContentProps<number, string>>) {
  if (!active || !payload?.length) return null;
  const { name, color } = payload[0].payload as { name: string; color: string };
  return (
    <div className="rounded-lg border border-border bg-background px-3 py-2 shadow-md">
      <div className="flex items-center gap-2 text-sm">
        <span className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: color }} />
        <span className="text-muted-foreground">{name}</span>
      </div>
    </div>
  );
}

export default function PieChart02() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Total orders</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">8,364</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          4.1% vs last week
        </span>
      </div>

      <div className="h-30 w-full overflow-hidden">
        <ChartContainer config={chartConfig} className="h-65 w-full">
          <PieChart>
            <Tooltip cursor={false} content={<CustomTooltip />} isAnimationActive={false} />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              startAngle={180}
              endAngle={0}
              innerRadius="60%"
              outerRadius="88%"
              paddingAngle={1.5}
              strokeWidth={0}
              cornerRadius={3}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) - 10}
                          className="fill-foreground text-3xl font-semibold tracking-tight"
                        >
                          8364
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </div>
    </div>
  );
}
