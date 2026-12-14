import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { TimeInput } from "@/components/ui/time-picker";

const formats = [
  { id: "12h", label: "12-hour clock", hourCycle: 12, granularity: "minute", value: "18:45" },
  { id: "24h", label: "24-hour clock", hourCycle: 24, granularity: "minute", value: "18:45" },
  { id: "seconds", label: "With seconds", hourCycle: 24, granularity: "second", value: "18:45:30" },
] as const;

export default function TimePickerFormats() {
  return (
    <FieldGroup className="w-56 gap-5">
      {formats.map((format) => (
        <FieldPrimitive key={format.id} render={<Field />}>
          <FieldLabelPrimitive render={<FieldLabel />}>{format.label}</FieldLabelPrimitive>
          <TimeInput
            hourCycle={format.hourCycle}
            granularity={format.granularity}
            defaultValue={format.value}
          />
        </FieldPrimitive>
      ))}
    </FieldGroup>
  );
}
