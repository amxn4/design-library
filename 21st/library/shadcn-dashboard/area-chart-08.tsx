"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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

// 90 days of visitor data ending on 30 Jun 2026
const chartData = Array.from({ length: 90 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 3, 2 + i));
  return {
    date: date.toISOString().slice(0, 10),
    desktop: Math.round(260 + Math.sin(i / 7) * 90 + Math.sin(i / 2.3) * 12),
    mobile: Math.round(220 + Math.sin(i / 7 + 2.2) * 80 + Math.sin(i / 2.1) * 10),
  };
});

const ranges = [
  { value: "7d", label: "7 days", days: 7 },
  { value: "30d", label: "30 days", days: 30 },
  { value: "90d", label: "3 months", days: 90 },
];

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export default function AreaChartInteractive() {
  const [range, setRange] = useState("30d");

  const filteredData = useMemo(() => {
    const days = ranges.find((r) => r.value === range)?.days ?? 30;
    return chartData.slice(-days);
  }, [range]);

  const total = filteredData.reduce((sum, d) => sum + d.desktop + d.mobile, 0);

  return (
    <div className="mx-auto w-full max-w-[80%] rounded-xl border bg-background p-5 flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Total visitors</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[range]}
          onValueChange={(value) => value.length && setRange(value[value.length - 1])}
          aria-label="Time range"
        >
          {ranges.map((r) => (
            <ToggleGroupItem key={r.value} value={r.value} className="px-3 text-xs">
              {r.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ChartContainer config={chartConfig} className="h-80 w-full">
        <AreaChart accessibilityLayer data={filteredData} margin={{ left: -16, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={32}
            tickFormatter={formatDate}
          />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="dot" labelFormatter={(value) => formatDate(String(value))} />}
          />
          <Area
            dataKey="mobile"
            type="natural"
            fill="var(--color-mobile)"
            fillOpacity={0.25}
            stroke="var(--color-mobile)"
            strokeWidth={2}
          />
          <Area
            dataKey="desktop"
            type="natural"
            fill="var(--color-desktop)"
            fillOpacity={0.25}
            stroke="var(--color-desktop)"
            strokeWidth={2}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
