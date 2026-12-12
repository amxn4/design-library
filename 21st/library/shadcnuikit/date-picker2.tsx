import { CalendarIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
} from "@/components/ui/date-picker";

export default function DatePickerWithLabel() {
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="date-picker-label">Date</FieldLabel>
      <DatePicker>
        <DatePickerTrigger id="date-picker-label" className="w-full justify-start font-normal">
          <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
          <DatePickerValue />
        </DatePickerTrigger>
        <DatePickerContent />
      </DatePicker>
    </Field>
  );
}
