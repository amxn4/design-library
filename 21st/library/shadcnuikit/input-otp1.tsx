"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

export default function OTPInputBasic() {
  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-basic">Verification code</FieldLabel>
      <OTPInput id="otp-basic" maxLength={6}>
        <OTPInputGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription>Enter the 6 digit code we sent you.</FieldDescription>
    </Field>
  );
}
