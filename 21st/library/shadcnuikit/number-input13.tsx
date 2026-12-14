"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputStepper,
} from "@/components/ui/number-input";

export default function NumberInputForm() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className="w-72"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(`Team of ${data.get("members")}, budget ${data.get("budget")}`);
      }}
      onReset={() => setSubmitted(null)}
    >
      <FieldGroup className="gap-5">
        <FieldPrimitive render={<Field />}>
          <FieldLabelPrimitive render={<FieldLabel />}>Team members</FieldLabelPrimitive>
          <NumberInput name="members" required min={2} max={50}>
            <NumberInputGroup>
              <NumberInputControl placeholder="2 to 50" />
              <NumberInputStepper />
            </NumberInputGroup>
          </NumberInput>
          <FieldDescriptionPrimitive render={<FieldDescription />}>
            Everyone who needs a seat.
          </FieldDescriptionPrimitive>
          <FieldErrorPrimitive match="valueMissing" render={<FieldError />}>
            Enter the number of team members.
          </FieldErrorPrimitive>
        </FieldPrimitive>
        <FieldPrimitive render={<Field />}>
          <FieldLabelPrimitive render={<FieldLabel />}>Monthly budget</FieldLabelPrimitive>
          <NumberInput
            name="budget"
            required
            min={0}
            step={50}
            locale="en-US"
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          >
            <NumberInputGroup>
              <NumberInputControl placeholder="$0" />
              <NumberInputStepper />
            </NumberInputGroup>
          </NumberInput>
          <FieldErrorPrimitive match="valueMissing" render={<FieldError />}>
            Enter a budget, even if it is $0.
          </FieldErrorPrimitive>
        </FieldPrimitive>
        <div className="flex gap-2">
          <Button type="submit">Create team</Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
        </div>
        {submitted ? <p className="text-sm text-muted-foreground">{submitted}</p> : null}
      </FieldGroup>
    </form>
  );
}
