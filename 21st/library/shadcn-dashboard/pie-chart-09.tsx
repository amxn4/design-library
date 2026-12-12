"use client";

import { Pie, PieChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// Inner ring: device type. Outer ring: operating system, ordered to sit beside its device.
const deviceData = [
  { name: "mobile", users: 6200, fill: "var(--color-mobile)" },
  { name: "desktop", users: 3800, fill: "var(--color-desktop)" },
];

const osData = [
  { name: "ios", users: 3500, fill: "var(--color-ios)" },
  { name: "android", users: 2700, fill: "var(--color-android)" },
  { name: "windows", users: 2300, fill: "var(--color-windows)" },
  { name: "macos", users: 1500, fill: "var(--color-macos)" },
];

const chartConfig = {
  users: { label: "Users" },
  mobile: { label: "Mobile", color: "var(--color-violet-600)" },
  desktop: { label: "Desktop", color: "var(--color-blue-600)" },
  ios: { label: "iOS", color: "var(--color-violet-400)" },
  android: { label: "Android", color: "var(--color-violet-300)" },
  windows: { label: "Windows", color: "var(--color-blue-400)" },
  macos: { label: "macOS", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

const groups = [
  { device: deviceData[0], systems: osData.slice(0, 2) },
  { device: deviceData[1], systems: osData.slice(2) },
];

export default function PieChartNestedRings() {
  const total = deviceData.reduce((sum, d) => sum + d.users, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div>
        <p className="text-sm text-muted-foreground">Active users by device and OS</p>
        <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <ChartContainer config={chartConfig} className="aspect-square h-60 shrink-0">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="name" />} />
            <Pie data={deviceData} dataKey="users" nameKey="name" outerRadius="55%" stroke="var(--background)" strokeWidth={2} />
            <Pie
              data={osData}
              dataKey="users"
              nameKey="name"
              innerRadius="64%"
              outerRadius="92%"
              cornerRadius={3}
              paddingAngle={1}
              stroke="none"
            />
          </PieChart>
        </ChartContainer>

        <div className="grid w-full gap-4">
          {groups.map(({ device, systems }) => {
            const deviceConfig = chartConfig[device.name as keyof typeof chartConfig];
            return (
              <div key={device.name} className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: "color" in deviceConfig ? deviceConfig.color : undefined }} />
                  {deviceConfig.label}
                  <span className="ml-auto tabular-nums">{((device.users / total) * 100).toFixed(0)}%</span>
                </div>
                {systems.map((os) => {
                  const osConfig = chartConfig[os.name as keyof typeof chartConfig];
                  return (
                    <div key={os.name} className="flex items-center gap-2 pl-4 text-sm">
                      <span className="size-2 rounded-full" style={{ backgroundColor: "color" in osConfig ? osConfig.color : undefined }} />
                      <span className="text-muted-foreground">{osConfig.label}</span>
                      <span className="ml-auto text-foreground tabular-nums">{os.users.toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
