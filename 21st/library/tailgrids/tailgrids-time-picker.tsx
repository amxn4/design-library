"use client"

import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"
import { useState } from "react"
import { Button as AriaButton, Button as ButtonPrimitive, FieldError as AriaFieldError, Label as AriaLabel, Link as LinkPrimitive, ListBox as AriaListBox, ListBoxItem as AriaListBoxItem, MenuTrigger as AriaMenuTrigger, Popover as AriaPopover, Separator as AriaSeparator, Text as AriaText, type ButtonProps as AriaButtonProps, type ButtonProps as ButtonPrimitiveProps, type FieldErrorProps as AriaFieldErrorProps, type LabelProps, type LinkProps as LinkPrimitiveProps, type ListBoxProps as AriaListBoxProps, type MenuTriggerProps as AriaMenuTriggerProps, type PopoverProps as AriaPopoverProps, type TextProps } from "react-aria-components"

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

export const timePickerVariants = cva(
  "grid max-w-fit min-w-40 grid-cols-3 gap-1.5"
);

const range = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, i) =>
    String(start + i).padStart(2, "0")
  );

export interface TimePickerProps extends AriaMenuTriggerProps {
  onSelect?: (date: Date) => void;
}

export function TimePicker({ children, onSelect, ...props }: TimePickerProps) {
  const [hour, setHour] = useState<string>("01");
  const [minute, setMinute] = useState<string>("00");
  const [period, setPeriod] = useState<string>("AM");

  const handleChange = (type: "hour" | "minute" | "period", value: string) => {
    const next = {
      hour: type === "hour" ? value : hour,
      minute: type === "minute" ? value : minute,
      period: type === "period" ? value : period
    };

    if (type === "hour") setHour(value);
    if (type === "minute") setMinute(value);
    if (type === "period") setPeriod(value);

    onSelect?.(toDate(next));
  };

  return (
    <AriaMenuTrigger {...props}>
      {children}
      <TimePickerPopover>
        <div data-slot="time-picker" className={timePickerVariants()}>
          <TimePickerColumn
            aria-label="Hour"
            values={range(1, 12)}
            selectedKey={hour}
            autoFocus
            onChange={value => handleChange("hour", value)}
            className="border-r border-border"
          />
          <TimePickerColumn
            aria-label="Minute"
            values={range(0, 59)}
            selectedKey={minute}
            onChange={value => handleChange("minute", value)}
            className="border-r border-border"
          />
          <TimePickerColumn
            aria-label="Period"
            values={["AM", "PM"]}
            selectedKey={period}
            onChange={value => handleChange("period", value)}
          />
        </div>
      </TimePickerPopover>
    </AriaMenuTrigger>
  );
}

export interface TimePickerTriggerProps extends AriaButtonProps {}

export function TimePickerTrigger({
  className,
  ...props
}: TimePickerTriggerProps) {
  return (
    <AriaButton
      data-slot="time-picker-trigger"
      className={cn("outline-none", className)}
      {...props}
    />
  );
}

export interface TimePickerPopoverProps extends AriaPopoverProps {}

export function TimePickerPopover({
  className,
  ...props
}: TimePickerPopoverProps) {
  return (
    <AriaPopover
      data-slot="time-picker-popover"
      className={cn(
        "rounded-xl bg-popover p-2 shadow-lg outline-none",
        className
      )}
      {...props}
    />
  );
}

export const timeColumnVariants = cva(
  "flex max-h-73 flex-col gap-1 overflow-y-auto pr-1.5 outline-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
);

export const timeColumnItemVariants = cva(
  "grid size-11.5 shrink-0 place-items-center rounded-lg text-sm text-title outline-hidden transition hover:bg-accent",
  {
    variants: {
      isSelected: {
        true: "bg-primary text-primary-foreground hover:bg-primary"
      },
      isFocused: {
        true: "bg-accent text-accent-foreground"
      }
    },
    compoundVariants: [
      {
        isSelected: true,
        isFocused: true,
        class: "bg-primary text-primary-foreground"
      }
    ],
    defaultVariants: {
      isSelected: false,
      isFocused: false
    }
  }
);

export interface TimePickerColumnProps extends AriaListBoxProps<string> {
  values: string[];
  selectedKey?: string;
  onChange?: (value: string) => void;
}

export function TimePickerColumn({
  values,
  selectedKey,
  onChange,
  className,
  ...props
}: TimePickerColumnProps) {
  return (
    <AriaListBox
      data-slot="time-picker-column"
      selectionMode="single"
      disallowEmptySelection
      shouldFocusWrap
      selectedKeys={selectedKey != null ? [selectedKey] : []}
      onSelectionChange={keys => {
        if (keys === "all") return;
        const value = [...keys][0];
        if (typeof value === "string") onChange?.(value);
      }}
      className={cn(timeColumnVariants(), className)}
      {...props}
    >
      {values.map(value => (
        <AriaListBoxItem
          key={value}
          id={value}
          textValue={value}
          data-slot="time-picker-item"
          className={({ isSelected, isFocused }) =>
            cn(timeColumnItemVariants({ isSelected, isFocused }))
          }
        >
          {value}
        </AriaListBoxItem>
      ))}
    </AriaListBox>
  );
}

type ToDateParams = {
  hour: string;
  minute: string;
  period: string;
};

function toDate({ hour, minute, period }: ToDateParams) {
  let hour24 = parseInt(hour);
  if (period === "AM" && hour24 === 12) {
    hour24 = 0; // Midnight case
  } else if (period === "PM" && hour24 !== 12) {
    hour24 += 12;
  }

  const date = new Date();
  date.setHours(hour24, parseInt(minute), 0, 0);

  return date;
}

export default TimePicker
