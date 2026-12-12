"use client";

import * as React from "react";
import { RadioIcon } from "lucide-react";

import { TimePicker, TimePickerColumns, formatTime } from "@/components/ui/time-picker";

export default function TimePickerInline() {
  const [value, setValue] = React.useState<string | null>("20:15:30");

  return (
    <div className="bg-card text-card-foreground w-64 rounded-xl border shadow-xs">
      <div className="flex items-center gap-3 border-b p-3">
        <div className="bg-muted flex size-8 items-center justify-center rounded-md">
          <RadioIcon aria-hidden="true" className="size-4" />
        </div>
        <div className="grid gap-0.5">
          <p className="text-sm font-medium">Go live at</p>
          <p className="text-muted-foreground text-xs tabular-nums">
            {formatTime(value, { hourCycle: 12, granularity: "second" }) || "Not scheduled"}
          </p>
        </div>
      </div>
      <TimePicker hourCycle={12} granularity="second" value={value} onValueChange={setValue}>
        <TimePickerColumns />
      </TimePicker>
    </div>
  );
}
