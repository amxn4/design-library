"use client"

import { useId } from "react"
import Link from "next/link"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FancyButton } from "@/components/ui/fancy-button"
import { Icons } from "@/components/ui/icons"

export function ResetPassword() {
  const id = useId()
  return (
    <main
      aria-label="Reset password"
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
                Reset password
              </h1>
              <p className="text-base text-muted-foreground">
                Enter your email to reset your password.
              </p>
            </div>
          </div>

          <FieldGroup className="gap-3">
            <Field className="gap-1">
              <FieldLabel htmlFor={`${id}-email`} className="gap-0">
                Email <span className="text-primary">*</span>
              </FieldLabel>
              <Input
                id={`${id}-email`}
                type="email"
                placeholder="contact@diarmuradi.com"
                className="h-10 bg-transparent"
              />
              <p className="text-xs text-muted-foreground">
                Enter the email with which you&apos;ve registered.
              </p>
            </Field>

            <FancyButton type="button" size="lg" className="w-full">
              Reset password
            </FancyButton>
          </FieldGroup>

          <p className="text-center text-sm text-muted-foreground">
            {"Don't have access anymore?"}{" "}
            <Button
              variant="link"
              className="h-auto p-0"
              nativeButton={false}
              role="link"
              render={<Link href="/sign-in" />}
            >
              Try another method
            </Button>
          </p>
        </div>

        <div className="flex flex-col justify-end p-12 max-lg:hidden">
          <div className="mt-auto flex flex-col gap-6">
            <p className="text-lg leading-relaxed">
              &ldquo;Forgot my password once. The reset flow was{" "}
              <span className="font-medium text-primary">so painless</span> I
              almost did it again just to see.&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarImage
                  src="https://github.com/rauchg.png"
                  alt="Guillermo Rauch"
                />
                <AvatarFallback>G</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold">Guillermo Rauch</p>
                <p className="text-xs text-muted-foreground">CEO, Vercel</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}