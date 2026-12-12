"use client";

import * as React from "react";
import { ArrowRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  TimePicker,
  TimePickerContent,
  TimePickerTrigger,
  formatDuration,
  parseTime,
} from "@/components/ui/time-picker";

function addMinutes(value: string, minutes: number) {
  const t = parseTime(value);
  if (!t) return value;
  const total = Math.min(t.hour * 60 + t.minute + minutes, 23 * 60 + 45);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export default function TimePickerRange() {
  const [start, setStart] = React.useState<string | null>("13:00");
  const [end, setEnd] = React.useState<string | null>("14:30");
  const duration = formatDuration(start, end);

  const onStartChange = (next: string | null) => {
    setStart(next);
    if (next && (!end || end <= next)) setEnd(addMinutes(next, 30));
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-end gap-2">
        <Field className="flex-1">
          <FieldLabel htmlFor="range-start">Starts</FieldLabel>
          <TimePicker hourCycle={12} minuteStep={15} value={start} onValueChange={onStartChange}>
            <TimePickerTrigger id="range-start" className="w-full" />
            <TimePickerContent />
          </TimePicker>
        </Field>
        <ArrowRightIcon aria-hidden="true" className="text-muted-foreground mb-2 size-4 shrink-0" />
        <Field className="flex-1">
          <FieldLabel htmlFor="range-end">Ends</FieldLabel>
          <TimePicker
            hourCycle={12}
            minuteStep={15}
            min={start ? addMinutes(start, 15) : undefined}
            value={end}
            onValueChange={setEnd}
          >
            <TimePickerTrigger id="range-end" className="w-full" />
            <TimePickerContent />
          </TimePicker>
        </Field>
      </div>
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        Duration
        <Badge variant="secondary" className="tabular-nums">
          {duration || "Pick both times"}
        </Badge>
      </div>
    </div>
  );
}
