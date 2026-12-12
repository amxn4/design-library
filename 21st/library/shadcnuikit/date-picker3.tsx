"use client";

import { addDays, startOfMonth } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
  toISODate,
} from "@/components/ui/date-picker";

const start = addDays(startOfMonth(new Date()), 4);

export default function DatePickerRange() {
  return (
    <Field className="w-68">
      <FieldLabel htmlFor="date-picker-range">Campaign dates</FieldLabel>
      <DatePicker
        mode="range"
        months={2}
        defaultValue={[toISODate(start), toISODate(addDays(start, 12))]}
      >
        <DatePickerTrigger id="date-picker-range" className="w-full justify-start font-normal">
          <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
          <DatePickerValue
            placeholder="Pick a date range"
            format={{ month: "short", day: "2-digit", year: "numeric" }}
          />
        </DatePickerTrigger>
        <DatePickerContent />
      </DatePicker>
    </Field>
  );
}
