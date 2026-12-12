"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  DatePicker,
  DatePickerContent,
  DatePickerControl,
  DatePickerDescription,
  DatePickerError,
  DatePickerField,
  DatePickerInput,
  DatePickerLabel,
  DatePickerTrigger,
  formatISODate,
} from "@/components/ui/date-picker";

export default function DatePickerForm() {
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className="w-full max-w-xs"
      onSubmit={(event) => {
        event.preventDefault();
        const due = new FormData(event.currentTarget).get("due");
        setSubmitted(typeof due === "string" ? due : null);
      }}
      onReset={() => setSubmitted(null)}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="invoice-number">Invoice number</FieldLabel>
          <Input id="invoice-number" name="invoice" defaultValue="INV-2041" />
        </Field>
        <DatePickerField name="due">
          <DatePickerLabel>Due date</DatePickerLabel>
          <DatePicker required>
            <DatePickerControl ref={setAnchor}>
              <DatePickerInput placeholder="MM/DD/YYYY" />
              <DatePickerTrigger variant="ghost" size="icon-xs" aria-label="Choose due date">
                <CalendarIcon />
              </DatePickerTrigger>
            </DatePickerControl>
            <DatePickerContent anchor={anchor} sideOffset={6} />
          </DatePicker>
          <DatePickerDescription>The client sees this date on the invoice.</DatePickerDescription>
          <DatePickerError match="valueMissing">Choose a due date.</DatePickerError>
          <DatePickerError match="customError" />
        </DatePickerField>
        <div className="flex gap-2">
          <Button type="submit">Send invoice</Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
        </div>
        {submitted && (
          <p className="text-sm text-muted-foreground">
            Submitted due=<span className="font-mono text-foreground">{submitted}</span> (
            {formatISODate(submitted)})
          </p>
        )}
      </FieldGroup>
    </form>
  );
}
