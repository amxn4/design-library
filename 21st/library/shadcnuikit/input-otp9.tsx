"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
  createOTPInputController,
} from "@/components/ui/otp-input";

export default function OTPInputControlled() {
  const [code] = React.useState(() => createOTPInputController());
  const [value, setValue] = React.useState("");
  const [reason, setReason] = React.useState("none");

  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-controlled">One-time password</FieldLabel>
      <OTPInput
        id="otp-controlled"
        controller={code}
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          setReason(details.reason);
        }}
      >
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
      <FieldDescription className="tabular-nums">
        Value: {value || "empty"} ({reason})
      </FieldDescription>
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => code.setValue("314159")}>
          Autofill
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            code.clear();
            code.focus();
          }}
        >
          Clear
        </Button>
      </div>
    </Field>
  );
}
