import * as React from "react";
import * as RadixSelect from "@radix-ui/react-select";
import { cn } from "@/lib/utils";
import { useUiContent } from "@/components/ui/select-utils/content";

export interface SelectOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  /** Visually hides the label while keeping it accessible via aria-label, matching Input/Textarea's convention. */
  hideLabel?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
}

const ChevronDown = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M2.5 4.5L6 8L9.5 4.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Custom-styled, fully accessible select built on Radix's Select primitive (listbox semantics, typeahead, keyboard nav). */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  label,
  hideLabel,
  disabled,
  name,
  className,
}: SelectProps) {
  const content = useUiContent();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <span
          className={cn(
            "text-[var(--ui-text-sm)] font-medium text-[var(--ui-fg)]",
            hideLabel && "ui-visually-hidden",
          )}
        >
          {label}
        </span>
      )}
      <RadixSelect.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
      >
        <RadixSelect.Trigger
          aria-label={label}
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-[var(--ui-radius-md)] border border-[var(--ui-border-strong)] bg-[var(--ui-bg)] px-3 text-[var(--ui-text-base)] text-[var(--ui-fg)]",
            "focus-visible:outline-none focus-visible:shadow-[var(--ui-focus-ring)] disabled:opacity-50 disabled:cursor-not-allowed",
          )}
        >
          <RadixSelect.Value
            placeholder={placeholder ?? content.select.placeholder}
          />
          <RadixSelect.Icon>
            <ChevronDown />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content className="z-50 overflow-hidden rounded-[var(--ui-radius-md)] border border-[var(--ui-border)] bg-[var(--ui-bg)] shadow-[var(--ui-shadow-lg)]">
            <RadixSelect.Viewport className="p-1">
              {options.length === 0 && (
                <div className="px-2 py-1.5 text-[var(--ui-text-sm)] text-[var(--ui-fg-muted)]">
                  {content.select.noResults}
                </div>
              )}
              {options.map((opt) => (
                <RadixSelect.Item
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    "relative flex cursor-pointer select-none items-center rounded-[var(--ui-radius-sm)] px-2 py-1.5 text-[var(--ui-text-sm)] text-[var(--ui-fg)] outline-none",
                    "data-[highlighted]:bg-[var(--ui-bg-subtle)] data-[disabled]:opacity-50",
                  )}
                >
                  <RadixSelect.ItemText>{opt.label}</RadixSelect.ItemText>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  );
}

export default Select;
