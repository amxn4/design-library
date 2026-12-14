"use client"

import * as React from "react"
import React, { useState } from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Loader2Icon, XIcon } from "lucide-react"
import { Field as FieldPrimitive } from "@base-ui/react/field"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/spinner.tsx ----
export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof Loader2Icon>): React.ReactElement {
  return (
    <Loader2Icon
      aria-label="Loading"
      className={cn("animate-spin", className)}
      role="status"
      {...props}
    />
  );
}

// ---- inlined from registry/default/ui/button.tsx ----
export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-base outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 data-loading:select-none data-loading:text-transparent sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8 sm:size-7",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 rounded-md before:rounded-[calc(var(--radius-md)-1px)] sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
        sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
        xl: "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-7 gap-1 rounded-md px-[calc(--spacing(2)-1px)] text-sm before:rounded-[calc(var(--radius-md)-1px)] sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
      },
      variant: {
        default:
          "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-primary bg-primary text-primary-foreground shadow-primary/24 shadow-xs hover:bg-primary/90 data-pressed:bg-primary/90 *:data-[slot=button-loading-indicator]:text-primary-foreground [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
        destructive:
          "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-destructive bg-destructive text-white shadow-destructive/24 shadow-xs hover:bg-destructive/90 data-pressed:bg-destructive/90 *:data-[slot=button-loading-indicator]:text-white [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
        "destructive-outline":
          "border-input bg-popover not-dark:bg-clip-padding text-destructive-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:border-destructive/32 hover:bg-destructive/4 data-pressed:border-destructive/32 data-pressed:bg-destructive/4 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
        ghost:
          "border-transparent text-foreground hover:bg-accent data-pressed:bg-accent *:data-[slot=button-loading-indicator]:text-foreground",
        link: "border-transparent text-foreground underline-offset-4 hover:underline data-pressed:underline *:data-[slot=button-loading-indicator]:text-foreground",
        outline:
          "border-input bg-popover not-dark:bg-clip-padding text-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:bg-accent/50 data-pressed:bg-accent/50 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:data-pressed:bg-input/64 dark:hover:bg-input/64 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/90 data-pressed:bg-secondary/90 *:data-[slot=button-loading-indicator]:text-secondary-foreground [:active,[data-pressed]]:bg-secondary/80",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled: boolean = Boolean(loading || disabledProp);
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    render ? undefined : "button";

  const defaultProps = {
    "aria-disabled": loading || undefined,
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    disabled: isDisabled,
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

// ---- inlined from registry/default/ui/field.tsx ----
export function Field({
  className,
  ...props
}: FieldPrimitive.Root.Props): React.ReactElement {
  return (
    <FieldPrimitive.Root
      className={cn("flex flex-col items-start gap-2", className)}
      data-slot="field"
      {...props}
    />
  );
}

export function FieldLabel({
  className,
  ...props
}: FieldPrimitive.Label.Props): React.ReactElement {
  return (
    <FieldPrimitive.Label
      className={cn(
        "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground data-disabled:opacity-64 sm:text-sm/4",
        className,
      )}
      data-slot="field-label"
      {...props}
    />
  );
}

export function FieldItem({
  className,
  ...props
}: FieldPrimitive.Item.Props): React.ReactElement {
  return (
    <FieldPrimitive.Item
      className={cn("flex", className)}
      data-slot="field-item"
      {...props}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: FieldPrimitive.Description.Props): React.ReactElement {
  return (
    <FieldPrimitive.Description
      className={cn("text-muted-foreground text-xs", className)}
      data-slot="field-description"
      {...props}
    />
  );
}

export function FieldError({
  className,
  ...props
}: FieldPrimitive.Error.Props): React.ReactElement {
  return (
    <FieldPrimitive.Error
      className={cn("text-destructive-foreground text-xs", className)}
      data-slot="field-error"
      {...props}
    />
  );
}

export const FieldControl: typeof FieldPrimitive.Control =
  FieldPrimitive.Control;
export const FieldValidity: typeof FieldPrimitive.Validity =
  FieldPrimitive.Validity;

export { FieldPrimitive };

// ---- inlined from registry/default/ui/tag-input.tsx ----
export type TagRejectReason = "duplicate" | "invalid" | "max";

export interface TagInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "value" | "defaultValue" | "onChange" | "size"
  > {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** Return false to reject a tag, e.g. an invalid email. */
  validate?: (tag: string) => boolean;
  /** Called for each tag that isn't added. */
  onTagReject?: (tag: string, reason: TagRejectReason) => void;
  max?: number;
  /** Duplicates are compared case-insensitively. */
  allowDuplicates?: boolean;
  /** Commit the typed text when the input loses focus. */
  addOnBlur?: boolean;
  size?: "sm" | "default";
  startAddon?: React.ReactNode;
  /** Classes for the outer box; `className` goes on the inner input. */
  containerClassName?: string;
}

// Enter and comma commit a tag; pasted text is split on commas and newlines.
const SPLIT = /[,\n]/;

export function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  validate,
  onTagReject,
  max,
  allowDuplicates = false,
  addOnBlur = true,
  size = "default",
  startAddon,
  containerClassName,
  className,
  disabled,
  placeholder,
  onKeyDown,
  onBlur,
  onPaste,
  ...props
}: TagInputProps): React.ReactElement {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalTags, setInternalTags] =
    React.useState<string[]>(defaultValue);
  const [draft, setDraft] = React.useState("");
  const tags = value ?? internalTags;

  const setTags = (next: string[]) => {
    if (value === undefined) setInternalTags(next);
    onValueChange?.(next);
  };

  // Returns true when every candidate was handled, so the draft can be cleared.
  const addTags = (candidates: string[]) => {
    const next = [...tags];
    const rejected: [string, TagRejectReason][] = [];
    for (const raw of candidates) {
      const tag = raw.trim();
      if (!tag) continue;
      if (
        !allowDuplicates &&
        next.some((t) => t.toLowerCase() === tag.toLowerCase())
      ) {
        rejected.push([tag, "duplicate"]);
      } else if (validate && !validate(tag)) rejected.push([tag, "invalid"]);
      else if (max !== undefined && next.length >= max)
        rejected.push([tag, "max"]);
      else next.push(tag);
    }
    if (next.length !== tags.length) setTags(next);
    for (const [tag, reason] of rejected) onTagReject?.(tag, reason);
    // Keep an invalid entry in the field so it can be fixed.
    return !rejected.some(([, reason]) => reason === "invalid");
  };

  const commitDraft = () => {
    if (draft.trim() && addTags([draft])) setDraft("");
  };

  const removeTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
    inputRef.current?.focus();
  };

  return (
    <div
      className={cn(
        "relative inline-flex w-full cursor-text flex-wrap items-center gap-1 rounded-lg border border-input bg-background not-dark:bg-clip-padding p-[calc(--spacing(1)-1px)] text-base shadow-xs/5 outline-none ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-disabled:pointer-events-none has-aria-invalid:border-destructive/36 has-disabled:opacity-64 has-[:disabled,:focus-within,[aria-invalid]]:shadow-none focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 sm:text-sm dark:not-has-disabled:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        size === "sm"
          ? "min-h-8 *:min-h-6 sm:min-h-7 sm:*:min-h-5"
          : "min-h-9 *:min-h-7 sm:min-h-8 sm:*:min-h-6",
        containerClassName,
      )}
      data-size={size}
      data-slot="tag-input"
      onClick={() => inputRef.current?.focus()}
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center ps-2 pe-1 opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none"
          data-slot="tag-input-start-addon"
        >
          {startAddon}
        </div>
      )}
      {tags.map((tag, index) => (
        <span
          className="flex items-center rounded-[calc(var(--radius-md)-1px)] bg-accent ps-2 font-medium text-accent-foreground text-sm sm:text-xs/(--text-xs--line-height)"
          data-slot="tag-input-tag"
          // Tags can repeat when allowDuplicates is on, so the index keeps keys unique.
          key={`${tag}-${index}`}
        >
          {tag}
          <button
            aria-label={`Remove ${tag}`}
            className="h-full shrink-0 cursor-pointer rounded-e-[calc(var(--radius-md)-1px)] px-1.5 opacity-80 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 sm:[&_svg]:size-3.5"
            data-slot="tag-input-remove"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              removeTag(index);
            }}
            type="button"
          >
            <XIcon aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        className={cn(
          "min-w-20 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/72",
          size === "sm" ? "ps-1.5" : "ps-2",
          className,
        )}
        data-slot="tag-input-input"
        disabled={disabled}
        onBlur={(e) => {
          onBlur?.(e);
          if (addOnBlur) commitDraft();
        }}
        onChange={(e) => {
          const text = e.target.value;
          // Typing a comma commits everything before it.
          if (SPLIT.test(text)) {
            const parts = text.split(SPLIT);
            const rest = parts.pop() ?? "";
            setDraft(addTags(parts) ? rest : text.replace(SPLIT, ""));
          } else {
            setDraft(text);
          }
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if (e.key === "Enter") {
            e.preventDefault();
            commitDraft();
          } else if (e.key === "Backspace" && draft === "" && tags.length) {
            removeTag(tags.length - 1);
          }
        }}
        onPaste={(e) => {
          onPaste?.(e);
          const text = e.clipboardData.getData("text");
          if (!SPLIT.test(text)) return;
          e.preventDefault();
          addTags(text.split(SPLIT));
        }}
        placeholder={tags.length ? undefined : placeholder}
        ref={inputRef}
        value={draft}
        {...props}
      />
    </div>
  );
}

// title: Email invites with validation and paste support
"use client";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Particle() {
  const [emails, setEmails] = useState(["maya@acme.dev", "jordan@acme.dev"]);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field invalid={!!error}>
        <FieldLabel htmlFor="invite-emails">Invite teammates</FieldLabel>
        <TagInput
          aria-invalid={!!error || undefined}
          id="invite-emails"
          onTagReject={(tag, reason) =>
            setError(
              reason === "duplicate"
                ? `${tag} is already on the list.`
                : `${tag} isn't a valid email address.`,
            )
          }
          onValueChange={(next) => {
            setEmails(next);
            setError(null);
          }}
          placeholder="name@company.com"
          validate={(tag) => EMAIL.test(tag)}
          value={emails}
        />
        {error ? (
          <FieldError match>{error}</FieldError>
        ) : (
          <FieldDescription>
            Press Enter or comma after each address. You can paste a list.
          </FieldDescription>
        )}
      </Field>
      <Button className="self-end" disabled={emails.length === 0}>
        Send {emails.length} {emails.length === 1 ? "invite" : "invites"}
      </Button>
    </div>
  );
}
