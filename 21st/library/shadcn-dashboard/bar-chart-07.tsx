'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { TrendingUp } from 'lucide-react'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'

export const description = 'A multiple bar chart'

const chartData = [
  { date: "Jan", group1: 26000, group2: 21000, group3: 15000, group4: 12000, group5: 8000 },
  { date: "Feb", group1: 34000, group2: 27000, group3: 22000, group4: 17000, group5: 13000 },
  { date: "Mar", group1: 29000, group2: 31000, group3: 18000, group4: 21000, group5: 10000 },
  { date: "Apr", group1: 36000, group2: 24000, group3: 26000, group4: 15000, group5: 16000 },
  { date: "May", group1: 27000, group2: 32000, group3: 20000, group4: 23000, group5: 11000 },
  { date: "Jun", group1: 38000, group2: 26000, group3: 28000, group4: 18000, group5: 17000 },
  { date: "Jul", group1: 31000, group2: 34000, group3: 21000, group4: 25000, group5: 13000 },
]

const chartConfig = {
  group1: { label: 'North', color: 'var(--color-blue-700)' },
  group2: { label: 'South', color: 'var(--color-blue-600)' },
  group3: { label: 'East', color: 'var(--color-blue-500)' },
  group4: { label: 'West', color: 'var(--color-blue-400)' },
  group5: { label: 'Central', color: 'var(--color-blue-300)' },
} satisfies ChartConfig

type GroupKey = keyof typeof chartConfig

interface SegBarProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
}

function SegmentedBar({ x = 0, y = 0, width = 0, height = 0, fill }: SegBarProps) {
  if (!height || height <= 0 || !width || width <= 0) return null;
  const segH = 4;
  const gap = 3;
  const period = segH + gap;
  const count = Math.floor(height / period);
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => (
        <rect
          key={i}
          x={x}
          y={y + height - segH - i * period}
          width={width}
          height={segH}
          fill={fill}
          rx={1}
          ry={1}
        />
      ))}
    </g>
  );
}

export default function ChartBarInteractiveCode() {
  const total = chartData.reduce(
    (sum, d) => sum + (Object.keys(chartConfig) as GroupKey[]).reduce((s, k) => s + d[k], 0),
    0,
  )

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Sales by region</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${(total / 1000).toLocaleString()}k</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          11.3% vs last year
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-72 w-full">
        <BarChart
          accessibilityLayer
          data={chartData}
          margin={{ top: 4, right: 0, left: -8, bottom: 0 }}
          barSize={12}
          barGap={3}
          barCategoryGap="20%"
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeDasharray="4 4"
          />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={4}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            tickFormatter={(v) => (v === 0 ? "0" : `${v / 1000}k`)}
            domain={[0, 40000]}
            ticks={[0, 10000, 20000, 30000, 40000]}
            width={32}
          />
          <ChartTooltip
            cursor={{
              stroke: "var(--border)",
              strokeWidth: 1,
              strokeDasharray: "4 4",
              fill: "transparent",
            }}
            content={<ChartTooltipContent />}
          />
          <ChartLegend content={<ChartLegendContent />} />
          {(Object.keys(chartConfig) as GroupKey[]).map((key, i) => (
            <Bar
              key={key}
              dataKey={key}
              fill={`var(--color-${key})`}
              shape={(props: SegBarProps) => <SegmentedBar {...props} />}
              radius={0}
              isAnimationActive
              animationBegin={i * 80}
              animationDuration={700}
              animationEasing="ease-out"
            />
          ))}
        </BarChart>
      </ChartContainer>
    </div>
  )
}
