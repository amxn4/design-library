"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

export default function OTPInputDisabled() {
  return (
    <div className="flex flex-col gap-6">
      <Field className="w-fit" data-disabled>
        <FieldLabel htmlFor="otp-disabled">Disabled</FieldLabel>
        <OTPInput id="otp-disabled" maxLength={6} defaultValue="902114" disabled>
          <OTPInputGroup>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <OTPInputSlot key={index} index={index} />
            ))}
          </OTPInputGroup>
        </OTPInput>
      </Field>
      <Field className="w-fit">
        <FieldLabel htmlFor="otp-readonly">Read only</FieldLabel>
        <OTPInput id="otp-readonly" maxLength={6} defaultValue="551870" readOnly>
          <OTPInputGroup>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <OTPInputSlot key={index} index={index} />
            ))}
          </OTPInputGroup>
        </OTPInput>
      </Field>
    </div>
  );
}
