"use client";

import * as React from "react";
import { IconX } from "@tabler/icons-react";
import { useRender } from "@base-ui/react/use-render";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type BadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "brand"
  | "carbon"
  | "outline";

export type BadgeSize = "sm" | "md" | "lg";
export type BadgeRadius = "sm" | "md" | "pill";

export interface BadgeProps extends React.HTMLAttributes<HTMLElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  radius?: BadgeRadius;
  asChild?: boolean;
  interactive?: boolean;
  dot?: boolean;
  pulseDot?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}

const base = cn(
  "group/badge relative inline-flex max-w-full shrink-0 items-center justify-center overflow-hidden",
  "border font-medium leading-none tracking-[-0.005em] select-none",
  "transition-[background,border-color,color,box-shadow,opacity] duration-200 ease-[var(--primitive-ease,cubic-bezier(0.22,1,0.36,1))]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--primitive-ring,color-mix(in_srgb,var(--foreground)_45%,transparent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
);

const interactiveClasses = "cursor-default";

const sizes: Record<BadgeSize, string> = {
  sm: "h-6 gap-1.5 px-2.5 text-[11px] [&_svg]:size-3",
  md: "h-7 gap-1.5 px-3 text-xs [&_svg]:size-3.5",
  lg: "h-8 gap-2 px-3.5 text-[13px] [&_svg]:size-4",
};

const radii: Record<BadgeRadius, string> = {
  sm: "rounded-[var(--primitive-radius-control-sm,0.625rem)]",
  md: "rounded-[var(--primitive-radius-control,0.875rem)]",
  pill: "rounded-full",
};

/** Solid status/token fills, decorative radial layers removed (Phase 7). */
const variants: Record<BadgeVariant, string> = {
  neutral: cn(
    "border-[color:var(--primitive-border-subtle,color-mix(in_srgb,var(--border)_60%,transparent))] text-[var(--foreground)]",
    "bg-[color-mix(in_srgb,var(--foreground)_6%,var(--background))]",
  ),
  success: cn(
    "border-[color:var(--primitive-success-border,rgba(16,185,129,0.45))] text-[color:var(--primitive-success,#10b981)]",
    "bg-[color:var(--primitive-success-surface,rgba(16,185,129,0.12))]",
  ),
  warning: cn(
    "border-[color:var(--primitive-warning-border,rgba(245,158,11,0.45))] text-[color:var(--primitive-warning,#f59e0b)]",
    "bg-[color:var(--primitive-warning-surface,rgba(245,158,11,0.12))]",
  ),
  danger: cn(
    "border-[color:var(--primitive-destructive-border,color-mix(in_srgb,var(--destructive)_45%,transparent))] text-[color:var(--primitive-destructive,var(--destructive))]",
    "bg-[color:var(--primitive-destructive-surface,color-mix(in_srgb,var(--destructive)_10%,transparent))]",
  ),
  info: cn(
    "border-[color:var(--primitive-info-border,rgba(14,165,233,0.45))] text-[color:var(--primitive-info,#0ea5e9)]",
    "bg-[color:var(--primitive-info-surface,rgba(14,165,233,0.12))]",
  ),
  brand: cn(
    "border-[color-mix(in_srgb,var(--primitive-control-solid,var(--primary))_35%,transparent)] text-[color:var(--primitive-control-solid,var(--primary))]",
    "bg-[color-mix(in_srgb,var(--primitive-control-solid,var(--primary))_10%,transparent)]",
    "dark:text-[color:var(--primitive-control-solid,var(--primary))] dark:border-[color-mix(in_srgb,var(--primitive-control-solid,var(--primary))_40%,transparent)]",
  ),
  carbon: cn(
    "border-[color-mix(in_srgb,var(--primitive-control-solid,var(--primary))_80%,transparent)]",
    "bg-[color:var(--primitive-control-solid,var(--primary))] text-[color:var(--primitive-control-solid-foreground,var(--primary-foreground))]",
  ),
  outline: cn(
    "border-[color:var(--primitive-border-subtle,color-mix(in_srgb,var(--border)_60%,transparent))] text-[var(--foreground)]",
    "bg-transparent",
  ),
};

