"use client";

import { useId, useMemo, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

type Metric = "orders" | "revenue";

const chartConfig = {
  value: { label: "Value", color: "var(--color-violet-500)" },
} satisfies ChartConfig;

const COMPARE_LABEL = "Sep 29";

const labels = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
const data: Record<Metric, { current: number[]; previous: number[] }> = {
  revenue: {
    current: [2300, 1700, 1500, 2200, 3000, 2600, 3500, 4100, 3600, 3800, 2900, 2100],
    previous: [2100, 1500, 1600, 1900, 2700, 2500, 3200, 3700, 3500, 3300, 2800, 2000],
  },
  orders: {
    current: [38, 29, 26, 37, 49, 43, 56, 64, 57, 61, 46, 37],
    previous: [36, 26, 28, 33, 45, 41, 52, 60, 55, 54, 45, 35],
  },
};

const metrics: { key: Metric; label: string }[] = [
  { key: "orders", label: "Orders" },
  { key: "revenue", label: "Revenue" },
];

const formatValue = (metric: Metric, value: number, compact = false) => {
  if (metric === "orders") return Math.round(value).toLocaleString();
  if (compact) return value >= 1000 ? `$${(value / 1000).toFixed(1).replace(/\.0$/, "")}K` : `$${value}`;
  return `$${Math.round(value).toLocaleString()}`;
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function HighlightCursor(props: { points?: { x: number; y: number }[] }) {
  const [top, bottom] = props.points ?? [];
  if (!top || !bottom) return null;
  return <rect x={top.x - 16} y={top.y} width={32} height={bottom.y - top.y} rx={6} fill="var(--muted)" opacity={0.8} />;
}

export default function AreaChartOrdersOverview() {
  const id = useId().replace(/:/g, "");
  const [metric, setMetric] = useState<Metric>("revenue");

  const chartData = useMemo(
    () => labels.map((label, i) => ({ label, value: data[metric].current[i], previous: data[metric].previous[i] })),
    [metric],
  );
  const lastIndex = chartData.length - 1;

  return (
    <div className="mx-auto w-full max-w-[80%] overflow-hidden rounded-xl border bg-background">
      <div className="flex gap-8 border-b px-4">
        {metrics.map((m) => {
          const total = sum(data[m.key].current);
          const change = ((total - sum(data[m.key].previous)) / sum(data[m.key].previous)) * 100;
          const active = metric === m.key;
          const up = change >= 0;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setMetric(m.key)}
              className={cn(
                "-mb-px flex cursor-pointer flex-col items-start gap-0.5 border-b-2 pt-3 pb-2.5 text-left transition-colors",
                active ? "border-foreground" : "border-transparent hover:border-border",
              )}
            >
              <span className="text-xs text-muted-foreground">{m.label}</span>
              <span className="flex items-center gap-2">
                <span
                  className={cn("text-xl font-semibold tabular-nums", active ? "text-foreground" : "text-muted-foreground")}
                >
                  {formatValue(m.key, total)}
                </span>
                <span
                  className={cn(
                    "flex items-center gap-0.5 text-xs font-medium",
                    up ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
                  )}
                >
                  {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                  {Math.abs(change).toFixed(1)}%
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <ChartContainer config={chartConfig} className="h-72 w-full px-2 pt-6">
        <AreaChart data={chartData} margin={{ left: 0, right: 16, top: 8, bottom: 0 }}>
          <defs>
            <linearGradient id={`stroke-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--color-sky-500)" />
              <stop offset="55%" stopColor="var(--color-violet-500)" />
              <stop offset="100%" stopColor="var(--color-pink-500)" />
            </linearGradient>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--color-sky-500)" stopOpacity={0.35} />
              <stop offset="55%" stopColor="var(--color-violet-500)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-pink-500)" stopOpacity={0.35} />
            </linearGradient>
            {/* Background-colored stripes laid over the fill leave thin colored diagonal lines */}
            <pattern id={`hatch-${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--background)" strokeWidth="4.5" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--color-border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={52}
            tickCount={4}
            tickFormatter={(value) => formatValue(metric, Number(value), true)}
          />
          <Tooltip
            cursor={<HighlightCursor />}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as (typeof chartData)[number];
              return (
                <div className="grid min-w-36 gap-1 rounded-lg border bg-background px-3 py-2 text-xs shadow-lg">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">{point.label}</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {formatValue(metric, point.value)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">{COMPARE_LABEL}</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {formatValue(metric, point.previous)}
                    </span>
                  </div>
                </div>
              );
            }}
          />
          <Area dataKey="value" type="natural" fill={`url(#fill-${id})`} stroke="none" activeDot={false} tooltipType="none" />
          <Area dataKey="value" type="natural" fill={`url(#hatch-${id})`} stroke="none" activeDot={false} tooltipType="none" />
          {/* Line on top so the hatching never cuts through it */}
          <Area
            dataKey="value"
            type="natural"
            fill="none"
            stroke={`url(#stroke-${id})`}
            strokeWidth={2.5}
            activeDot={{ r: 5, fill: "var(--background)", stroke: "var(--color-violet-500)", strokeWidth: 2 }}
            dot={(props: { cx?: number; cy?: number; index?: number }) =>
              props.index === lastIndex && props.cx != null && props.cy != null ? (
                <g key="last">
                  <circle cx={props.cx} cy={props.cy} r={8} fill="var(--color-pink-500)" opacity={0.2} />
                  <circle cx={props.cx} cy={props.cy} r={4.5} fill="var(--color-pink-500)" stroke="var(--background)" strokeWidth={2} />
                </g>
              ) : (
                <g key={props.index} />
              )
            }
          />
        </AreaChart>
      </ChartContainer>

      <div className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Updated 5 min ago
        </span>
        <span>{metrics.find((m) => m.key === metric)!.label} per 2 hours</span>
      </div>
    </div>
  );
}
