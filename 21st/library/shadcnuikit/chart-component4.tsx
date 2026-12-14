"use client";

import { Bar, BarChart, CartesianGrid, Cell, XAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const data = [
  { month: "January", profit: 186 },
  { month: "February", profit: 205 },
  { month: "March", profit: -207 },
  { month: "April", profit: 173 },
  { month: "May", profit: -209 },
  { month: "June", profit: 214 },
];

const config = {
  profit: { label: "Profit" },
} satisfies ChartConfig;

export default function ChartNegativeBar() {
  return (
    <ChartContainer config={config} className="min-h-52 w-full max-w-md">
      <BarChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value: string) => value.slice(0, 3)}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel hideIndicator />}
        />
        <Bar dataKey="profit" radius={4}>
          {data.map((item) => (
            <Cell
              key={item.month}
              fill={item.profit > 0 ? "var(--chart-1)" : "var(--destructive)"}
            />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
