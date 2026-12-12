"use client";

import { Cell, Label, Pie, PieChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartData = [
  { name: "Segment A", value: 45, color: "var(--color-blue-700)" },
  { name: "Segment B", value: 25, color: "var(--color-blue-500)" },
  { name: "Segment C", value: 20, color: "var(--color-blue-400)" },
  { name: "Segment D", value: 10, color: "var(--color-blue-300)" },
];

const chartConfig = {
  "Segment A": { label: "Segment A", color: "var(--color-blue-700)" },
  "Segment B": { label: "Segment B", color: "var(--color-blue-500)" },
  "Segment C": { label: "Segment C", color: "var(--color-blue-400)" },
  "Segment D": { label: "Segment D", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

export default function PieChart04() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Audience segments</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">4 segments</p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          Avg score 62%
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-65">
        <PieChart>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius="72%"
            outerRadius="88%"
            paddingAngle={2}
            startAngle={90}
            endAngle={-270}
            strokeWidth={0}
            cornerRadius={0}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 12} className="fill-muted-foreground text-sm font-normal">
                        Avg score
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 14} className="fill-foreground text-xl font-semibold">
                        62%
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="flex flex-wrap justify-center gap-4">
        {chartData.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs">
            <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-muted-foreground">{d.name}</span>
            <span className="font-medium text-foreground tabular-nums">{d.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
