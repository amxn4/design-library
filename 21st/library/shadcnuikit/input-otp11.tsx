"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

const RESEND_SECONDS = 30;

export default function OTPInputResend() {
  const [seconds, setSeconds] = React.useState(RESEND_SECONDS);

  React.useEffect(() => {
    if (seconds === 0) return;
    const timeout = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timeout);
  }, [seconds]);

  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-resend">Enter code</FieldLabel>
      <OTPInput id="otp-resend" maxLength={6}>
        <OTPInputGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription className="flex items-center gap-1">
        Didn&apos;t get it?
        {seconds > 0 ? (
          <span className="tabular-nums">
            Resend in 0:{String(seconds).padStart(2, "0")}
          </span>
        ) : (
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => setSeconds(RESEND_SECONDS)}
          >
            Resend code
          </Button>
        )}
      </FieldDescription>
    </Field>
  );
}
