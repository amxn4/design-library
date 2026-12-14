"use client";

import * as React from "react";
import { CheckIcon, CopyIcon, ShieldCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { QRCode, QRCodeCanvas, QRCodeSkeleton } from "@/components/ui/qr-code";

const secret = "JBSWY3DPEHPK3PXP";
const uri = `otpauth://totp/Acme:maya@acme.dev?secret=${secret}&issuer=Acme&digits=6&period=30`;

export default function QRCodeTwoFactor() {
  const [code, setCode] = React.useState("");

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div className="bg-muted mb-2 flex size-10 items-center justify-center rounded-full">
          <ShieldCheckIcon className="size-5" />
        </div>
        <CardTitle>Set up two-factor authentication</CardTitle>
        <CardDescription>
          Scan the code with an authenticator app, then enter the 6 digit code it shows.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-5">
        <QRCode value={uri} size={160} level="M" className="rounded-lg border p-3">
          <QRCodeCanvas>
            <QRCodeSkeleton />
          </QRCodeCanvas>
        </QRCode>
        <div className="flex w-full items-center justify-between gap-2 rounded-md border px-3 py-1.5">
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs">Setup key</p>
            <p className="truncate font-mono text-sm">{secret.match(/.{1,4}/g)?.join(" ")}</p>
          </div>
          <Clipboard value={secret} aria-label="Setup key" className="w-auto">
            <ClipboardTrigger variant="ghost" size="icon-sm" aria-label="Copy setup key">
              <ClipboardIndicator copied={<CheckIcon />}>
                <CopyIcon />
              </ClipboardIndicator>
            </ClipboardTrigger>
          </Clipboard>
        </div>
        <InputOTP maxLength={6} value={code} onChange={setCode} aria-label="Verification code">
          <InputOTPGroup>
            {["0", "1", "2", "3", "4", "5"].map((slot) => (
              <InputOTPSlot key={slot} index={Number(slot)} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={code.length < 6}>
          Verify and enable
        </Button>
      </CardFooter>
    </Card>
  );
}
