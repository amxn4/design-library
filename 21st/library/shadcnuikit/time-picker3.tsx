"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  TimePicker,
  TimePickerColumns,
  TimePickerContent,
  TimePickerFooter,
  TimePickerTrigger,
  useTimePicker,
} from "@/components/ui/time-picker";

function Actions() {
  const { setNow, clear, setOpen } = useTimePicker();
  return (
    <TimePickerFooter>
      <Button variant="ghost" size="sm" onClick={setNow}>
        Now
      </Button>
      <Button variant="ghost" size="sm" onClick={clear}>
        Clear
      </Button>
      <Button size="sm" className="ms-auto" onClick={() => setOpen(false)}>
        Done
      </Button>
    </TimePickerFooter>
  );
}

export default function TimePickerPopover() {
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="reminder-time">Reminder</FieldLabel>
      <TimePicker hourCycle={12} defaultValue="10:15">
        <TimePickerTrigger id="reminder-time" />
        <TimePickerContent>
          <TimePickerColumns />
          <Actions />
        </TimePickerContent>
      </TimePicker>
    </Field>
  );
}
