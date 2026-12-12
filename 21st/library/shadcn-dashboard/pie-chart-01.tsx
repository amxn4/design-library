"use client";

import { TrendingUp } from "lucide-react";
import { Cell, Label, Pie, PieChart, Tooltip, TooltipContentProps } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";

const segments = [
  { name: "Website", count: 36, percentage: 60, color: "var(--color-blue-700)" },
  { name: "Marketplace", count: 12, percentage: 20, color: "var(--color-blue-500)" },
  { name: "Affiliate", count: 12, percentage: 20, color: "var(--color-blue-300)" },
];

const chartData = segments.flatMap(({ name, count, percentage, color }) =>
  Array.from({ length: count }, () => ({ value: 1, name, percentage, color }))
);

const chartConfig = {
  Website: { label: "Website", color: "var(--color-blue-700)" },
  Marketplace: { label: "Marketplace", color: "var(--color-blue-500)" },
  Affiliate: { label: "Affiliate", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

function CustomTooltip({ active, payload }: Partial<TooltipContentProps<number, string>>) {
  if (!active || !payload?.length) return null;
  const { name, percentage, color } = payload[0].payload as {
    name: string;
    percentage: number;
    color: string;
  };
  return (
    <div className="rounded-lg border border-border bg-background px-3 py-2 shadow-md">
      <div className="flex items-center gap-2 text-sm">
        <span className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: color }} />
        <span className="text-muted-foreground">{name}</span>
        <span className="ml-1 font-semibold text-foreground">{percentage}%</span>
      </div>
    </div>
  );
}

export default function PieChart01() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Sales by channel</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">$27,850</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          6.8% this month
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[265px]">
        <PieChart>
          <Tooltip cursor={false} content={<CustomTooltip />} isAnimationActive={false} />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius="65%"
            outerRadius="88%"
            paddingAngle={2}
            startAngle={90}
            endAngle={450}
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
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 12} className="fill-muted-foreground text-sm font-normal">
                        Total
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 14} className="fill-foreground text-xl font-semibold">
                        $27,850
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
        {segments.map((s) => (
          <div key={s.name} className="flex items-center gap-1.5 text-xs">
            <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="text-muted-foreground">{s.name}</span>
            <span className="font-medium text-foreground tabular-nums">{s.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
