"use client";

import * as React from "react";
import { addDays } from "date-fns";
import { CalendarIcon } from "lucide-react";

import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerControl,
  DatePickerDescription,
  DatePickerField,
  DatePickerInput,
  DatePickerLabel,
  DatePickerSeparator,
  DatePickerTrigger,
  toISODate,
} from "@/components/ui/date-picker";
import { XIcon } from "lucide-react";

const today = new Date();
const booked = { from: toISODate(addDays(today, 9)), to: toISODate(addDays(today, 11)) };

export default function DatePickerRangeInputs() {
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);

  return (
    <DatePickerField className="w-full max-w-sm">
      <DatePickerLabel>Your stay</DatePickerLabel>
      <DatePicker
        mode="range"
        months={2}
        min={toISODate(today)}
        minDays={3}
        unavailable={[booked]}
        startName="checkIn"
        endName="checkOut"
      >
        <DatePickerControl ref={setAnchor}>
          <DatePickerInput aria-label="Check in" placeholder="Check in" />
          <DatePickerSeparator>to</DatePickerSeparator>
          <DatePickerInput end aria-label="Check out" placeholder="Check out" />
          <DatePickerClear aria-label="Clear dates">
            <XIcon />
          </DatePickerClear>
          <DatePickerTrigger variant="ghost" size="icon-xs" aria-label="Choose dates">
            <CalendarIcon />
          </DatePickerTrigger>
        </DatePickerControl>
        <DatePickerContent anchor={anchor} sideOffset={6} />
      </DatePicker>
      <DatePickerDescription>Minimum stay is 2 nights. Crossed out nights are booked.</DatePickerDescription>
    </DatePickerField>
  );
}
