"use client";

import { TrendingUpIcon } from "lucide-react";
import { Area, AreaChart, XAxis } from "recharts";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const data = [
  { day: "Mon", users: 9840 },
  { day: "Tue", users: 10420 },
  { day: "Wed", users: 10110 },
  { day: "Thu", users: 11280 },
  { day: "Fri", users: 11960 },
  { day: "Sat", users: 11540 },
  { day: "Sun", users: 12847 },
];

const config = {
  users: { label: "Active users", color: "var(--chart-2)" },
} satisfies ChartConfig;

export default function CardStatChart() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardDescription>Weekly active users</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          12,847
        </CardTitle>
        <CardAction>
          <Badge className="bg-success/10 text-success">
            <TrendingUpIcon data-icon="inline-start" />
            8.2%
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <ChartContainer config={config} className="aspect-auto h-24 w-full">
          <AreaChart
            data={data}
            margin={{ top: 4, left: 0, right: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="fill-users" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-users)"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-users)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" hide />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent className="min-w-40" indicator="line" />
              }
            />
            <Area
              dataKey="users"
              type="monotone"
              fill="url(#fill-users)"
              stroke="var(--color-users)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
        <p className="text-muted-foreground text-xs">
          Up 1,007 users from last week
        </p>
      </CardContent>
    </Card>
  );
}
