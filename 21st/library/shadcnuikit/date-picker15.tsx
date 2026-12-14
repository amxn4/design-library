"use client";

import * as React from "react";
import { addDays, nextMonday } from "date-fns";
import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
  createDatePickerController,
  toISODate,
} from "@/components/ui/date-picker";

const controller = createDatePickerController();

export default function DatePickerControlled() {
  const [value, setValue] = React.useState<string | null>(null);
  const [reason, setReason] = React.useState<string | null>(null);
  const today = new Date();

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <DatePicker
        controller={controller}
        value={value}
        onValueChange={(next, details) => {
          if (Array.isArray(next)) return;
          setValue(next);
          setReason(details.reason);
        }}
      >
        <DatePickerTrigger className="w-60 justify-between font-normal">
          <DatePickerValue />
          <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
        </DatePickerTrigger>
        <DatePickerContent />
      </DatePicker>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => controller.setValue(toISODate(today))}>
          Today
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => controller.setValue(toISODate(nextMonday(today)))}
        >
          Next Monday
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => controller.setValue(toISODate(addDays(today, 30)))}
        >
          In 30 days
        </Button>
        <Button size="sm" variant="ghost" onClick={() => controller.clear()}>
          Clear
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Value: <span className="font-mono text-foreground">{value ?? "null"}</span>
        {reason && <> from {reason}</>}
      </p>
    </div>
  );
}
