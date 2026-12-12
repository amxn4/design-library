"use client";

import * as React from "react";
import { CircleCheckIcon } from "lucide-react";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";
import { Spinner } from "@/components/ui/spinner";

type Status = "idle" | "checking" | "success" | "error";

export default function OTPInputAutoSubmit() {
  const [status, setStatus] = React.useState<Status>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Field className="w-fit" data-invalid={status === "error"}>
      <FieldLabel htmlFor="otp-auto">Verification code</FieldLabel>
      <OTPInput
        id="otp-auto"
        maxLength={6}
        disabled={status === "checking" || status === "success"}
        invalid={status === "error"}
        aria-describedby="otp-auto-status"
        onValueChange={() => setStatus("idle")}
        onValueCommit={(value) => {
          setStatus("checking");
          clearTimeout(timer.current);
          timer.current = setTimeout(
            () => setStatus(value === "123456" ? "success" : "error"),
            800,
          );
        }}
      >
        <OTPInputGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <div id="otp-auto-status" aria-live="polite">
        {status === "idle" && (
          <FieldDescription>Submits when all digits are in. Try 123456.</FieldDescription>
        )}
        {status === "checking" && (
          <FieldDescription className="flex items-center gap-2">
            <Spinner /> Checking code...
          </FieldDescription>
        )}
        {status === "success" && (
          <p className="flex items-center gap-2 text-sm text-primary">
            <CircleCheckIcon className="size-4" /> Code verified
          </p>
        )}
        {status === "error" && <FieldError>Incorrect code. Try again.</FieldError>}
      </div>
    </Field>
  );
}
