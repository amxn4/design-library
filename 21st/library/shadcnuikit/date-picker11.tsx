"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DatePicker,
  DatePickerContent,
  DatePickerControl,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
  DatePickerValue,
} from "@/components/ui/date-picker";

const locales = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "de-DE", label: "German" },
  { value: "fr-FR", label: "French" },
  { value: "ja-JP", label: "Japanese" },
];

const weekStarts = [
  { value: "locale", label: "Locale default" },
  { value: "0", label: "Sunday" },
  { value: "1", label: "Monday" },
  { value: "6", label: "Saturday" },
];

export default function DatePickerLocale() {
  const [locale, setLocale] = React.useState("de-DE");
  const [weekStart, setWeekStart] = React.useState("locale");
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);

  return (
    <FieldGroup className="w-full max-w-sm">
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor="picker-locale">Locale</FieldLabel>
          <Select value={locale} onValueChange={setLocale}>
            <SelectTrigger id="picker-locale" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {locales.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="picker-week-start">Week starts on</FieldLabel>
          <Select value={weekStart} onValueChange={setWeekStart}>
            <SelectTrigger id="picker-week-start" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {weekStarts.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <DatePicker
        locale={locale}
        weekStartsOn={weekStart === "locale" ? undefined : Number(weekStart)}
        defaultValue="2026-10-16"
        className="flex flex-col gap-2"
      >
        <DatePickerControl ref={setAnchor}>
          <DatePickerInput aria-label="Date" />
          <DatePickerTrigger variant="ghost" size="icon-xs" aria-label="Choose date">
            <CalendarIcon />
          </DatePickerTrigger>
        </DatePickerControl>
        <DatePickerContent anchor={anchor} sideOffset={6} />
        <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <DatePickerHint>{(state) => `Format: ${state.placeholder}`}</DatePickerHint>
          <DatePickerValue className="font-medium text-foreground" format={{ dateStyle: "full" }} />
        </p>
      </DatePicker>
    </FieldGroup>
  );
}
