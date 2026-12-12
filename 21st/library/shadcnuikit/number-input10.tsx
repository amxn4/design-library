"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

const MIN = 1;
const MAX = 100;

export default function NumberInputClamp() {
  const [value, setValue] = React.useState<number | null>(140);
  const outOfRange = value !== null && (value < MIN || value > MAX);

  return (
    <FieldGroup className="w-64 gap-5">
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Clamped on blur</FieldLabelPrimitive>
        <NumberInput defaultValue={40} min={MIN} max={MAX}>
          <NumberInputGroup>
            <NumberInputControl />
            <NumberInputDecrement />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescriptionPrimitive render={<FieldDescription />}>
          Type 250 and leave the field to clamp it to 100.
        </FieldDescriptionPrimitive>
      </FieldPrimitive>
      <FieldPrimitive invalid={outOfRange} render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Out of range allowed</FieldLabelPrimitive>
        <NumberInput value={value} onValueChange={setValue}>
          <NumberInputGroup>
            <NumberInputControl />
            <NumberInputDecrement />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        {outOfRange ? (
          <FieldErrorPrimitive match render={<FieldError />}>
            Enter a value between {MIN} and {MAX}.
          </FieldErrorPrimitive>
        ) : (
          <FieldDescriptionPrimitive render={<FieldDescription />}>
            Keeps what you type and shows an error instead.
          </FieldDescriptionPrimitive>
        )}
      </FieldPrimitive>
    </FieldGroup>
  );
}
