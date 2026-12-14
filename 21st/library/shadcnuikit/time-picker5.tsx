import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { TimePicker, TimePickerContent, TimePickerTrigger } from "@/components/ui/time-picker";

export default function TimePickerBusinessHours() {
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="call-time">Callback time</FieldLabel>
      <TimePicker hourCycle={24} minuteStep={15} min="08:30" max="17:30" defaultValue="11:00">
        <TimePickerTrigger id="call-time" placeholder="Choose a slot" />
        <TimePickerContent />
      </TimePicker>
      <FieldDescription>Weekdays from 08:30 to 17:30, every 15 minutes.</FieldDescription>
    </Field>
  );
}
