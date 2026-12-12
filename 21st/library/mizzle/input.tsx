"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Input as Base } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

export const inputClass = cn(
  "w-full min-w-0 rounded-[var(--radius-control,10px)] bg-foreground/[0.04] px-3 text-[14px] leading-5 text-foreground outline-hidden placeholder:text-muted-foreground",
  "dark:bg-foreground/[0.06]",
  "[transition:background-color_150ms_ease-out,box-shadow_150ms_ease-out,color_150ms_ease-out] motion-reduce:transition-none",
  "hover:bg-foreground/[0.06] dark:hover:bg-foreground/[0.08]",
  "focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)]",
  "data-invalid:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--destructive)_70%,transparent)] data-invalid:focus-visible:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_3px_color-mix(in_oklab,var(--destructive)_16%,transparent)]",
  "disabled:cursor-not-allowed disabled:bg-foreground/[0.04] disabled:text-muted-foreground disabled:shadow-none data-disabled:cursor-not-allowed data-disabled:bg-foreground/[0.04] data-disabled:text-muted-foreground data-disabled:shadow-none dark:disabled:bg-foreground/[0.02] dark:data-disabled:bg-foreground/[0.02]"
)

export type InputProps = Omit<
  React.ComponentProps<typeof Base>,
  "className"
> & {
  className?: string
}

export function Input({ className, ...props }: InputProps) {
  return <Base className={cn(inputClass, "h-9", className)} {...props} />
}

export type TextareaProps = Omit<
  React.ComponentProps<typeof Field.Control>,
  "className" | "render"
> & {
  className?: string
}

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <Field.Control
      render={<textarea />}
      className={cn(
        inputClass,
        "max-h-64 min-h-20 resize-none py-2 [field-sizing:content]",
        className
      )}
      {...props}
    />
  )
}
