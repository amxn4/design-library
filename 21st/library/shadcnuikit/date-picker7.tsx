"use client";

import * as React from "react";
import { addDays, addMonths, addWeeks, addYears, isValid, nextDay, type Day } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  formatISODate,
  toISODate,
} from "@/components/ui/date-picker";

const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const units = {
  day: addDays,
  week: addWeeks,
  month: addMonths,
  year: addYears,
};

function parseNaturalDate(text: string, today = new Date()): Date | null {
  const input = text.trim().toLowerCase();
  if (!input) return null;
  if (input === "today" || input === "now") return today;
  if (input === "tomorrow") return addDays(today, 1);
  if (input === "yesterday") return addDays(today, -1);

  const relative = input.match(/^in (\d+|a|an|one|two|three) (day|week|month|year)s?$/);
  const ago = input.match(/^(\d+|a|an|one|two|three) (day|week|month|year)s? ago$/);
  const match = relative ?? ago;
  if (match) {
    const words: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3 };
    const amount = words[match[1]] ?? Number(match[1]);
    return units[match[2] as keyof typeof units](today, ago ? -amount : amount);
  }

  const next = input.match(/^(?:next )?(week|month|year)$/);
  if (next && input.startsWith("next")) return units[next[1] as keyof typeof units](today, 1);

  const weekday = input.match(/^(?:next |this )?(\w+)$/);
  const index = weekday ? weekdays.findIndex((day) => day.startsWith(weekday[1]) && weekday[1].length >= 3) : -1;
  if (index !== -1) return nextDay(today, index as Day);

  const parsed = new Date(text);
  return isValid(parsed) ? parsed : null;
}

export default function DatePickerNaturalLanguage() {
  const [text, setText] = React.useState("In 2 days");
  const [value, setValue] = React.useState<string | null>(() => {
    const date = parseNaturalDate("In 2 days");
    return date ? toISODate(date) : null;
  });
  const [open, setOpen] = React.useState(false);
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);

  return (
    <Field className="w-72">
      <FieldLabel htmlFor="publish-date">Schedule date</FieldLabel>
      <DatePicker
        value={value}
        onValueChange={(next) => {
          if (Array.isArray(next)) return;
          setValue(next);
          if (next) setText(formatISODate(next));
        }}
        open={open}
        onOpenChange={setOpen}
      >
        <InputGroup ref={setAnchor}>
          <InputGroupInput
            id="publish-date"
            value={text}
            placeholder="Tomorrow or next week"
            onChange={(event) => {
              setText(event.target.value);
              const date = parseNaturalDate(event.target.value);
              if (date) setValue(toISODate(date));
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen(true);
              }
            }}
          />
          <InputGroupAddon align="inline-end">
            <DatePickerTrigger variant="ghost" size="icon-xs" aria-label="Choose date">
              <CalendarIcon />
            </DatePickerTrigger>
          </InputGroupAddon>
        </InputGroup>
        <DatePickerContent anchor={anchor} align="end" sideOffset={6} />
      </DatePicker>
      <FieldDescription>
        {value ? (
          <>
            Your post will be published on{" "}
            <span className="font-medium text-foreground">{formatISODate(value)}</span>.
          </>
        ) : (
          "Try tomorrow, next friday or in 3 weeks."
        )}
      </FieldDescription>
    </Field>
  );
}
