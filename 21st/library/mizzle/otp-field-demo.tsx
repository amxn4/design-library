"use client"

import * as React from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/mizzle/forms/field"
import { OTPField } from "@/components/mizzle/forms/otp-field"

const CODE = "482916"

export default function OTPFieldDemo() {
  const [wrong, setWrong] = React.useState(false)
  const [verified, setVerified] = React.useState(false)

  return (
    <Field
      invalid={wrong}
      disabled={verified}
      className="w-[320px] max-w-full gap-2"
    >
      <FieldLabel>Verification code</FieldLabel>
      <OTPField
        groupSize={3}
        onValueChange={() => setWrong(false)}
        onComplete={(code) => {
          if (code === CODE) setVerified(true)
          else setWrong(true)
        }}
      />
      <FieldDescription>
        {verified
          ? "Verified. You can close this window."
          : "We emailed 482916 to keza@umutoni.rw."}
      </FieldDescription>
      <FieldError match={wrong}>
        That code isn't right. Check the email and try again.
      </FieldError>
    </Field>
  )
}
