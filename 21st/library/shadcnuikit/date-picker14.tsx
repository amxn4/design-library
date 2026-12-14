import { CalendarIcon } from "lucide-react";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
} from "@/components/ui/date-picker";

export default function DatePickerStates() {
  return (
    <FieldGroup className="w-56">
      <Field data-disabled="true">
        <FieldLabel htmlFor="date-disabled">Disabled</FieldLabel>
        <DatePicker disabled defaultValue="2026-10-16">
          <DatePickerTrigger id="date-disabled" className="w-full justify-start font-normal">
            <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
            <DatePickerValue />
          </DatePickerTrigger>
          <DatePickerContent />
        </DatePicker>
      </Field>
      <Field>
        <FieldLabel htmlFor="date-read-only">Read only</FieldLabel>
        <DatePicker readOnly defaultValue="2026-10-16">
          <DatePickerTrigger id="date-read-only" className="w-full justify-start font-normal">
            <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
            <DatePickerValue />
          </DatePickerTrigger>
          <DatePickerContent />
        </DatePicker>
      </Field>
    </FieldGroup>
  );
}
