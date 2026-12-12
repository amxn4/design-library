'use client'

import { Bar, BarChart, CartesianGrid, XAxis, Rectangle } from 'recharts'
import { TrendingUp } from 'lucide-react'
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export const description = 'A stacked bar chart with a legend'

const chartData = [
  { month: 'January', desktop: 186, mobile: 112 },
  { month: 'February', desktop: 248, mobile: 156 },
  { month: 'March', desktop: 207, mobile: 131 },
  { month: 'April', desktop: 273, mobile: 168 },
  { month: 'May', desktop: 219, mobile: 142 },
  { month: 'June', desktop: 296, mobile: 181 },
  { month: 'July', desktop: 241, mobile: 158 },
  { month: 'August', desktop: 312, mobile: 194 },
  { month: 'September', desktop: 264, mobile: 170 },
]

const chartConfig = {
  desktop: {
    label: 'Desktop',
    color: 'var(--color-blue-500)',
  },
  mobile: {
    label: 'Mobile',
    color: 'var(--color-sky-300)',
  },
} satisfies ChartConfig

// Thin background-colored line on top of each segment separates the stack
const BarWithBorderTop = (props: any) => {
  const { x, y, width, height } = props
  if (!width || !height) return null
  return (
    <g>
      <Rectangle {...props} />
      <line
        x1={x}
        y1={y}
        x2={x + width}
        y2={y}
        stroke="var(--background)"
        strokeWidth={2}
      />
    </g>
  )
}

export default function ChartBarMixedCode() {
  const total = chartData.reduce((sum, d) => sum + d.desktop + d.mobile, 0)

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Total sessions</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          7.4% vs last year
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-80 w-full">
        <BarChart accessibilityLayer data={chartData} barSize={30}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis
            dataKey='month'
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar
            dataKey='desktop'
            stackId='a'
            fill='var(--color-desktop)'
            radius={[0, 0, 0, 0]}
            shape={<BarWithBorderTop />}
          />
          <Bar
            dataKey='mobile'
            stackId='a'
            fill='var(--color-mobile)'
            radius={[4, 4, 0, 0]}
            shape={<BarWithBorderTop />}
          />
        </BarChart>
      </ChartContainer>
    </div>
  )
}
