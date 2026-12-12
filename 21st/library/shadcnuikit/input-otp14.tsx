"use client";

import * as React from "react";
import { MailIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

const RESEND_SECONDS = 45;

export default function OTPInputEmailVerification() {
  const [code, setCode] = React.useState("");
  const [seconds, setSeconds] = React.useState(RESEND_SECONDS);

  React.useEffect(() => {
    if (seconds === 0) return;
    const timeout = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timeout);
  }, [seconds]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div className="mb-2 flex size-10 items-center justify-center rounded-lg border">
          <MailIcon className="size-5 text-muted-foreground" />
        </div>
        <CardTitle>Check your email</CardTitle>
        <CardDescription>
          We sent a 4 digit code to{" "}
          <span className="font-medium text-foreground">maya@acme.io</span>.{" "}
          <Button variant="link" className="h-auto p-0">
            Change
          </Button>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Field className="w-fit">
          <FieldLabel htmlFor="otp-email">Verification code</FieldLabel>
          <OTPInput
            id="otp-email"
            size="xl"
            maxLength={4}
            value={code}
            onValueChange={setCode}
          >
            <OTPInputGroup variant="separated">
              {[0, 1, 2, 3].map((index) => (
                <OTPInputSlot key={index} index={index} />
              ))}
            </OTPInputGroup>
          </OTPInput>
        </Field>
        <p className="mt-4 text-sm text-muted-foreground">
          Didn&apos;t receive it?{" "}
          {seconds > 0 ? (
            <span className="tabular-nums">Resend in {seconds}s</span>
          ) : (
            <Button
              variant="link"
              className="h-auto p-0"
              onClick={() => setSeconds(RESEND_SECONDS)}
            >
              Resend email
            </Button>
          )}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button variant="outline">Cancel</Button>
        <Button disabled={code.length < 4}>Confirm email</Button>
      </CardFooter>
    </Card>
  );
}
