"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Area, AreaChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

const stats = [
  {
    key: "revenue",
    label: "Revenue",
    value: "$48,290",
    change: 12.4,
    color: "var(--color-emerald-500)",
    data: [30, 46, 38, 52, 41, 58, 47, 63, 50, 66, 55, 70],
  },
  {
    key: "users",
    label: "Active users",
    value: "8,412",
    change: 6.1,
    color: "var(--color-sky-500)",
    data: [40, 52, 44, 58, 49, 61, 53, 57, 64, 55, 68, 62],
  },
  {
    key: "churn",
    label: "Churn rate",
    value: "2.8%",
    change: -0.6,
    color: "var(--color-rose-500)",
    data: [52, 44, 50, 40, 47, 36, 43, 38, 41, 33, 37, 30],
  },
];

export default function AreaChartSparklineCards() {
  return (
    <div className="mx-auto grid w-full max-w-[80%] divide-y overflow-hidden rounded-xl border bg-background sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((stat) => {
        const config = { value: { label: stat.label, color: stat.color } } satisfies ChartConfig;
        const positive = stat.change >= 0;
        const data = stat.data.map((value, i) => ({ i, value }));

        return (
          <div key={stat.key} className="flex flex-col gap-3 pt-4">
            <div className="flex items-start justify-between gap-2 px-4">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-semibold text-foreground tabular-nums">{stat.value}</p>
              </div>
              <span
                className={cn(
                  "flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium",
                  positive
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
                )}
              >
                {positive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {Math.abs(stat.change)}%
              </span>
            </div>
            <ChartContainer config={config} className="aspect-auto h-16 w-full">
              <AreaChart data={data} margin={{ top: 4, left: 0, right: 0, bottom: 0 }}>
                <Area
                  dataKey="value"
                  type="monotone"
                  fill="var(--color-value)"
                  fillOpacity={0.15}
                  stroke="var(--color-value)"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        );
      })}
    </div>
  );
}
