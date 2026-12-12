'use client'

import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine } from 'recharts'
import { TrendingUp } from 'lucide-react'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export const description = 'A bar chart with negative values'

const chartData = [
  { month: 'Jan', visitors: 186 },
  { month: 'Feb', visitors: 230 },
  { month: 'Mar', visitors: -147 },
  { month: 'Apr', visitors: 173 },
  { month: 'May', visitors: -109 },
  { month: 'Jun', visitors: 254 },
  { month: 'Jul', visitors: -180 },
  { month: 'Aug', visitors: 270 },
  { month: 'Sep', visitors: -96 },
  { month: 'Oct', visitors: 212 },
]

const chartConfig = {
  visitors: {
    label: 'Net visitors',
  },
} satisfies ChartConfig

export default function ChartBarNegativeCode() {
  const net = chartData.reduce((sum, d) => sum + d.visitors, 0)

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Net visitor change</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">+{net.toLocaleString()}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-[2px] bg-emerald-500" />
            Gained
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-[2px] bg-rose-500" />
            Lost
          </span>
          <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="size-3.5" />
            6 of 10 months up
          </span>
        </div>
      </div>
      <ChartContainer config={chartConfig} className="h-72 w-full">
        <BarChart accessibilityLayer data={chartData} barSize={30} margin={{ top: 24, bottom: 24 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <ReferenceLine y={0} stroke="var(--border)" />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel hideIndicator />}
          />
          <Bar dataKey='visitors' radius={4}>
            <LabelList position='top' dataKey='month' fillOpacity={1} fill='var(--muted-foreground)' fontSize={12} />
            {chartData.map((item) => (
              <Cell
                key={item.month}
                fill={item.visitors > 0 ? 'var(--color-emerald-500)' : 'var(--color-rose-500)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  )
}
