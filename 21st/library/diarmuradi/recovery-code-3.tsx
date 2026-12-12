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
import { ShieldIcon, StarIcon } from 'lucide-react'

export function RecoveryCode() {
  const id = useId()

  return (
    <main
      aria-label="Recovery code"
      className="grid min-h-svh w-full grid-cols-1 text-foreground motion-reduce:**:animate-none motion-reduce:**:transition-none lg:grid-cols-2 lg:p-2"
    >
      <section className="flex flex-col items-center justify-center">
        <div className="flex max-w-sm flex-col items-center gap-4">
          <div className="relative flex size-14 items-center justify-center">
            <div className="absolute inset-0 scale-125 rounded-full bg-primary/10 mask-b-from-20% mask-b-to-100%" />
            <div className="relative z-10 flex size-14 items-center justify-center rounded-full bg-card ring ring-primary/10 ring-inset">
              <ShieldIcon  aria-hidden="true" className="size-6 text-primary" />
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">
              Recovery code
            </h1>
            <p className="text-base text-muted-foreground">
              Enter the recovery code you saved when setting up your account.
            </p>
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-6">
          <FieldGroup className="gap-3">
            <Field className="gap-1">
              <FieldLabel htmlFor={`${id}-recovery-code`}>
                Recovery code
              </FieldLabel>
              <Input
                id={`${id}-recovery-code`}
                type="text"
                placeholder="XXXX-XXXX-XXXX"
                className="h-10 bg-transparent"
              />
            </Field>

            <FancyButton type="button" size="lg" className="w-full">
              Verify code
            </FancyButton>
          </FieldGroup>

          <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 text-sm text-muted-foreground">
            <span>Need help signing in?</span>
            <Button
              variant="link"
              className="h-auto p-0"
              nativeButton={false}
              role="link"
              render={<Link href="/sign-in" />}
            >
              Back to login
            </Button>
          </div>
        </div>
      </section>

      <div className="relative flex flex-col justify-end overflow-hidden rounded-4xl bg-muted p-12 max-lg:hidden">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-primary/25 via-primary/10 to-transparent" />
        <div className="relative flex flex-col gap-6">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((rating) => (
              <StarIcon  aria-hidden="true" key={rating} className="size-4 fill-primary text-primary" />
            ))}
          </div>
          <p className="text-lg leading-relaxed">
            &ldquo;Having recovery codes gave our team{" "}
            <span className="font-medium text-primary">peace of mind</span>. We
            never worry about getting locked out.&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <Avatar className="size-10">
              <AvatarImage
                src="https://github.com/pacocoursey.png"
                alt="Paco Coursey"
              />
              <AvatarFallback>P</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold">Paco Coursey</p>
              <p className="text-xs text-muted-foreground">Founder</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}