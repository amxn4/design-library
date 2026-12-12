"use client";

import * as React from "react";
import { ShieldCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

export default function OTPInputTwoFactor() {
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState(false);
  const [verified, setVerified] = React.useState(false);

  function verify(value: string) {
    if (value === "246810") {
      setVerified(true);
      setError(false);
    } else {
      setError(true);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="items-center text-center">
        <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-muted">
          <ShieldCheckIcon className="size-5 text-muted-foreground" />
        </div>
        <CardTitle>Two-factor authentication</CardTitle>
        <CardDescription>
          Open your authenticator app and enter the 6 digit code for
          Northwind.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <Field className="w-fit items-center" data-invalid={error}>
          <FieldLabel htmlFor="otp-2fa" className="sr-only">
            Authenticator code
          </FieldLabel>
          <OTPInput
            id="otp-2fa"
            size="lg"
            maxLength={6}
            value={code}
            invalid={error}
            disabled={verified}
            aria-describedby={error ? "otp-2fa-error" : undefined}
            onValueChange={(value) => {
              setCode(value);
              setError(false);
            }}
            onValueCommit={verify}
          >
            <OTPInputGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <OTPInputSlot key={index} index={index} />
              ))}
            </OTPInputGroup>
          </OTPInput>
          {error && (
            <FieldError id="otp-2fa-error" className="text-center">
              Invalid code. Try 246810.
            </FieldError>
          )}
          {verified && (
            <p className="text-center text-sm text-primary" aria-live="polite">
              Verified. Redirecting to your dashboard.
            </p>
          )}
        </Field>
        <Field orientation="horizontal" className="w-fit">
          <Checkbox id="otp-2fa-trust" defaultChecked />
          <FieldLabel htmlFor="otp-2fa-trust" className="font-normal">
            Trust this device for 30 days
          </FieldLabel>
        </Field>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          className="w-full"
          disabled={code.length < 6 || verified}
          onClick={() => verify(code)}
        >
          Verify
        </Button>
        <Button variant="link" size="sm" className="text-muted-foreground">
          Use a recovery code instead
        </Button>
      </CardFooter>
    </Card>
  );
}
