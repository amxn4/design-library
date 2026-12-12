'use client'

import { TrendingUp } from 'lucide-react'

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

export const description = 'A stacked area chart with expand stacking'

const chartData = [
  { month: 'January', desktop: 186, mobile: 80, other: 60 },
  { month: 'February', desktop: 150, mobile: 140, other: 90 },
  { month: 'March', desktop: 210, mobile: 100, other: 50 },
  { month: 'April', desktop: 170, mobile: 160, other: 80 },
  { month: 'May', desktop: 230, mobile: 90, other: 110 },
  { month: 'June', desktop: 160, mobile: 150, other: 70 },
  { month: 'July', desktop: 200, mobile: 120, other: 100 },
  { month: 'August', desktop: 240, mobile: 90, other: 60 },
  { month: 'September', desktop: 180, mobile: 160, other: 90 },
  { month: 'October', desktop: 220, mobile: 110, other: 120 },
  { month: 'November', desktop: 170, mobile: 170, other: 80 },
  { month: 'December', desktop: 230, mobile: 120, other: 100 },
]

const chartConfig = {
  desktop: {
    label: 'Desktop',
    color: 'var(--color-sky-500)',
  },
  mobile: {
    label: 'Tablet',
    color: 'var(--color-violet-500)',
  },
  other: {
    label: 'Mobile',
    color: 'var(--color-amber-500)',
  },
} satisfies ChartConfig

export default function ChartAreaStackedExpandCode() {
  const totals = chartData.reduce((acc, d) => ({ desktop: acc.desktop + d.desktop, all: acc.all + d.desktop + d.mobile + d.other }), { desktop: 0, all: 0 })

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Desktop share</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{((totals.desktop / totals.all) * 100).toFixed(1)}%</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          1.8% vs last year
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-80 w-full">
        <AreaChart
          accessibilityLayer
          data={chartData}
          margin={{
            left: 12,
            right: 12,
            top: 12,
          }}
          stackOffset='expand'>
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
            content={<ChartTooltipContent indicator='line' />}
          />
          <Area
            dataKey='other'
            type='natural'
            fill='var(--color-other)'
            fillOpacity={0.35}
            stroke='var(--color-other)'
            stackId='a'
          />
          <Area
            dataKey='mobile'
            type='natural'
            fill='var(--color-mobile)'
            fillOpacity={0.35}
            stroke='var(--color-mobile)'
            stackId='a'
          />
          <Area
            dataKey='desktop'
            type='natural'
            fill='var(--color-desktop)'
            fillOpacity={0.35}
            stroke='var(--color-desktop)'
            stackId='a'
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}
