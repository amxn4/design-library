"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";

import {
  DatePicker,
  DatePickerContent,
  DatePickerControl,
  DatePickerDescription,
  DatePickerField,
  DatePickerHint,
  DatePickerInput,
  DatePickerLabel,
  DatePickerTrigger,
} from "@/components/ui/date-picker";

export default function DatePickerTypedInput() {
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);

  return (
    <DatePickerField className="w-56">
      <DatePickerLabel>Subscription date</DatePickerLabel>
      <DatePicker defaultValue="2026-06-01">
        <DatePickerControl ref={setAnchor}>
          <DatePickerInput placeholder="MM/DD/YYYY" />
          <DatePickerTrigger variant="ghost" size="icon-xs" aria-label="Choose date">
            <CalendarIcon />
          </DatePickerTrigger>
        </DatePickerControl>
        <DatePickerContent anchor={anchor} align="end" sideOffset={6} />
        <DatePickerHint className="sr-only" />
      </DatePicker>
      <DatePickerDescription>
        Type a date like 6/1/2026 or June 1 and press Enter.
      </DatePickerDescription>
    </DatePickerField>
  );
}
