"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputPin() {
  const [pin, setPin] = React.useState("");

  return (
    <FieldPrimitive name="pin" render={<Field className="w-full max-w-48" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Card PIN</FieldLabelPrimitive>
      <PasswordInput
        value={pin}
        autoComplete="off"
        onValueChange={(value) => setPin(value.replace(/\D/g, "").slice(0, 6))}
      >
        <PasswordInputControl
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          className="font-mono tracking-[0.4em] not-data-visible:data-filled:tracking-[0.4em]"
        />
        <PasswordInputToggle aria-label="Show PIN" />
      </PasswordInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        {pin.length} of 6 digits
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
