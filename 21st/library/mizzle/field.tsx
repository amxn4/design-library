"use client"

import * as React from "react"
import { Field as Base } from "@base-ui/react/field"
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset"

import { cn } from "@/lib/utils"

type Styled<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { className?: string }

export function Field({ className, ...props }: Styled<typeof Base.Root>) {
  return (
    <Base.Root
      className={cn("group/field flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

export function FieldLabel({ className, ...props }: Styled<typeof Base.Label>) {
  return (
    <Base.Label
      className={cn(
        "w-fit text-[13px] leading-5 font-medium tracking-[-0.006em] text-foreground select-none data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export function FieldDescription({
  className,
  ...props
}: Styled<typeof Base.Description>) {
  return (
    <Base.Description
      className={cn(
        "text-[13px] leading-5 text-pretty text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function FieldError({ className, ...props }: Styled<typeof Base.Error>) {
  return (
    <Base.Error
      className={cn(
        "text-[13px] leading-5 text-pretty text-destructive",
        "[transition:opacity_200ms_cubic-bezier(0.22,1,0.36,1),translate_200ms_cubic-bezier(0.22,1,0.36,1)] data-ending-style:opacity-0 data-starting-style:-translate-y-0.5 data-starting-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export function FieldItem({ className, ...props }: Styled<typeof Base.Item>) {
  return (
    <Base.Item
      className={cn("flex items-start gap-2.5", className)}
      {...props}
    />
  )
}

export const FieldValidity = Base.Validity

export function Fieldset({
  className,
  ...props
}: Styled<typeof BaseFieldset.Root>) {
  return (
    <BaseFieldset.Root
      className={cn("m-0 flex min-w-0 flex-col gap-3 border-0 p-0", className)}
      {...props}
    />
  )
}

export function FieldsetLegend({
  className,
  ...props
}: Styled<typeof BaseFieldset.Legend>) {
  return (
    <BaseFieldset.Legend
      className={cn(
        "text-[13px] leading-5 font-medium tracking-[-0.006em] text-foreground",
        className
      )}
      {...props}
    />
  )
}
