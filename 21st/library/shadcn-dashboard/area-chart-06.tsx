'use client'

import { TrendingDown } from 'lucide-react'

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export const description = 'A linear area chart'

const chartData = [
  { month: 'January', desktop: 22 },
  { month: 'February', desktop: 38 },
  { month: 'March', desktop: 30 },
  { month: 'April', desktop: 18 },
  { month: 'May', desktop: 28 },
  { month: 'June', desktop: 44 },
  { month: 'July', desktop: 36 },
  { month: 'August', desktop: 24 },
  { month: 'September', desktop: 34 },
  { month: 'October', desktop: 48 },
  { month: 'November', desktop: 40 },
  { month: 'December', desktop: 30 },
]


const chartConfig = {
  desktop: {
    label: 'Desktop',
    color: 'var(--color-sky-500)',
  },
} satisfies ChartConfig

export default function LinearCode() {
  const totalSessions = chartData.reduce((sum, d) => sum + d.desktop, 0)

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Desktop sessions</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{totalSessions.toLocaleString()}k</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          <TrendingDown className="size-3.5" />
          2.1% vs last year
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-80 w-full">
        <AreaChart
          accessibilityLayer
          data={chartData}
          margin={{
            left: 12,
            right: 12,
          }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey='month'
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator='dot' hideLabel />}
          />
          <Area
            dataKey='desktop'
            type='linear'
            fill='var(--color-desktop)'
            fillOpacity={0.2}
            stroke='var(--color-desktop)'
            strokeWidth={2}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}
