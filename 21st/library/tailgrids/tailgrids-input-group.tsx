"use client"

import { Button as ButtonPrimitive, Group as GroupPrimitive, Input as InputPrimitive, Link as LinkPrimitive, TextArea as TextareaPrimitive, type ButtonProps as ButtonPrimitiveProps, type GroupProps, type InputProps as InputPrimitiveProps, type LinkProps as LinkPrimitiveProps, type TextAreaProps as TextareaPrimitiveProps } from "react-aria-components"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from src/utils/cn.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---- inlined from src/registry/ui/button.tsx ----
export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/70 focus-visible:ring-ring/20",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/70 focus-visible:ring-border",
        success:
          "bg-success text-success-foreground hover:bg-success/70 focus-visible:ring-success/20",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/70 focus-visible:ring-destructive/20",
        ghost:
          "text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/20",
        link: "rounded-sm p-0 text-primary underline-offset-4 hover:text-primary/70 hover:underline focus-visible:ring-ring/20"
      },
      appearance: {
        default: "",
        outline: "inset-ring-1"
      },
      size: {
        xs: "px-3.5 py-2.5 text-xs has-[>svg:first-child]:ps-2.5 has-[>svg:last-child]:pe-2.5 [&_svg:not([class*='size-'])]:size-5",
        sm: "px-3.5 py-2.5 text-sm has-[>svg:first-child]:ps-2.5 has-[>svg:last-child]:pe-2.5 [&_svg:not([class*='size-'])]:size-5",
        default:
          "px-4 py-2.5 text-base has-[>svg:first-child]:ps-3 has-[>svg:last-child]:pe-3 [&_svg:not([class*='size-'])]:size-6",
        lg: "px-5 py-3 text-base has-[>svg:first-child]:ps-4 has-[>svg:last-child]:pe-4 [&_svg:not([class*='size-'])]:size-6",
        icon: "size-11 text-base [&_svg:not([class*='size-'])]:size-6",
        "icon-xs": "size-8 text-xs [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-10 text-sm [&_svg:not([class*='size-'])]:size-5",
        "icon-lg": "size-12 text-base [&_svg:not([class*='size-'])]:size-6"
      }
    },
    compoundVariants: [
      {
        variant: "default",
        appearance: "outline",
        className:
          "bg-background text-title inset-ring-border hover:bg-accent hover:text-accent-foreground focus-visible:ring-border dark:bg-input/30"
      },
      {
        variant: "secondary",
        appearance: "outline",
        className:
          "bg-transparent text-secondary-foreground inset-ring-border hover:bg-secondary"
      },
      {
        variant: "success",
        appearance: "outline",
        className:
          "bg-success/10 text-success/70 inset-ring-success hover:bg-success/30 hover:inset-ring-success/70 dark:bg-success/15"
      },
      {
        variant: "destructive",
        appearance: "outline",
        className:
          "bg-destructive/10 text-destructive/70 inset-ring-destructive hover:bg-destructive/30 hover:inset-ring-destructive/70 dark:bg-destructive/15"
      },
      {
        variant: "link",
        size: ["xs", "sm", "default", "lg"],
        className: "p-0 has-[>svg:first-child]:ps-0 has-[>svg:last-child]:pe-0"
      }
    ],
    defaultVariants: {
      variant: "default",
      appearance: "default",
      size: "default"
    }
  }
);

export type ButtonProps = Omit<ButtonPrimitiveProps, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string;
  };

export function Button({
  className,
  variant = "default",
  appearance = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
      className={cn(buttonVariants({ variant, appearance, size }), className)}
      {...props}
    />
  );
}

export type LinkButtonProps = Omit<LinkPrimitiveProps, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string;
  };

export function LinkButton({
  className,
  variant = "default",
  appearance = "default",
  size = "default",
  ...props
}: LinkButtonProps) {
  return (
    <LinkPrimitive
      data-slot="button"
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
      className={cn(buttonVariants({ variant, appearance, size }), className)}
      {...props}
    />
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

// ---- inlined from src/registry/ui/text-area.tsx ----
export const textareaVariants = cva(
  "peer flex h-32 w-full rounded-lg border border-input bg-background px-4 py-3.5 text-base text-title transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring/50 focus-visible:ring-4 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50 group-data-[state=success]/field:border-success group-data-[state=success]/field:focus-visible:border-success group-data-[state=success]/field:focus-visible:ring-success/20 dark:bg-input/30",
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

export interface TextareaProps
  extends TextareaPrimitiveProps, VariantProps<typeof textareaVariants> {}

export function Textarea({
  className,
  rows = 4,
  state,
  ...props
}: TextareaProps) {
  return (
    <TextareaPrimitive
      rows={rows}
      data-slot="textarea"
      className={cn(textareaVariants({ state }), className)}
      {...props}
    />
  );
}

function InputGroup({ className, ...props }: GroupProps) {
  return (
    <GroupPrimitive
      data-slot="input-group"
      className={cn(
        "group/input-group relative flex w-full min-w-0 items-center rounded-lg border border-input bg-background text-title transition-colors outline-none has-disabled:bg-input/30 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:border-ring/50 has-[[data-slot=input-group-control]:focus-visible]:ring-4 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/20 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-4 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30",
        className
      )}
      {...props}
    />
  );
}

const inputGroupAddonVariants = {
  "inline-start": "order-first",
  "inline-end": "order-last",
  "block-start": "order-first w-full justify-start",
  "block-end": "order-last w-full justify-start"
} as const;

const INPUT_GROUP_ADDON_ALIGNS = [
  "inline-start",
  "inline-end",
  "block-start",
  "block-end"
] as const;

type InputGroupAddonAlign =
  (typeof INPUT_GROUP_ADDON_ALIGNS)[number];

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & {
  align?: InputGroupAddonAlign;
}) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "flex cursor-text items-center justify-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>svg:not([class*='size-'])]:size-4",
        inputGroupAddonVariants[align],
        className
      )}
      onClick={event => {
        if ((event.target as HTMLElement).closest("button")) return;
        event.currentTarget.parentElement
          ?.querySelector<HTMLInputElement>("input")
          ?.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = {
  xs: "h-7 gap-1 px-3 text-xs [&_svg:not([class*='size-'])]:size-4",
  sm: "h-8 gap-2 px-3 text-sm [&_svg:not([class*='size-'])]:size-4",
  "icon-xs": "size-7 p-0 [&_svg:not([class*='size-'])]:size-4",
  "icon-sm": "size-8 p-0 [&_svg:not([class*='size-'])]:size-4"
} as const;

type InputGroupButtonSize = keyof typeof inputGroupButtonVariants;

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<ButtonProps, "size"> & {
  size?: InputGroupButtonSize;
  type?: "button" | "submit" | "reset";
}) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants[size], className)}
      {...props}
    />
  );
}

function InputGroupText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
}

function InputGroupInput({ className, ...props }: InputProps) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent px-0 shadow-none ring-0 placeholder:text-muted-foreground focus-visible:border-0 focus-visible:ring-0 disabled:bg-transparent dark:bg-transparent",
        className
      )}
      {...props}
    />
  );
}

function InputGroupTextarea({ className, ...props }: TextareaProps) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:border-0 focus-visible:ring-0 disabled:bg-transparent dark:bg-transparent",
        className
      )}
      {...props}
    />
  );
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea };

export default InputGroup