const dotColors: Record<BadgeVariant, string> = {
  neutral: "bg-[var(--muted-foreground)]",
  success: "bg-[color:var(--primitive-success,#10b981)]",
  warning: "bg-[color:var(--primitive-warning,#f59e0b)]",
  danger: "bg-[color:var(--primitive-destructive,var(--destructive))]",
  info: "bg-[color:var(--primitive-info,#0ea5e9)]",
  brand: "bg-[color:var(--primitive-control-solid,var(--primary))]",
  carbon: "bg-[color:var(--primitive-control-solid-foreground,var(--primary-foreground))]",
  outline: "bg-[var(--foreground)]",
};

const closeSizes: Record<BadgeSize, string> = {
  sm: "-mr-1 size-4",
  md: "-mr-1 size-4.5",
  lg: "-mr-1.5 size-5",
};

export function badgeVariants({
  variant = "neutral",
  size = "md",
  radius = "pill",
  interactive = false,
  className,
}: {
  variant?: BadgeVariant;
  size?: BadgeSize;
  radius?: BadgeRadius;
  interactive?: boolean;
  className?: string;
} = {}) {
  return cn(
    base,
    variants[variant],
    sizes[size],
    radii[radius],
    interactive && interactiveClasses,
    className,
  );
}

export const Badge = React.forwardRef<HTMLElement, BadgeProps>(
  (
    {
      className,
      variant = "neutral",
      size = "md",
      radius = "pill",
      asChild = false,
      interactive = false,
      dot = false,
      pulseDot = false,
      leftIcon,
      rightIcon,
      onRemove,
      removeLabel = "Remove",
      children,
      ...props
    },
    ref,
  ) => {
    const isInteractive = interactive || Boolean(onRemove);
    const composedClassName = badgeVariants({
      variant,
      size,
      radius,
      interactive: isInteractive,
      className,
    });

    const body = (
      <>
        {dot ? (
          <span className="relative z-10 inline-flex size-2 shrink-0 items-center justify-center">
            {pulseDot ? (
              <span
                className={cn(
                  "absolute inline-flex size-2 rounded-full opacity-40 motion-safe:animate-ping",
                  dotColors[variant],
                )}
              />
            ) : null}
            <span className={cn("relative size-1.5 rounded-full", dotColors[variant])} />
          </span>
        ) : null}
        {leftIcon ? <span className="relative z-10 inline-flex">{leftIcon}</span> : null}
        <span className="relative z-10 min-w-0 truncate">{children}</span>
        {rightIcon ? (
          <span className="relative z-10 inline-flex opacity-75 transition-opacity group-hover/badge:opacity-100">
            {rightIcon}
          </span>
        ) : null}
        {onRemove ? (
          <button
            type="button"
            aria-label={removeLabel}
            onClick={(event) => {
              event.stopPropagation();
              onRemove();
            }}
            className={cn(
              "relative z-10 inline-flex shrink-0 items-center justify-center rounded-full text-current/62",
              "transition-[background-color,color] duration-150 ease-out",
              "hover:bg-current/[0.10] hover:text-current",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/20",
              closeSizes[size],
            )}
          >
            <IconX stroke={2} />
          </button>
        ) : null}
      </>
    );

    const asChildElement =
      asChild && React.isValidElement(children) ? children : null;

    const asChildRendered = useRender({
      enabled: Boolean(asChildElement),
      ref: ref as React.Ref<HTMLElement>,
      render: asChildElement ?? undefined,
      props: {
        "data-slot": "badge",
        "data-variant": variant,
        className: composedClassName,
        children: body,
        ...props,
      },
    });

    if (asChildRendered) return asChildRendered;

    return (
      <span data-wensity-primitive=""
        ref={ref}
        data-slot="badge"
        data-variant={variant}
        className={composedClassName}
        {...props}
      >
        {body}
      </span>
    );
  },
);

Badge.displayName = "Badge";
