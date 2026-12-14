"use client"

import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { Button as ButtonPrimitive, FieldError as AriaFieldError, Group as GroupPrimitive, Input as InputPrimitive, Label as AriaLabel, NumberField as NumberFieldPrimitive, Separator as AriaSeparator, Text as AriaText, type ButtonProps as ButtonPrimitiveProps, type FieldErrorProps as AriaFieldErrorProps, type GroupProps as GroupPrimitiveProps, type InputProps as InputPrimitiveProps, type LabelProps, type NumberFieldProps as NumberFieldPrimitiveProps, type TextProps } from "react-aria-components"
import * as React from "react"

// ---- inlined from src/registry/ui/field.tsx ----
export interface FieldSetProps extends React.ComponentProps<"fieldset"> {}

export function FieldSet({ className, ...props }: FieldSetProps) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  );
}

export const fieldLegendVariants = cva("mb-1.5 font-medium", {
  variants: {
    variant: {
      label: "text-sm",
      legend: "text-base"
    }
  },
  defaultVariants: {
    variant: "legend"
  }
});

export interface FieldLegendProps
  extends
    React.ComponentProps<"legend">,
    VariantProps<typeof fieldLegendVariants> {}

export function FieldLegend({
  className,
  variant = "legend",
  ...props
}: FieldLegendProps) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(fieldLegendVariants({ variant }), className)}
      {...props}
    />
  );
}

export const fieldGroupVariants = cva(
  "group/field-group @container/field-group flex w-full flex-col gap-6"
);

export interface FieldGroupProps
  extends
    React.ComponentProps<"div">,
    VariantProps<typeof fieldGroupVariants> {}

export function FieldGroup({ className, ...props }: FieldGroupProps) {
  return (
    <div
      data-slot="field-group"
      className={cn(fieldGroupVariants(), className)}
      {...props}
    />
  );
}

export const fieldVariants = cva(
  "group/field flex w-full gap-2 data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto",
        responsive:
          "flex-col *:w-full @sm/field-group:flex-row @sm/field-group:items-center @sm/field-group:*:w-auto @sm/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto"
      }
    },
    defaultVariants: {
      orientation: "vertical"
    }
  }
);

export interface FieldProps
  extends React.ComponentProps<"div">, VariantProps<typeof fieldVariants> {}

export function Field({ className, orientation, ...props }: FieldProps) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation ?? "vertical"}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
}

export const fieldContentVariants = cva(
  "group/field-content flex flex-1 flex-col gap-0.5 leading-snug"
);

export interface FieldContentProps
  extends
    React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof fieldContentVariants> {}

export function FieldContent({ className, ...props }: FieldContentProps) {
  return (
    <div
      data-slot="field-content"
      className={cn(fieldContentVariants(), className)}
      {...props}
    />
  );
}

export const fieldLabelVariants = cva(
  "group/field-label flex w-fit select-none items-center gap-2 text-sm font-medium text-foreground group-data-[disabled=true]/field:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50"
);

export interface FieldLabelProps
  extends LabelProps, VariantProps<typeof fieldLabelVariants> {}

export function FieldLabel({ className, ...props }: FieldLabelProps) {
  return (
    <AriaLabel
      data-slot="field-label"
      className={cn(fieldLabelVariants(), className)}
      {...props}
    />
  );
}

export const fieldTitleVariants = cva(
  "flex w-fit select-none items-center gap-2 text-sm font-medium text-foreground group-data-[disabled=true]/field:opacity-50"
);

export interface FieldTitleProps
  extends TextProps, VariantProps<typeof fieldTitleVariants> {}

export function FieldTitle({ className, ...props }: FieldTitleProps) {
  return (
    <AriaText
      data-slot="field-title"
      className={cn(fieldTitleVariants(), className)}
      {...props}
    />
  );
}

export const fieldDescriptionVariants = cva(
  "text-left text-sm font-normal leading-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5 [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary"
);

export interface FieldDescriptionProps
  extends TextProps, VariantProps<typeof fieldDescriptionVariants> {}

