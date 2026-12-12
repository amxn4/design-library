"use client";

import { addDays, addWeeks } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerContent,
  DatePickerPreset,
  DatePickerTrigger,
  DatePickerValue,
  toISODate,
} from "@/components/ui/date-picker";

const today = new Date();
const presets = [
  { label: "Today", date: today },
  { label: "Tomorrow", date: addDays(today, 1) },
  { label: "In 3 days", date: addDays(today, 3) },
  { label: "In a week", date: addWeeks(today, 1) },
  { label: "In 2 weeks", date: addWeeks(today, 2) },
];

export default function DatePickerWithPresets() {
  return (
    <DatePicker>
      <DatePickerTrigger className="w-60 justify-start font-normal">
        <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
        <DatePickerValue placeholder="Set a reminder" format={{ dateStyle: "full" }} />
      </DatePickerTrigger>
      <DatePickerContent className="flex-col sm:flex-row">
        <div className="flex flex-row flex-wrap gap-1 sm:w-28 sm:flex-col">
          {presets.map((preset) => (
            <DatePickerPreset key={preset.label} value={toISODate(preset.date)}>
              {preset.label}
            </DatePickerPreset>
          ))}
        </div>
        <Separator orientation="vertical" className="hidden sm:block" />
        <DatePickerCalendar />
      </DatePickerContent>
    </DatePicker>
  );
}
