"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { TimeInput, formatTime } from "@/components/ui/time-picker";

export default function TimePickerForm() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const time = new FormData(event.currentTarget).get("pickup");
        setSubmitted(typeof time === "string" ? time : null);
      }}
      onReset={() => setSubmitted(null)}
    >
      <FieldPrimitive name="pickup" render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Pickup time</FieldLabelPrimitive>
        <TimeInput hourCycle={12} required min="10:00" max="20:00" />
        <FieldDescription>Our store is open from 10:00 AM to 8:00 PM.</FieldDescription>
        <FieldErrorPrimitive match="valueMissing" render={<FieldError />}>
          Enter a pickup time.
        </FieldErrorPrimitive>
        <FieldErrorPrimitive match="rangeUnderflow" render={<FieldError />}>
          The store opens at 10:00 AM.
        </FieldErrorPrimitive>
        <FieldErrorPrimitive match="rangeOverflow" render={<FieldError />}>
          The store closes at 8:00 PM.
        </FieldErrorPrimitive>
      </FieldPrimitive>
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Reserve
        </Button>
        <Button type="reset" variant="outline" size="sm">
          Reset
        </Button>
      </div>
      {submitted && (
        <p className="text-muted-foreground text-sm" role="status">
          Reserved for <span className="text-foreground font-medium">{formatTime(submitted)}</span>
          {" "}({submitted})
        </p>
      )}
    </form>
  );
}
