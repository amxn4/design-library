"use client";

import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";
import { Sparkles } from "lucide-react";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const chartConfig = {
  actual: { label: "Actual", color: "var(--color-blue-600)" },
  forecast: { label: "Forecast", color: "var(--color-blue-400)" },
  range: { label: "Confidence range", color: "var(--color-blue-200)" },
} satisfies ChartConfig;

// The forecast starts at the last actual month so the two lines join up
const chartData = [
  { month: "Jan", actual: 42 },
  { month: "Feb", actual: 48 },
  { month: "Mar", actual: 45 },
  { month: "Apr", actual: 53 },
  { month: "May", actual: 50 },
  { month: "Jun", actual: 58, forecast: 58, range: [58, 58] },
  { month: "Jul", forecast: 61, range: [56, 66] },
  { month: "Aug", forecast: 59, range: [52, 67] },
  { month: "Sep", forecast: 65, range: [56, 74] },
  { month: "Oct", forecast: 63, range: [52, 75] },
  { month: "Nov", forecast: 69, range: [56, 82] },
  { month: "Dec", forecast: 72, range: [57, 87] },
];

export default function LineChartForecast() {
  const yearEnd = chartData[chartData.length - 1];

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Projected MRR by December</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">
            ${yearEnd.forecast}k{" "}
            <span className="text-base font-normal text-muted-foreground">
              (${yearEnd.range![0]}k – ${yearEnd.range![1]}k)
            </span>
          </p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          <Sparkles className="size-3.5" />
          Forecast, 80% confidence
        </span>
      </div>
      <ChartContainer config={chartConfig} className="h-72 w-full">
        <ComposedChart accessibilityLayer data={chartData} margin={{ left: -12, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => `$${v}k`} />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
            content={
              <ChartTooltipContent
                indicator="line"
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      {chartConfig[name as keyof typeof chartConfig]?.label}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {Array.isArray(value) ? `$${value[0]}k – $${value[1]}k` : `$${value}k`}
                    </span>
                  </div>
                )}
              />
            }
          />
          <ReferenceLine x="Jun" stroke="var(--border)" strokeDasharray="4 4" label={{ value: "Today", position: "insideTopLeft", fill: "var(--muted-foreground)", fontSize: 11 }} />
          <Area dataKey="range" type="monotone" fill="var(--color-range)" fillOpacity={0.35} stroke="none" activeDot={false} />
          <Line dataKey="actual" type="monotone" stroke="var(--color-actual)" strokeWidth={2.5} dot={false} />
          <Line dataKey="forecast" type="monotone" stroke="var(--color-forecast)" strokeWidth={2.5} strokeDasharray="6 5" dot={false} />
          <ChartLegend content={<ChartLegendContent />} />
        </ComposedChart>
      </ChartContainer>
    </div>
  );
}
