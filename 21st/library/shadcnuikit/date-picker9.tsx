"use client";

import * as React from "react";
import { endOfMonth, startOfMonth, subDays, subMonths } from "date-fns";
import { CalendarIcon, TrendingUpIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerContent,
  DatePickerPreset,
  DatePickerTrigger,
  DatePickerValue,
  formatISODate,
  toISODate,
} from "@/components/ui/date-picker";

const today = new Date();
const lastMonth = subMonths(today, 1);
const presets: { label: string; value: [string, string] }[] = [
  { label: "Last 7 days", value: [toISODate(subDays(today, 6)), toISODate(today)] },
  { label: "Last 14 days", value: [toISODate(subDays(today, 13)), toISODate(today)] },
  { label: "Last 30 days", value: [toISODate(subDays(today, 29)), toISODate(today)] },
  { label: "This month", value: [toISODate(startOfMonth(today)), toISODate(today)] },
  {
    label: "Last month",
    value: [toISODate(startOfMonth(lastMonth)), toISODate(endOfMonth(lastMonth))],
  },
];

export default function DatePickerRangePresets() {
  const [range, setRange] = React.useState<[string, string] | null>(presets[2].value);
  const rangeFormat: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardDescription>Total revenue</CardDescription>
        <CardTitle className="text-2xl tabular-nums">$48,295.40</CardTitle>
        <CardAction>
          <DatePicker
            mode="range"
            months={2}
            max={toISODate(today)}
            value={range}
            onValueChange={(next) => setRange(Array.isArray(next) ? next : null)}
          >
            <DatePickerTrigger size="sm" className="font-normal">
              <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
              <DatePickerValue placeholder="All time" format={rangeFormat} />
            </DatePickerTrigger>
            <DatePickerContent align="end" className="flex-col md:flex-row">
              <div className="flex flex-row flex-wrap gap-1 md:w-32 md:flex-col">
                {presets.map((preset) => (
                  <DatePickerPreset key={preset.label} value={preset.value}>
                    {preset.label}
                  </DatePickerPreset>
                ))}
              </div>
              <Separator orientation="vertical" className="hidden md:block" />
              <DatePickerCalendar />
            </DatePickerContent>
          </DatePicker>
        </CardAction>
      </CardHeader>
      <CardContent className="flex items-center gap-2 text-sm text-muted-foreground">
        <Badge variant="secondary">
          <TrendingUpIcon />
          12.4%
        </Badge>
        {range
          ? `${formatISODate(range[0], "en-US", rangeFormat)} to ${formatISODate(range[1], "en-US", rangeFormat)}`
          : "Select a range to compare"}
      </CardContent>
    </Card>
  );
}
