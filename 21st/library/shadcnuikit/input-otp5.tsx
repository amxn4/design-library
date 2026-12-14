"use client";

import * as React from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

export default function OTPInputMasked() {
  const [visible, setVisible] = React.useState(false);

  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="otp-masked">Security PIN</FieldLabel>
      <div className="flex items-center gap-2">
        <OTPInput
          id="otp-masked"
          maxLength={4}
          mask={!visible}
          autoComplete="off"
          defaultValue="27"
        >
          <OTPInputGroup variant="separated">
            {[0, 1, 2, 3].map((index) => (
              <OTPInputSlot key={index} index={index} />
            ))}
          </OTPInputGroup>
        </OTPInput>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={visible ? "Hide PIN" : "Show PIN"}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
      </div>
      <FieldDescription>Digits are hidden as you type.</FieldDescription>
    </Field>
  );
}
