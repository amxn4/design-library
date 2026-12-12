"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { AlertTriangle } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const SLA_MS = 300;

const chartConfig = {
  latency: { label: "Response time", color: "var(--color-blue-600)" },
} satisfies ChartConfig;

const chartData = [
  { time: "00:00", latency: 182 }, { time: "02:00", latency: 164 }, { time: "04:00", latency: 158 },
  { time: "06:00", latency: 214 }, { time: "08:00", latency: 268 }, { time: "10:00", latency: 342 },
  { time: "12:00", latency: 296 }, { time: "14:00", latency: 371 }, { time: "16:00", latency: 284 },
  { time: "18:00", latency: 246 }, { time: "20:00", latency: 318 }, { time: "22:00", latency: 205 },
];

export default function LineChartResponseTime() {
  const breaches = chartData.filter((d) => d.latency > SLA_MS).length;
  const average = Math.round(chartData.reduce((sum, d) => sum + d.latency, 0) / chartData.length);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Avg. response time (24h)</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{average} ms</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-3.5" />
          {breaches} readings over {SLA_MS} ms SLA
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-72 w-full">
        <LineChart accessibilityLayer data={chartData} margin={{ left: -8, right: 12, top: 16 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} domain={[0, 400]} tickFormatter={(v) => `${v}ms`} />
          <ChartTooltip cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }} content={<ChartTooltipContent indicator="line" />} />
          <ReferenceLine
            y={SLA_MS}
            stroke="var(--color-rose-500)"
            strokeDasharray="6 4"
            label={{ value: `SLA ${SLA_MS}ms`, position: "insideTopRight", fill: "var(--color-rose-500)", fontSize: 11 }}
          />
          <Line
            dataKey="latency"
            type="step"
            stroke="var(--color-latency)"
            strokeWidth={2}
            // Only readings above the SLA get a dot, in red
            dot={(props: { cx?: number; cy?: number; index?: number; payload?: { latency: number } }) =>
              props.payload && props.payload.latency > SLA_MS && props.cx != null && props.cy != null ? (
                <circle key={props.index} cx={props.cx} cy={props.cy} r={4.5} fill="var(--color-rose-500)" stroke="var(--background)" strokeWidth={2} />
              ) : (
                <g key={props.index} />
              )
            }
            activeDot={{ r: 5, fill: "var(--color-latency)", stroke: "var(--background)", strokeWidth: 2 }}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