export function FieldDescription({
  className,
  ...props
}: FieldDescriptionProps) {
  return (
    <AriaText
      slot="description"
      data-slot="field-description"
      className={cn(fieldDescriptionVariants(), className)}
      {...props}
    />
  );
}

export const fieldErrorVariants = cva(
  "text-sm font-normal text-destructive group-has-data-horizontal/field:text-balance"
);

export interface FieldErrorProps
  extends AriaFieldErrorProps, VariantProps<typeof fieldErrorVariants> {}

export function FieldError({ className, ...props }: FieldErrorProps) {
  return (
    <AriaFieldError
      data-slot="field-error"
      className={cn(fieldErrorVariants(), className)}
      {...props}
    />
  );
}

export const fieldSeparatorVariants = cva(
  "relative flex items-center gap-4 text-sm text-muted-foreground",
  {
    variants: {
      hasContent: {
        true: "before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
        false: "h-px bg-border"
      }
    }
  }
);

export interface FieldSeparatorProps
  extends
    React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof fieldSeparatorVariants> {}

export function FieldSeparator({
  className,
  children,
  ...props
}: FieldSeparatorProps) {
  const hasContent = Boolean(children);

  if (!children) {
    return (
      <AriaSeparator
        data-slot="field-separator"
        className={cn(fieldSeparatorVariants({ hasContent }), className)}
      />
    );
  }

  return (
    <div
      data-slot="field-separator"
      data-content={hasContent}
      className={cn(fieldSeparatorVariants({ hasContent }), className)}
      role="separator"
      {...props}
    >
      {children}
    </div>
  );
}

// ---- inlined from src/registry/ui/input.tsx ----
export const inputVariants = cva(
  "peer flex w-full min-w-0 max-w-full rounded-lg border border-input bg-background px-4 py-2.5 text-base text-title transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring/50 focus-visible:ring-4 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50 group-data-[state=success]/field:border-success group-data-[state=success]/field:focus-visible:border-success group-data-[state=success]/field:focus-visible:ring-success/20 dark:bg-input/30",
  {
    variants: {
      state: {
        default: "",
        success:
          "border-success focus-visible:border-success focus-visible:ring-success/20"
      }
    },
    defaultVariants: {
      state: "default"
    }
  }
);

export interface InputProps
  extends InputPrimitiveProps, VariantProps<typeof inputVariants> {}

export function Input({ className, state, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(inputVariants({ state }), className)}
      {...props}
    />
  );
}

export type NumberFieldProps = NumberFieldPrimitiveProps;

export function NumberField({ className, ...props }: NumberFieldProps) {
  return (
    <NumberFieldPrimitive
      data-slot="number-field"
      className={cn("group/field flex w-full flex-col gap-2", className)}
      {...props}
    />
  );
}

export const numberFieldGroupVariants = cva("relative w-fit");

export type NumberFieldGroupProps = GroupPrimitiveProps;

export function NumberFieldGroup({
  className,
  ...props
}: NumberFieldGroupProps) {
  return (
    <GroupPrimitive
      data-slot="number-field-group"
      className={cn(numberFieldGroupVariants(), className)}
      {...props}
    />
  );
}

export const numberFieldActionVariants = cva(
  "absolute top-1/2 h-[calc(100%-2px)] -translate-y-1/2 border-input px-2 text-title transition-colors duration-300 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-50 [:where([slot=decrement])]:left-px [:where([slot=decrement])]:rounded-l-lg [:where([slot=decrement])]:border-r [:where([slot=increment])]:right-px [:where([slot=increment])]:rounded-r-lg [:where([slot=increment])]:border-l [:where(&>svg)]:size-5"
);

export interface NumberFieldActionProps
  extends
    Omit<ButtonPrimitiveProps, "slot">,
    VariantProps<typeof numberFieldActionVariants> {
  slot: "decrement" | "increment";
}

export function NumberFieldAction({
  className,
  ...props
}: NumberFieldActionProps) {
  return (
    <ButtonPrimitive
      data-slot="number-field-action"
      className={cn(numberFieldActionVariants(), className)}
      {...props}
    />
  );
}

export default NumberField
