"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconCircleX,
  IconInfoCircle,
  IconX,
} from "@tabler/icons-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type AlertVariant = "neutral" | "info" | "success" | "warning" | "error";
export type AlertDensity = "comfortable" | "compact";

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  density?: AlertDensity;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export type AlertTitleProps = React.HTMLAttributes<HTMLDivElement>;

export type AlertDescriptionProps = React.HTMLAttributes<HTMLDivElement>;

/** Status-token recipes, source of truth for Phase 7 status system. */
const variantStyles: Record<
  AlertVariant,
  {
    root: string;
    icon: string;
    iconNode: React.ReactNode;
  }
> = {
  neutral: {
    root: cn(
      "border-[color:var(--primitive-border-subtle,color-mix(in_srgb,var(--border)_60%,transparent))] bg-[color:var(--primitive-surface-elevated,var(--card))] text-[var(--foreground)]",
      "[box-shadow:var(--primitive-shadow-raised,0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12))]",
    ),
    icon: "text-[color:var(--primitive-text-secondary,color-mix(in_srgb,var(--foreground)_72%,transparent))]",
    iconNode: <IconInfoCircle stroke={1.9} />,
  },
  info: {
    root: cn(
      "border-[color:var(--primitive-info-border,rgba(14,165,233,0.45))] bg-[color:var(--primitive-info-surface,rgba(14,165,233,0.12))] text-[var(--foreground)]",
      "[box-shadow:var(--primitive-shadow-raised,0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12))]",
    ),
    icon: "text-[color:var(--primitive-info,#0ea5e9)]",
    iconNode: <IconInfoCircle stroke={1.9} />,
  },
  success: {
    root: cn(
      "border-[color:var(--primitive-success-border,rgba(16,185,129,0.45))] bg-[color:var(--primitive-success-surface,rgba(16,185,129,0.12))] text-[var(--foreground)]",
      "[box-shadow:var(--primitive-shadow-raised,0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12))]",
    ),
    icon: "text-[color:var(--primitive-success,#10b981)]",
    iconNode: <IconCheck stroke={2.1} />,
  },
  warning: {
    root: cn(
      "border-[color:var(--primitive-warning-border,rgba(245,158,11,0.45))] bg-[color:var(--primitive-warning-surface,rgba(245,158,11,0.12))] text-[var(--foreground)]",
      "[box-shadow:var(--primitive-shadow-raised,0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12))]",
    ),
    icon: "text-[color:var(--primitive-warning,#f59e0b)]",
    iconNode: <IconAlertTriangle stroke={1.9} />,
  },
  error: {
    root: cn(
      "border-[color:var(--primitive-destructive-border,color-mix(in_srgb,var(--destructive)_45%,transparent))] bg-[color:var(--primitive-destructive-surface,color-mix(in_srgb,var(--destructive)_10%,transparent))] text-[var(--foreground)]",
      "[box-shadow:var(--primitive-shadow-raised,0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12))]",
    ),
    icon: "text-[color:var(--primitive-destructive,var(--destructive))]",
    iconNode: <IconCircleX stroke={1.9} />,
  },
};

const densityStyles: Record<AlertDensity, string> = {
  comfortable: "gap-3 px-3.5 py-3",
  compact: "gap-2.5 px-3 py-2.5",
};

function alertRole(variant: AlertVariant): "alert" | "status" {
  return variant === "error" || variant === "warning" ? "alert" : "status";
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = "info",
      density = "comfortable",
      title,
      description,
      icon,
      action,
      onDismiss,
      dismissLabel = "Dismiss alert",
      children,
      ...props
    },
    ref,
  ) => {
    const styles = variantStyles[variant];

    return (
      <div data-wensity-primitive=""
        ref={ref}
        role={alertRole(variant)}
        data-slot="alert"
        data-variant={variant}
        className={cn(
          "wensity-alert relative isolate flex overflow-hidden rounded-[var(--primitive-radius-surface,1rem)] border",
          "motion-safe:animate-[wensity-alert-enter_180ms_var(--primitive-ease,cubic-bezier(0.22,1,0.36,1))_both]",
          densityStyles[density],
          styles.root,
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center opacity-95 [&_svg]:size-[18px]",
            styles.icon,
          )}
        >
          {icon ?? styles.iconNode}
        </span>
        <div className="min-w-0 flex-1">
          <div className="space-y-1">
            {title ? <AlertTitle>{title}</AlertTitle> : null}
            {description ? <AlertDescription>{description}</AlertDescription> : null}
            {children}
          </div>
        </div>
        {action ? <div className="ml-2 flex shrink-0 items-center self-center">{action}</div> : null}
        {onDismiss ? (
          <button
            type="button"
            aria-label={dismissLabel}
            onClick={onDismiss}
            className={cn(
              "-mr-1 flex size-7 shrink-0 items-center justify-center rounded-[var(--primitive-radius-control-sm,0.625rem)]",
              "text-[color:var(--primitive-text-secondary,color-mix(in_srgb,var(--foreground)_72%,transparent))]",
              "transition-[background,color,border-color] duration-150 ease-[var(--primitive-ease,cubic-bezier(0.22,1,0.36,1))]",
              "hover:bg-[color:var(--primitive-surface-hover,color-mix(in_srgb,var(--foreground)_4%,transparent))] hover:text-[var(--foreground)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--primitive-ring,color-mix(in_srgb,var(--foreground)_45%,transparent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
            )}
          >
            <IconX aria-hidden="true" className="size-4" stroke={1.9} />
          </button>
        ) : null}
      </div>
    );
  },
);
Alert.displayName = "Alert";

export const AlertTitle = React.forwardRef<HTMLDivElement, AlertTitleProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-title"
      className={cn(
        "font-[family-name:var(--primitive-font-display,inherit)] text-[13px] font-semibold leading-5 tracking-[-0.01em] text-[var(--foreground)]",
        className,
      )}
      {...props}
    />
  ),
);
AlertTitle.displayName = "AlertTitle";

export const AlertDescription = React.forwardRef<HTMLDivElement, AlertDescriptionProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn(
        "text-[12.5px] leading-5 text-[color:var(--primitive-text-secondary,color-mix(in_srgb,var(--foreground)_72%,transparent))]",
        className,
      )}
      {...props}
    />
  ),
);
AlertDescription.displayName = "AlertDescription";
