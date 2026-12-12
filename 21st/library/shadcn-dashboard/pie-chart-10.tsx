"use client";

import { useState } from "react";
import { Label, Pie, PieChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const chartConfig = {
  tickets: { label: "Tickets" },
  resolved: { label: "Resolved", color: "var(--color-emerald-500)" },
  pending: { label: "Pending", color: "var(--color-amber-500)" },
  escalated: { label: "Escalated", color: "var(--color-rose-500)" },
} satisfies ChartConfig;

const periods = {
  week: { label: "This week", resolved: 182, pending: 46, escalated: 12 },
  month: { label: "This month", resolved: 764, pending: 138, escalated: 41 },
  quarter: { label: "Quarter", resolved: 2210, pending: 312, escalated: 96 },
};

type Period = keyof typeof periods;
const statuses = ["resolved", "pending", "escalated"] as const;

export default function PieChartPeriodSwitcher() {
  const [period, setPeriod] = useState<Period>("month");
  const current = periods[period];

  const chartData = statuses.map((status) => ({
    status,
    tickets: current[status],
    fill: `var(--color-${status})`,
  }));
  const total = chartData.reduce((sum, d) => sum + d.tickets, 0);
  const resolvedRate = (current.resolved / total) * 100;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Support tickets</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[period]}
          onValueChange={(value) => value.length && setPeriod(value[value.length - 1] as Period)}
          aria-label="Period"
        >
          {(Object.keys(periods) as Period[]).map((key) => (
            <ToggleGroupItem key={key} value={key} className="px-3 text-xs">
              {periods[key].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-60">
        <PieChart>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="status" />} />
          <Pie
            data={chartData}
            dataKey="tickets"
            nameKey="status"
            innerRadius="68%"
            outerRadius="94%"
            paddingAngle={3}
            cornerRadius={6}
            stroke="none"
          >
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 10} className="fill-foreground text-2xl font-semibold">
                        {resolvedRate.toFixed(0)}%
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 14} className="fill-muted-foreground text-xs">
                        Resolved
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="grid grid-cols-3 divide-x rounded-lg border">
        {statuses.map((status) => (
          <div key={status} className="flex flex-col items-center gap-0.5 py-2.5">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-2 rounded-full" style={{ backgroundColor: chartConfig[status].color }} />
              {chartConfig[status].label}
            </span>
            <span className="text-sm font-semibold text-foreground tabular-nums">{current[status].toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
