"use client";

import * as React from "react";
import { ArrowLeftIcon, MessageSquareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";
import { Spinner } from "@/components/ui/spinner";

const RESEND_SECONDS = 20;

export default function OTPInputPhoneSms() {
  const [seconds, setSeconds] = React.useState(RESEND_SECONDS);
  const [checking, setChecking] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useEffect(() => {
    if (seconds === 0) return;
    const timeout = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timeout);
  }, [seconds]);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <Button variant="ghost" size="icon-sm" aria-label="Back" className="-ml-1 mb-2">
          <ArrowLeftIcon />
        </Button>
        <CardTitle>Enter the code</CardTitle>
        <CardDescription>
          Sent by SMS to <span className="font-medium text-foreground">+1 (415) 555-0132</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="otp-sms" className="sr-only">
            SMS code
          </FieldLabel>
          <OTPInput
            id="otp-sms"
            size="lg"
            maxLength={6}
            inputMode="numeric"
            disabled={checking}
            className="w-full"
            onValueCommit={() => {
              setChecking(true);
              timer.current = setTimeout(() => setChecking(false), 1200);
            }}
          >
            <OTPInputGroup variant="separated" className="w-full justify-between">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <OTPInputSlot key={index} index={index} />
              ))}
            </OTPInputGroup>
          </OTPInput>
          <FieldDescription className="flex items-center gap-2">
            {checking ? (
              <>
                <Spinner /> Verifying...
              </>
            ) : (
              "Your phone may suggest the code automatically."
            )}
          </FieldDescription>
        </Field>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2">
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageSquareIcon className="size-4" />
            {seconds > 0 ? (
              <span className="whitespace-nowrap tabular-nums">Resend in 0:{String(seconds).padStart(2, "0")}</span>
            ) : (
              "No code yet?"
            )}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={seconds > 0}
            onClick={() => setSeconds(RESEND_SECONDS)}
          >
            Resend SMS
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
