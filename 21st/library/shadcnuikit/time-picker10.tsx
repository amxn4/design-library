import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  TimeInput,
  TimePicker,
  TimePickerContent,
  TimePickerTrigger,
} from "@/components/ui/time-picker";

export default function TimePickerDisabled() {
  return (
    <FieldGroup className="w-56 gap-5">
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Check-in</FieldLabelPrimitive>
        <TimeInput hourCycle={12} defaultValue="15:00" readOnly />
        <FieldDescription>Set by the hotel, can be focused and copied.</FieldDescription>
      </FieldPrimitive>
      <FieldPrimitive render={<Field />} disabled>
        <FieldLabelPrimitive render={<FieldLabel className="data-disabled:opacity-50" />}>Check-out</FieldLabelPrimitive>
        <TimeInput hourCycle={12} defaultValue="11:00" disabled />
      </FieldPrimitive>
      <Field>
        <FieldLabel htmlFor="late-checkout">Late check-out</FieldLabel>
        <TimePicker hourCycle={12} defaultValue="13:00" disabled>
          <TimePickerTrigger id="late-checkout" />
          <TimePickerContent />
        </TimePicker>
        <FieldDescription>Available for members only.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}
