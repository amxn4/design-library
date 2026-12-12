"use client";

import { TrendingDown, TrendingUp } from "lucide-react"
import { useState } from "react";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, ComposedChart, Line, XAxis, YAxis } from "recharts";


export default function ChartAreaGradientCode({ className }: { className?: string }) {
  const dropdownItems = ["2026", "2025"];
  const [selectedYear, setSelectedYear] = useState(dropdownItems[0]);

  const statsData: Record<
    string,
    {
      total: string;
      percent: string;
      online: string;
      onlinePercent: string;
      offline: string;
      offlinePercent: string;
      isOfflinePositive: boolean;
      series: { name: string; type: string; data: number[] }[];
    }
  > = {
    "2026": {
      total: "$12,150.00",
      percent: "+22%",
      online: "$8,450.00",
      onlinePercent: "+10%",
      offline: "$3,700.00",
      offlinePercent: "-5%",
      isOfflinePositive: false,
      series: [
        {
          name: "Online store",
          type: "column",
          data: [
            100, 120, 135, 144, 145, 138, 125, 109, 93, 80, 72, 68, 69, 73, 79,
            87, 95, 104, 114, 123, 131, 135, 135, 129, 117,
          ],
        },
        {
          name: "Offline store",
          type: "line",
          data: [
            106, 102, 94, 83, 70, 59, 50, 46, 49, 58, 72, 88, 102, 113, 118,
            116, 108, 97, 84, 72, 63, 58, 56, 58, 62,
          ],
        },
      ],
    },
    "2025": {
      total: "$10,240.00",
      percent: "+18%",
      online: "$7,120.00",
      onlinePercent: "+12%",
      offline: "$3,120.00",
      offlinePercent: "+5%",
      isOfflinePositive: true,
      series: [
        {
          name: "Online store",
          type: "column",
          data: [
            84, 100, 114, 121, 122, 116, 105, 91, 78, 67, 60, 57, 58, 61, 66,
            73, 80, 88, 96, 103, 110, 113, 113, 108, 98,
          ],
        },
        {
          name: "Offline store",
          type: "line",
          data: [
            91, 88, 81, 71, 61, 50, 43, 40, 42, 50, 62, 76, 88, 97, 101,
            100, 93, 83, 72, 62, 54, 50, 49, 50, 54,
          ],
        },
      ],
    },
  };

  const xCategories = [
    "",
    "Jan",
    "",
    "",
    "Feb",
    "",
    "",
    "Mar",
    "",
    "",
    "Apr",
    "",
    "",
    "May",
    "",
    "",
    "Jun",
    "",
    "",
    "Jul",
    "",
    "",
    "Aug",
    "",
    "",
  ];

  const currentData = statsData[selectedYear] || statsData["2026"];

  // Prepare Recharts data keeping same 25 points
  const chartData = xCategories.map((month, i) => ({
    month: month || "",
    online: currentData.series[0].data[i],
    offline: currentData.series[1].data[i],
  }));

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Total sales</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{currentData.total}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={
              currentData.percent.startsWith("+")
                ? "flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                : "flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400"
            }
          >
            {currentData.percent.startsWith("+") ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
            {currentData.percent}
          </span>
          <div className="flex rounded-md border p-0.5">
            {dropdownItems.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={
                  year === selectedYear
                    ? "cursor-pointer rounded-sm bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
                    : "cursor-pointer rounded-sm px-2 py-0.5 text-xs text-muted-foreground"
                }
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="h-80 w-full">
        <ChartContainer
          className="h-full w-full"
          config={{
            online: {
              label: "Online store",
              color: "var(--color-violet-500)",
            },
            offline: {
              label: "Offline store",
              color: "var(--color-amber-500)",
            },
          }}
        >
          <ComposedChart
            data={chartData}
            barCategoryGap={0}
            margin={{ top: 10, right: 0, bottom: 0, left: 0 }}
          >
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              interval={0}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />

            <YAxis hide />

            <Bar
              dataKey="online"
              fill="var(--color-online)"
              fillOpacity={0.25}
            />
            <Line
              type="linear"
              dataKey="offline"
              stroke="var(--color-offline)"
              strokeWidth={2}
              dot={false}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </ComposedChart>
        </ChartContainer>
      </div>
    </div>
  );
}
