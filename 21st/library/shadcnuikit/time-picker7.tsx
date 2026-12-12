"use client";

import * as React from "react";
import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";
import { AlarmClockIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon } from "@/components/ui/input-group";
import { TimeInput, TimeInputGroup } from "@/components/ui/time-picker";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const presets = [
  { value: "07:00", label: "7:00 AM" },
  { value: "12:30", label: "12:30 PM" },
  { value: "17:00", label: "5:00 PM" },
  { value: "21:00", label: "9:00 PM" },
];

export default function TimePickerPresets() {
  const [value, setValue] = React.useState<string | null>("07:00");

  return (
    <FieldPrimitive render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Daily digest</FieldLabelPrimitive>
      <TimeInputGroup>
        <InputGroupAddon>
          <AlarmClockIcon aria-hidden="true" />
        </InputGroupAddon>
        <TimeInput hourCycle={12} value={value} onValueChange={setValue} />
      </TimeInputGroup>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={2}
        aria-label="Quick picks"
        value={value ?? ""}
        onValueChange={(next) => next && setValue(next)}
        className="flex-wrap"
      >
        {presets.map((preset) => (
          <ToggleGroupItem key={preset.value} value={preset.value} className="tabular-nums">
            {preset.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FieldPrimitive>
  );
}
