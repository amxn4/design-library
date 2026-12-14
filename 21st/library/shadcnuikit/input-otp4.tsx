"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@/components/ui/otp-input";

export default function OTPInputAlphanumeric() {
  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-recovery">Recovery code</FieldLabel>
      <OTPInput
        id="otp-recovery"
        maxLength={8}
        pattern="alphanumeric"
        className="uppercase"
      >
        <OTPInputGroup>
          {[0, 1, 2, 3].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
        <OTPInputSeparator />
        <OTPInputGroup>
          {[4, 5, 6, 7].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription>Letters and digits, like AB12-CD34.</FieldDescription>
    </Field>
  );
}
