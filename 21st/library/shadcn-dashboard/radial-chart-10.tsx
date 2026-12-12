"use client";

import { useState } from "react";
import { HardDrive } from "lucide-react";
import { Label, PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const servers = {
  web: { label: "web-01", used: 312, capacity: 500 },
  db: { label: "db-01", used: 842, capacity: 1000 },
  cache: { label: "cache-01", used: 96, capacity: 256 },
};

type Server = keyof typeof servers;

// Ring color changes as usage crosses the warning thresholds
const levels = [
  { max: 70, label: "Healthy", color: "var(--color-emerald-500)", badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { max: 85, label: "Warning", color: "var(--color-amber-500)", badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  { max: 100, label: "Critical", color: "var(--color-rose-500)", badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
];

const chartConfig = {
  usage: { label: "Usage" },
} satisfies ChartConfig;

export default function RadialChartStorageThreshold() {
  const [server, setServer] = useState<Server>("db");
  const { used, capacity } = servers[server];
  const percent = (used / capacity) * 100;
  const level = levels.find((l) => percent <= l.max) ?? levels[levels.length - 1];

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <HardDrive className="size-3.5" />
            Disk usage
          </p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">
            {used} <span className="text-base font-normal text-muted-foreground">/ {capacity} GB</span>
          </p>
        </div>
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[server]}
          onValueChange={(value) => value.length && setServer(value[value.length - 1] as Server)}
          aria-label="Server"
        >
          {(Object.keys(servers) as Server[]).map((key) => (
            <ToggleGroupItem key={key} value={key} className="px-3 font-mono text-xs">
              {servers[key].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-60">
        <RadialBarChart
          data={[{ name: "usage", value: percent, fill: level.color }]}
          startAngle={225}
          endAngle={-45}
          innerRadius="76%"
          outerRadius="100%"
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} cornerRadius={12}>
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 6} className="fill-foreground text-3xl font-semibold">
                        {percent.toFixed(0)}%
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className="fill-muted-foreground text-xs">
                        {capacity - used} GB free
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </RadialBar>
        </RadialBarChart>
      </ChartContainer>

      <div className="flex items-center justify-center gap-2 text-xs">
        <span className={`rounded-full px-2.5 py-1 font-medium ${level.badge}`}>{level.label}</span>
        <span className="text-muted-foreground">Alerts at 70% and 85%</span>
      </div>
    </div>
  );
}
