"use client";

import { Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const data = [
  { plan: "free", users: 1240, fill: "var(--color-free)" },
  { plan: "starter", users: 860, fill: "var(--color-starter)" },
  { plan: "pro", users: 540, fill: "var(--color-pro)" },
  { plan: "team", users: 210, fill: "var(--color-team)" },
];

const config = {
  users: { label: "Users" },
  free: { label: "Free", color: "var(--chart-1)" },
  starter: { label: "Starter", color: "var(--chart-2)" },
  pro: { label: "Pro", color: "var(--chart-3)" },
  team: { label: "Team", color: "var(--chart-4)" },
} satisfies ChartConfig;

export default function ChartPieLegend() {
  return (
    <ChartContainer config={config} className="aspect-square w-full max-w-64">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent nameKey="plan" hideLabel />} />
        <Pie data={data} dataKey="users" nameKey="plan" label />
        <ChartLegend
          content={<ChartLegendContent nameKey="plan" />}
          className="flex-wrap gap-2"
        />
      </PieChart>
    </ChartContainer>
  );
}
