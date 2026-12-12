"use client";

import * as React from "react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

export default function OTPInputInvalid() {
  const [invalid, setInvalid] = React.useState(true);

  return (
    <Field className="w-fit" data-invalid={invalid}>
      <FieldLabel htmlFor="otp-invalid">Verification code</FieldLabel>
      <OTPInput
        id="otp-invalid"
        maxLength={6}
        defaultValue="482913"
        invalid={invalid}
        aria-describedby={invalid ? "otp-invalid-error" : undefined}
        onValueChange={() => setInvalid(false)}
      >
        <OTPInputGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      {invalid && (
        <FieldError id="otp-invalid-error">
          That code has expired. Request a new one.
        </FieldError>
      )}
    </Field>
  );
}
