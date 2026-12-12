"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Line, LineChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

const stats = [
  {
    key: "mrr",
    label: "MRR",
    value: "$84,210",
    change: 8.2,
    color: "var(--color-blue-700)",
    data: [52, 58, 55, 63, 60, 68, 65, 72, 70, 78, 75, 84],
  },
  {
    key: "customers",
    label: "Customers",
    value: "2,941",
    change: 4.6,
    color: "var(--color-blue-500)",
    data: [40, 44, 42, 47, 45, 50, 48, 53, 51, 55, 54, 58],
  },
  {
    key: "arpu",
    label: "ARPU",
    value: "$28.63",
    change: -1.4,
    color: "var(--color-sky-400)",
    data: [31, 30, 32, 29, 30, 28, 30, 29, 27, 29, 28, 27],
  },
];

export default function LineChartSparklines() {
  return (
    <div className="mx-auto grid w-full max-w-[80%] divide-y overflow-hidden rounded-xl border bg-background sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((stat) => {
        const config = { value: { label: stat.label, color: stat.color } } satisfies ChartConfig;
        const positive = stat.change >= 0;
        const data = stat.data.map((value, i) => ({ i, value }));
        const last = data.length - 1;

        return (
          <div key={stat.key} className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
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
            <ChartContainer config={config} className="aspect-auto h-14 w-full">
              <LineChart data={data} margin={{ top: 6, left: 4, right: 6, bottom: 6 }}>
                <Line
                  dataKey="value"
                  type="monotone"
                  stroke="var(--color-value)"
                  strokeWidth={2}
                  isAnimationActive={false}
                  dot={(props: { cx?: number; cy?: number; index?: number }) =>
                    props.index === last && props.cx != null && props.cy != null ? (
                      <g key="last">
                        <circle cx={props.cx} cy={props.cy} r={6} fill="var(--color-value)" opacity={0.2} />
                        <circle cx={props.cx} cy={props.cy} r={3} fill="var(--color-value)" />
                      </g>
                    ) : (
                      <g key={props.index} />
                    )
                  }
                />
              </LineChart>
            </ChartContainer>
          </div>
        );
      })}
    </div>
  );
}
