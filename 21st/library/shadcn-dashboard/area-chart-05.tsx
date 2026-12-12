'use client'

import { TrendingUp } from 'lucide-react'

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, } from '@/components/ui/chart'

export const description = 'A step area chart with two series'

const chartData = [
  { month: 'January', desktop: 140, mobile: 90 },
  { month: 'February', desktop: 210, mobile: 70 },
  { month: 'March', desktop: 180, mobile: 110 },
  { month: 'April', desktop: 120, mobile: 150 },
  { month: 'May', desktop: 170, mobile: 120 },
  { month: 'June', desktop: 240, mobile: 90 },
  { month: 'July', desktop: 200, mobile: 130 },
  { month: 'August', desktop: 150, mobile: 160 },
  { month: 'September', desktop: 190, mobile: 110 },
  { month: 'October', desktop: 260, mobile: 95 },
  { month: 'November', desktop: 220, mobile: 140 },
  { month: 'December', desktop: 170, mobile: 170 },
]

const chartConfig = {
  desktop: {
    label: 'Desktop',
    color: 'var(--color-violet-500)',
  },
  mobile: {
    label: 'Mobile',
    color: 'var(--color-pink-500)',
  },
} satisfies ChartConfig

export default function ChartAreaStepCode() {
  const totalVisitors = chartData.reduce((sum, d) => sum + d.desktop + d.mobile, 0)

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Total visitors</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{totalVisitors.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          9.4% vs last year
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-80 w-full">
        <AreaChart
          accessibilityLayer
          data={chartData}
          margin={{
            left: 12,
            right: 12,
          }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey='month'
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Area
            dataKey='mobile'
            type='step'
            fill='var(--color-mobile)'
            fillOpacity={0.3}
            stroke='var(--color-mobile)'
            stackId='a'
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing='ease-in-out'
          />
          <Area
            dataKey='desktop'
            type='step'
            fill='var(--color-desktop)'
            fillOpacity={0.3}
            stroke='var(--color-desktop)'
            stackId='a'
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing='ease-in-out'
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}
