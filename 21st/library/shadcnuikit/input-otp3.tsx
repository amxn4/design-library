"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@/components/ui/otp-input";

export default function OTPInputWithSeparator() {
  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-separator">Sign-in code</FieldLabel>
      <OTPInput id="otp-separator" maxLength={6}>
        <OTPInputGroup>
          {[0, 1, 2].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
        <OTPInputSeparator />
        <OTPInputGroup>
          {[3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription>Try pasting 123-456.</FieldDescription>
    </Field>
  );
}
