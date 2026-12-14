"use client"

import { CookieIcon, Loader2Icon, XIcon } from "lucide-react"
import * as React from "react"
import React, { useState } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/banner.tsx ----
const bannerVariants = cva(
  "flex w-full items-center gap-x-3 gap-y-2 border-b px-4 py-2.5 text-sm max-sm:flex-wrap [&>svg]:size-4 [&>svg]:shrink-0",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-muted/72 [&>svg]:text-muted-foreground",
        error:
          "border-destructive/24 bg-destructive/8 dark:bg-destructive/16 [&>svg]:text-destructive",
        info: "border-info/24 bg-info/8 dark:bg-info/16 [&>svg]:text-info",
        primary:
          "border-transparent bg-primary text-primary-foreground [&_[data-slot=banner-description]]:text-primary-foreground/72",
        success:
          "border-success/24 bg-success/8 dark:bg-success/16 [&>svg]:text-success",
        warning:
          "border-warning/24 bg-warning/8 dark:bg-warning/16 [&>svg]:text-warning",
      },
    },
  },
);

export function Banner({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof bannerVariants>): React.ReactElement {
  return (
    <div
      className={cn(bannerVariants({ variant }), className)}
      data-slot="banner"
      data-variant={variant ?? "default"}
      {...props}
    />
  );
}

export function BannerContent({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5",
        className,
      )}
      data-slot="banner-content"
      {...props}
    />
  );
}

export function BannerTitle({
  className,
  ...props
}: React.ComponentProps<"p">): React.ReactElement {
  return (
    <p
      className={cn("font-medium", className)}
      data-slot="banner-title"
      {...props}
    />
  );
}

export function BannerDescription({
  className,
  ...props
}: React.ComponentProps<"p">): React.ReactElement {
  return (
    <p
      className={cn("text-muted-foreground", className)}
      data-slot="banner-description"
      {...props}
    />
  );
}

export function BannerAction({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("flex shrink-0 items-center gap-2", className)}
      data-slot="banner-action"
      {...props}
    />
  );
}

/** Dismiss button. The banner doesn't hide itself: handle `onClick`. */
export function BannerClose({
  className,
  children,
  ...props
}: React.ComponentProps<"button">): React.ReactElement {
  return (
    <button
      aria-label="Dismiss"
      className={cn(
        "-me-1.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-72 outline-none transition-[opacity,background-color] hover:bg-current/8 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      data-slot="banner-close"
      type="button"
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" className="size-4" />}
    </button>
  );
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

// title: Cookie consent bar with two actions
"use client";

export default function Particle() {
  const [choice, setChoice] = useState<string | null>(null);

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border">
      <div className="flex min-h-32 items-center justify-center p-6 text-muted-foreground text-sm">
        {choice ? `Saved: ${choice}.` : "Page content"}
      </div>
      {!choice && (
        <Banner className="border-t border-b-0">
          <CookieIcon aria-hidden="true" />
          <BannerContent>
            <BannerDescription className="text-foreground">
              We use cookies for analytics. You can change this any time in
              settings.
            </BannerDescription>
          </BannerContent>
          <BannerAction className="max-sm:w-full max-sm:*:flex-1">
            <Button
              onClick={() => setChoice("essential cookies only")}
              size="sm"
              variant="outline"
            >
              Essential only
            </Button>
            <Button onClick={() => setChoice("all cookies")} size="sm">
              Accept all
            </Button>
          </BannerAction>
        </Banner>
      )}
    </div>
  );
}
