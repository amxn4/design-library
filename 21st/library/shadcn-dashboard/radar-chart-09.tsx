"use client";

import { useState } from "react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const chartConfig = {
  sessions: { label: "Sessions", color: "var(--color-emerald-500)" },
} satisfies ChartConfig;

const weeks = {
  current: {
    label: "This week",
    data: [
      { day: "Mon", sessions: 1240 }, { day: "Tue", sessions: 1480 }, { day: "Wed", sessions: 1610 },
      { day: "Thu", sessions: 1390 }, { day: "Fri", sessions: 1120 }, { day: "Sat", sessions: 640 },
      { day: "Sun", sessions: 520 },
    ],
  },
  previous: {
    label: "Last week",
    data: [
      { day: "Mon", sessions: 1080 }, { day: "Tue", sessions: 1320 }, { day: "Wed", sessions: 1250 },
      { day: "Thu", sessions: 1410 }, { day: "Fri", sessions: 980 }, { day: "Sat", sessions: 710 },
      { day: "Sun", sessions: 590 },
    ],
  },
};

type Week = keyof typeof weeks;

export default function RadarChartWeeklyActivity() {
  const [week, setWeek] = useState<Week>("current");
  const chartData = weeks[week].data;
  const total = chartData.reduce((sum, d) => sum + d.sessions, 0);
  const peak = chartData.reduce((max, d) => (d.sessions > max.sessions ? d : max));

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Sessions by weekday</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[week]}
          onValueChange={(value) => value.length && setWeek(value[value.length - 1] as Week)}
          aria-label="Week"
        >
          {(Object.keys(weeks) as Week[]).map((key) => (
            <ToggleGroupItem key={key} value={key} className="px-3 text-xs">
              {weeks[key].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadarChart data={chartData} outerRadius="74%">
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
          <PolarGrid gridType="circle" stroke="var(--border)" />
          <PolarAngleAxis dataKey="day" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Radar
            dataKey="sessions"
            stroke="var(--color-sessions)"
            fill="var(--color-sessions)"
            fillOpacity={0.3}
            strokeWidth={2}
            dot={{ r: 4, fillOpacity: 1, stroke: "var(--background)", strokeWidth: 2 }}
          />
        </RadarChart>
      </ChartContainer>

      <p className="text-center text-xs text-muted-foreground">
        Busiest day: <span className="font-medium text-foreground">{peak.day}</span> with{" "}
        <span className="font-medium text-foreground tabular-nums">{peak.sessions.toLocaleString()}</span> sessions
      </p>
    </div>
  );
}
