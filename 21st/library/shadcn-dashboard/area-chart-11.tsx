"use client";

import { AlertTriangle } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const THRESHOLD = 80;

const chartConfig = {
  cpu: {
    label: "CPU load",
    color: "var(--color-orange-500)",
  },
  threshold: {
    label: "Threshold",
    color: "var(--color-rose-500)",
  },
} satisfies ChartConfig;

const chartData = [
  { time: "00:00", cpu: 32 }, { time: "02:00", cpu: 58 }, { time: "04:00", cpu: 44 },
  { time: "06:00", cpu: 72 }, { time: "08:00", cpu: 52 }, { time: "10:00", cpu: 86 },
  { time: "12:00", cpu: 64 }, { time: "14:00", cpu: 91 }, { time: "16:00", cpu: 70 },
  { time: "18:00", cpu: 56 }, { time: "20:00", cpu: 78 }, { time: "22:00", cpu: 48 },
];

export default function AreaChartThreshold() {
  const breaches = chartData.filter((d) => d.cpu > THRESHOLD).length;
  const peak = Math.max(...chartData.map((d) => d.cpu));

  return (
    <div className="mx-auto w-full max-w-[80%] rounded-xl border bg-background p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Peak CPU load (24h)</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{peak}%</p>
        </div>
        {breaches > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            <AlertTriangle className="size-3.5" />
            {breaches} readings above {THRESHOLD}%
          </span>
        )}
      </div>

      <ChartContainer config={chartConfig} className="h-80 w-full">
        <AreaChart accessibilityLayer data={chartData} margin={{ left: -16, right: 12, top: 16 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => `${value}%`}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                indicator="line"
                formatter={(value) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">CPU load</span>
                    <span
                      className={
                        Number(value) > THRESHOLD
                          ? "font-mono font-medium text-rose-600 tabular-nums dark:text-rose-400"
                          : "font-mono font-medium tabular-nums"
                      }
                    >
                      {value}%
                    </span>
                  </div>
                )}
              />
            }
          />
          <ReferenceLine
            y={THRESHOLD}
            stroke="var(--color-threshold)"
            strokeDasharray="6 4"
            strokeWidth={1.5}
            label={{
              value: `Threshold ${THRESHOLD}%`,
              position: "insideTopRight",
              fill: "var(--color-threshold)",
              fontSize: 11,
            }}
          />
          <Area
            dataKey="cpu"
            type="monotone"
            fill="var(--color-cpu)"
            fillOpacity={0.2}
            stroke="var(--color-cpu)"
            strokeWidth={2}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
