"use client";

import * as React from "react";
import { CalendarClockIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import {
  TimePicker,
  TimePickerColumns,
  TimePickerContent,
  TimePickerFooter,
  TimePickerTrigger,
  formatTime,
  useTimePicker,
} from "@/components/ui/time-picker";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function Footer({ date }: { date: Date | undefined }) {
  const { value, setOpen } = useTimePicker();
  return (
    <TimePickerFooter className="justify-between">
      <p className="text-muted-foreground text-xs tabular-nums">
        {date && value ? `${dateFormat.format(date)}, ${formatTime(value)}` : "Pick a date and time"}
      </p>
      <Button size="sm" disabled={!date || !value} onClick={() => setOpen(false)}>
        Schedule
      </Button>
    </TimePickerFooter>
  );
}

export default function TimePickerDateTime() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 3));
  const [time, setTime] = React.useState<string | null>("14:30");

  return (
    <Field className="w-72">
      <FieldLabel htmlFor="publish-at">Publish post</FieldLabel>
      <TimePicker hourCycle={12} minuteStep={5} value={time} onValueChange={setTime}>
        <TimePickerTrigger
          id="publish-at"
          format={(value) => (date ? `${dateFormat.format(date)} at ${formatTime(value)}` : formatTime(value))}
        />
        <TimePickerContent>
          <div className="flex flex-col sm:flex-row">
            <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={date} />
            <Separator orientation="vertical" className="hidden sm:block" />
            <Separator className="sm:hidden" />
            <TimePickerColumns className="items-center [--time-picker-height:--spacing(60)]" />
          </div>
          <Footer date={date} />
        </TimePickerContent>
      </TimePicker>
    </Field>
  );
}
