"use client"

import { Field, FieldLabel } from "@/components/mizzle/forms/field"
import { Input, Textarea } from "@/components/mizzle/forms/input"

export default function InputDemo() {
  return (
    <div className="flex w-[320px] max-w-full flex-col gap-5">
      <Field>
        <FieldLabel>Full name</FieldLabel>
        <Input placeholder="Keza Umutoni" />
      </Field>
      <Field>
        <FieldLabel>Bio</FieldLabel>
        <Textarea placeholder="A line or two about you. The box grows as you write." />
      </Field>
      <Field disabled>
        <FieldLabel>Member since</FieldLabel>
        <Input defaultValue="March 2021" />
      </Field>
    </div>
  )
}
