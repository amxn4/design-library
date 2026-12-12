"use client";

import { useState } from "react";
import { Cell, Label, Pie, PieChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";

const chartData = [
  { category: "Electronics", sales: 42800, color: "var(--color-violet-500)" },
  { category: "Apparel", sales: 28600, color: "var(--color-blue-500)" },
  { category: "Home & Living", sales: 19400, color: "var(--color-sky-500)" },
  { category: "Beauty", sales: 14200, color: "var(--color-emerald-500)" },
  { category: "Sports", sales: 9800, color: "var(--color-amber-500)" },
];

const chartConfig = {
  sales: { label: "Sales" },
} satisfies ChartConfig;

const formatCurrency = (value: number) => `$${value.toLocaleString()}`;

export default function PieChartHoverFocus() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const total = chartData.reduce((sum, d) => sum + d.sales, 0);
  const active = activeIndex !== null ? chartData[activeIndex] : null;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div>
        <p className="text-sm text-muted-foreground">Sales by category</p>
        <p className="text-2xl font-semibold text-foreground tabular-nums">{formatCurrency(total)}</p>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-64">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="sales"
            nameKey="category"
            innerRadius="64%"
            outerRadius="94%"
            paddingAngle={2}
            cornerRadius={4}
            stroke="none"
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={entry.category}
                fill={entry.color}
                opacity={activeIndex === null || activeIndex === index ? 1 : 0.3}
                className="cursor-pointer transition-opacity duration-200"
              />
            ))}
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 12} className="fill-muted-foreground text-xs">
                        {active ? active.category : "All categories"}
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 12} className="fill-foreground text-xl font-semibold">
                        {active ? `${((active.sales / total) * 100).toFixed(1)}%` : "100%"}
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="flex flex-wrap justify-center gap-2">
        {chartData.map((d, index) => (
          <button
            key={d.category}
            type="button"
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex(index)}
            onBlur={() => setActiveIndex(null)}
            className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: d.color }} />
            {d.category}
          </button>
        ))}
      </div>
    </div>
  );
}
