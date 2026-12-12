"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"
import { REGEXP_ONLY_DIGITS } from "input-otp"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { FancyButton } from "@/components/ui/fancy-button"
import { Icons } from "@/components/ui/icons"

export function Verification() {
  const id = useId()
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  return (
    <main
      aria-label="Verification"
      className="w-full max-w-xl rounded-4xl text-foreground motion-reduce:**:animate-none motion-reduce:**:transition-none lg:max-w-4xl lg:bg-muted lg:p-1"
    >
      <section className="grid grid-cols-1 lg:grid-cols-2">
        <div className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-elevated-lg">
          <div className="flex flex-col items-center gap-4">
            <FancyButton
              size="icon-lg"
              aria-label="Home"
              role="link"
              className="size-14 rounded-xl"
              render={<Link href="/" />}
            >
              <Icons.Logo aria-hidden="true" className="size-10" />
            </FancyButton>
            <div className="text-center">
              <h1 className="text-xl font-semibold tracking-tight text-balance">
                Verify your email
              </h1>
              <p className="text-base text-muted-foreground">
                We&apos;ve sent a code to{" "}
                <span className="font-medium text-foreground">
                  contact@diarmuradi.com
                </span>
              </p>
            </div>
          </div>

          <FieldGroup className="gap-3">
            <Field className="gap-1">
              <FieldLabel htmlFor={`${id}-code`} className="sr-only">
                Verification code
              </FieldLabel>
              <InputOTP
                id={`${id}-code`}
                inputMode="numeric"
                className="bg-transparent"
                maxLength={5}
                pattern={REGEXP_ONLY_DIGITS}
                containerClassName="w-full"
              >
                <InputOTPGroup className="flex w-full gap-2 *:aspect-square *:h-auto *:min-h-0 *:flex-1 *:rounded-lg *:border-l *:bg-transparent *:text-lg md:*:rounded-xl md:*:text-2xl *:[&_.cn-input-otp-caret-line]:h-[1em] md:*:[&_.cn-input-otp-caret-line]:h-[1.25em]">
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                </InputOTPGroup>
              </InputOTP>
            </Field>

            <FancyButton type="button" size="lg" className="w-full">
              Verify
            </FancyButton>
          </FieldGroup>

          <div className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground lg:flex-row">
            {countdown > 0 ? (
              <span>Resend code in {countdown}s</span>
            ) : (
              <>
                <span>Experiencing issues receiving the code?</span>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0"
                  onClick={() => setCountdown(60)}
                >
                  Resend code
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex max-lg:hidden lg:flex-col lg:justify-end lg:p-12">
          <div className="mt-auto flex flex-col gap-6">
            <p className="text-lg leading-relaxed">
              &ldquo;Email verification was{" "}
              <span className="font-medium text-primary">frictionless</span>.
              The code arrived instantly and I was in within seconds.&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarImage
                  src="https://github.com/raunofreiberg.png"
                  alt="Rauno Freiberg"
                />
                <AvatarFallback>R</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold">Rauno Freiberg</p>
                <p className="text-xs text-muted-foreground">Design engineer</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}