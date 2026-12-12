"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Label, PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";

const kpis = [
  { key: "conversion", label: "Conversion", value: 68, change: 4.2, color: "var(--color-blue-500)" },
  { key: "retention", label: "Retention", value: 82, change: 1.8, color: "var(--color-emerald-500)" },
  { key: "churn", label: "Churn risk", value: 24, change: -3.1, color: "var(--color-amber-500)" },
];

const chartConfig = {
  value: { label: "Value" },
} satisfies ChartConfig;

export default function RadialChartKpiCards() {
  return (
    <div className="mx-auto grid w-full max-w-[80%] gap-4 sm:grid-cols-3">
      {kpis.map((kpi) => {
        const up = kpi.change >= 0;
        return (
          <div key={kpi.key} className="flex flex-col items-center gap-2 rounded-xl border bg-background p-4">
            <p className="self-start text-sm text-muted-foreground">{kpi.label}</p>
            <ChartContainer config={chartConfig} className="aspect-square h-32">
              <RadialBarChart
                data={[{ name: kpi.key, value: kpi.value, fill: kpi.color }]}
                startAngle={90}
                endAngle={-270}
                innerRadius="80%"
                outerRadius="100%"
              >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} cornerRadius={8}>
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="fill-foreground text-xl font-semibold"
                          >
                            {kpi.value}%
                          </text>
                        );
                      }
                    }}
                  />
                </RadialBar>
              </RadialBarChart>
            </ChartContainer>
            <span
              className={
                up
                  ? "flex items-center gap-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                  : "flex items-center gap-0.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              }
            >
              {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {Math.abs(kpi.change)}% vs last month
            </span>
          </div>
        );
      })}
    </div>
  );
}
