import { ChevronDownIcon } from "lucide-react";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
} from "@/components/ui/date-picker";

export default function DatePickerWithTime() {
  return (
    <FieldGroup className="max-w-xs flex-row">
      <Field>
        <FieldLabel htmlFor="meeting-date">Date</FieldLabel>
        <DatePicker monthFormat="short">
          <DatePickerTrigger id="meeting-date" className="w-36 justify-between font-normal">
            <DatePickerValue placeholder="Select date" format={{ dateStyle: "medium" }} />
            <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
          </DatePickerTrigger>
          <DatePickerContent>
            <DatePickerCalendar captionLayout="dropdown" />
          </DatePickerContent>
        </DatePicker>
      </Field>
      <Field className="w-32">
        <FieldLabel htmlFor="meeting-time">Time</FieldLabel>
        <Input
          type="time"
          id="meeting-time"
          step="1"
          defaultValue="10:30:00"
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>
    </FieldGroup>
  );
}
