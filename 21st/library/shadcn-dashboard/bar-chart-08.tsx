"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--color-blue-500)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--color-emerald-500)",
  },
} satisfies ChartConfig;

type Series = keyof typeof chartConfig;

// 30 days of visitors ending on 30 Jun 2026
const chartData = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 5, 1 + i));
  return {
    date: date.toISOString().slice(0, 10),
    desktop: Math.round(260 + Math.sin(i / 3) * 90 + Math.sin(i / 1.3) * 25),
    mobile: Math.round(200 + Math.sin(i / 3 + 2) * 70 + Math.sin(i / 1.6) * 20),
  };
});

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export default function BarChartInteractive() {
  const [active, setActive] = useState<Series>("desktop");

  const totals = useMemo(
    () => ({
      desktop: chartData.reduce((sum, d) => sum + d.desktop, 0),
      mobile: chartData.reduce((sum, d) => sum + d.mobile, 0),
    }),
    [],
  );

  return (
    <div className="mx-auto w-full max-w-[80%] overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-col border-b sm:flex-row sm:items-stretch">
        <div className="flex flex-1 flex-col justify-center gap-1 px-5 py-4">
          <p className="text-sm font-medium text-foreground">Daily visitors</p>
          <p className="text-xs text-muted-foreground">Last 30 days, by device</p>
        </div>
        <div className="flex">
          {(Object.keys(chartConfig) as Series[]).map((key) => (
            <button
              key={key}
              type="button"
              data-active={active === key}
              onClick={() => setActive(key)}
              className={cn(
                "relative flex flex-1 cursor-pointer flex-col justify-center gap-1 border-t px-5 py-4 text-left transition-colors sm:border-t-0 sm:border-l",
                active === key ? "bg-muted/60" : "hover:bg-muted/30",
              )}
            >
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-2 rounded-full" style={{ backgroundColor: chartConfig[key].color }} />
                {chartConfig[key].label}
              </span>
              <span className="text-2xl font-semibold text-foreground tabular-nums">
                {totals[key].toLocaleString()}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <BarChart accessibilityLayer data={chartData} margin={{ left: -16, right: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={28}
              tickFormatter={formatDate}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.6 }}
              content={
                <ChartTooltipContent
                  className="w-40"
                  nameKey={active}
                  labelFormatter={(value) => formatDate(String(value))}
                />
              }
            />
            <Bar dataKey={active} fill={`var(--color-${active})`} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}
