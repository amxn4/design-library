"use client";

import * as React from "react";
import { addDays, nextMonday } from "date-fns";
import { CalendarIcon } from "lucide-react";

import {
  DatePicker,
  DatePickerContent,
  DatePickerControl,
  DatePickerDescription,
  DatePickerField,
  DatePickerInput,
  DatePickerLabel,
  DatePickerTrigger,
  toISODate,
} from "@/components/ui/date-picker";

const today = new Date();
const fullyBooked = [toISODate(nextMonday(addDays(today, 7))), toISODate(addDays(nextMonday(addDays(today, 7)), 2))];

export default function DatePickerDelivery() {
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);

  return (
    <DatePickerField className="w-64">
      <DatePickerLabel>Delivery date</DatePickerLabel>
      <DatePicker
        min={toISODate(addDays(today, 1))}
        max={toISODate(addDays(today, 30))}
        unavailable={[{ weekday: [0, 6] }, ...fullyBooked]}
      >
        <DatePickerControl ref={setAnchor}>
          <DatePickerInput placeholder="MM/DD/YYYY" />
          <DatePickerTrigger variant="ghost" size="icon-xs" aria-label="Choose delivery date">
            <CalendarIcon />
          </DatePickerTrigger>
        </DatePickerControl>
        <DatePickerContent anchor={anchor} sideOffset={6} />
      </DatePicker>
      <DatePickerDescription>
        Weekdays within the next 30 days. Weekends and fully booked days are crossed out.
      </DatePickerDescription>
    </DatePickerField>
  );
}
