"use client";

import { ChevronDownIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
  toISODate,
} from "@/components/ui/date-picker";

export default function DatePickerBirthday() {
  return (
    <Field className="w-48">
      <FieldLabel htmlFor="date-of-birth">Date of birth</FieldLabel>
      <DatePicker
        min="1920-01-01"
        max={toISODate(new Date())}
        defaultMonth="2000-01"
        monthFormat="short"
      >
        <DatePickerTrigger id="date-of-birth" className="w-full justify-between font-normal">
          <DatePickerValue placeholder="Select date" format={{ dateStyle: "medium" }} />
          <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
        </DatePickerTrigger>
        <DatePickerContent>
          <DatePickerCalendar captionLayout="dropdown" />
        </DatePickerContent>
      </DatePicker>
    </Field>
  );
}
