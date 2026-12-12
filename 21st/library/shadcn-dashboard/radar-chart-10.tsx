"use client";

import { useState } from "react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartConfig = {
  us: { label: "US East", color: "var(--color-blue-500)" },
  eu: { label: "EU West", color: "var(--color-emerald-500)" },
  ap: { label: "Asia Pacific", color: "var(--color-pink-500)" },
} satisfies ChartConfig;

type Region = keyof typeof chartConfig;

const chartData = [
  { metric: "Uptime", us: 99, eu: 97, ap: 94 },
  { metric: "Latency", us: 82, eu: 90, ap: 68 },
  { metric: "Throughput", us: 88, eu: 76, ap: 84 },
  { metric: "Error rate", us: 91, eu: 86, ap: 79 },
  { metric: "Capacity", us: 72, eu: 81, ap: 92 },
];

export default function RadarChartRegionHealth() {
  const [hidden, setHidden] = useState<Region[]>([]);

  const toggle = (region: Region) =>
    setHidden((prev) => (prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region]));

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Infrastructure health by region</p>
          <p className="text-2xl font-semibold text-foreground">3 regions monitored</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(chartConfig) as Region[]).map((region) => {
            const isHidden = hidden.includes(region);
            return (
              <button
                key={region}
                type="button"
                onClick={() => toggle(region)}
                aria-pressed={!isHidden}
                className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-foreground transition-opacity hover:bg-muted data-[hidden=true]:opacity-40"
                data-hidden={isHidden}
              >
                <span className="size-2 rounded-full" style={{ backgroundColor: chartConfig[region].color }} />
                {chartConfig[region].label}
              </button>
            );
          })}
        </div>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-80">
        <RadarChart data={chartData} outerRadius="72%">
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
          <PolarGrid stroke="var(--border)" radialLines={false} />
          <PolarAngleAxis dataKey="metric" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          {(Object.keys(chartConfig) as Region[]).map((region) => (
            <Radar
              key={region}
              dataKey={region}
              hide={hidden.includes(region)}
              stroke={`var(--color-${region})`}
              fill="none"
              strokeWidth={2}
              dot={{ r: 3, fill: `var(--color-${region})`, fillOpacity: 1 }}
            />
          ))}
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
