"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

export default function OTPInputFourDigits() {
  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-pin">Card PIN</FieldLabel>
      <OTPInput id="otp-pin" maxLength={4} size="lg" textAlign="center">
        <OTPInputGroup variant="separated">
          {[0, 1, 2, 3].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription>Four digits, separate slots.</FieldDescription>
    </Field>
  );
}
