"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

// 90 days of deterministic sample data, so server and client render the same values.
const data = Array.from({ length: 90 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 6, 1 + index));
  return {
    date: date.toISOString().slice(0, 10),
    desktop: 180 + Math.round(120 * Math.sin(index / 6) + (index % 7) * 18),
    mobile: 140 + Math.round(90 * Math.cos(index / 8) + (index % 5) * 15),
  };
});

const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

const ranges = { "7d": 7, "30d": 30, "90d": 90 } as const;

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

export default function ChartInteractiveArea() {
  const [range, setRange] = React.useState<keyof typeof ranges>("30d");
  const visible = data.slice(-ranges[range]);

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Visitors</p>
          <p className="text-muted-foreground text-xs">
            Showing the last {ranges[range]} days
          </p>
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={range}
          onValueChange={(value) =>
            value && setRange(value as keyof typeof ranges)
          }
          aria-label="Time range"
        >
          <ToggleGroupItem value="7d">7 days</ToggleGroupItem>
          <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
          <ToggleGroupItem value="90d">90 days</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <AreaChart accessibilityLayer data={visible}>
          <defs>
            {Object.keys(config).map((key) => (
              <linearGradient
                key={key}
                id={`range-fill-${key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.8} />
                <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.1} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={32}
            tickFormatter={formatDate}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                indicator="dot"
                labelFormatter={(value) => formatDate(String(value))}
              />
            }
          />
          <Area
            dataKey="mobile"
            type="natural"
            fill="url(#range-fill-mobile)"
            stroke="var(--color-mobile)"
            stackId="a"
          />
          <Area
            dataKey="desktop"
            type="natural"
            fill="url(#range-fill-desktop)"
            stroke="var(--color-desktop)"
            stackId="a"
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
