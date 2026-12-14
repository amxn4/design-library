"use client";

/**
 * Tabs, Base UI Tabs foundation (Phase 5).
 * Base UI owns tablist/tab/tabpanel roles, roving focus, and aria-selected;
 * the Framer indicator (layoutId glide) reads the mirrored active value from
 * context and is gated by `useReducedMotion` → instant swap under RM
 * (closes PRIM-MOTION-002 for tabs).
 *
 * NOTE (PRIM-API-002): `variant="vertical"` is orientation, not a pure style.
 * It stays as a variant for shipped API compat and internally sets the Base UI
 * Root orientation.
 */

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ─── Types ─────────────────────────────────────────────────── */

export type TabsVariant =
  | "default"
  | "underline"
  | "pills"
  | "segmented"
  | "vertical";

export type TabsSize = "sm" | "md" | "lg";

export interface TabsProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof BaseTabs.Root>,
    "value" | "defaultValue" | "onValueChange" | "orientation"
  > {
  variant?: TabsVariant;
  size?: TabsSize;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export type TabsListProps = React.ComponentPropsWithoutRef<typeof BaseTabs.List>;

export interface TabsTriggerProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof BaseTabs.Tab>,
    "value"
  > {
  value: string;
}

export type TabsContentProps = React.ComponentPropsWithoutRef<typeof BaseTabs.Panel>;

/* ─── Context (variant/size + mirrored active value) ────────── */

type TabsContextValue = {
  variant: TabsVariant;
  size: TabsSize;
  activeValue: string | null;
  layoutId: string;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = React.useContext(TabsContext);
  if (!ctx) {
    throw new Error("Tabs subcomponents must be used within <Tabs>");
  }
  return ctx;
}

/* ─── Size / list / trigger visual maps ─────────────────────── */

const triggerSizes: Record<TabsSize, string> = {
  sm: "h-7 px-2.5 text-xs gap-1.5 [&_svg]:size-3",
  md: "h-8 px-3 text-sm gap-2 [&_svg]:size-3.5",
  lg: "h-9 px-3.5 text-[15px] gap-2 [&_svg]:size-4",
};

const listGaps: Record<TabsSize, string> = {
  sm: "gap-0.5",
  md: "gap-1",
  lg: "gap-1",
};

const listVariantClasses: Record<TabsVariant, string> = {
  default: "",
  underline: "border-b border-border",
  pills: "",
  segmented: cn(
    "rounded-[1rem] p-1",
    "bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]",
    "border border-border",
  ),
  vertical: cn(
    "flex-col items-stretch",
    "border-l border-border",
    "pl-0",
  ),
};

const triggerBase = cn(
  "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap",
  "font-medium leading-none tracking-[-0.01em] select-none touch-manipulation",
  "rounded-[0.625rem] outline-none cursor-default",
  "transition-[color,background-color] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)]",
  "motion-reduce:transition-none",
  "focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--foreground)_45%,transparent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "data-disabled:pointer-events-none data-disabled:opacity-45",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
);

function triggerVariantClasses(
  variant: TabsVariant,
  isActive: boolean,
): string {
  switch (variant) {
    case "default":
      return isActive
        ? "text-foreground"
        : "text-muted-foreground";
    case "underline":
      return isActive
        ? "text-foreground rounded-none"
        : "text-muted-foreground rounded-none";
    case "pills":
      return isActive
        ? "text-foreground rounded-full"
        : "text-muted-foreground rounded-full";
    case "segmented":
      return isActive
        ? "text-foreground z-[1]"
        : "text-muted-foreground z-[1]";
    case "vertical":
      return isActive
        ? "text-foreground justify-start rounded-none"
        : "text-muted-foreground justify-start rounded-none";
    default:
      return "";
  }
}

const hoverClasses: Record<TabsVariant, string> = {
  default:
    "hover:text-foreground hover:bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]",
  underline: "hover:text-foreground",
  pills:
    "hover:text-foreground hover:bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]",
  segmented: "hover:text-foreground",
  vertical:
    "hover:text-foreground hover:bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]",
};

const indicatorSpring = {
  type: "spring" as const,
  duration: 0.26,
  bounce: 0.08,
};

/* ─── <Tabs> ────────────────────────────────────────────────── */

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    variant = "default",
    size = "md",
    value: valueProp,
    defaultValue,
    onValueChange,
    className,
    children,
    ...props
  },
  ref,
) {
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState<string | null>(
    defaultValue ?? null,
  );
  const activeValue: string | null = isControlled
    ? (valueProp ?? null)
    : internal;
  const layoutId = React.useId();

  const handleValueChange = React.useCallback(
    (value: unknown) => {
      const next = (value ?? null) as string | null;
      if (!isControlled) setInternal(next);
      if (typeof next === "string") onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const ctx = React.useMemo<TabsContextValue>(
    () => ({ variant, size, activeValue, layoutId }),
    [variant, size, activeValue, layoutId],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <BaseTabs.Root data-wensity-primitive=""
        ref={ref}
        value={activeValue as never}
        defaultValue={defaultValue as never}
        onValueChange={handleValueChange}
        orientation={variant === "vertical" ? "vertical" : "horizontal"}
        data-variant={variant}
        className={cn(
          variant === "vertical" ? "flex gap-4" : "flex flex-col",
          className,
        )}
        {...props}
      >
        <LayoutGroup id={layoutId}>{children}</LayoutGroup>
      </BaseTabs.Root>
    </TabsContext.Provider>
  );
});

/* ─── <TabsList> ────────────────────────────────────────────── */

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  function TabsList({ className, children, ...props }, ref) {
    const { variant, size } = useTabsContext();
    return (
      <BaseTabs.List
        ref={ref}
        data-variant={variant}
        className={cn(
          "inline-flex items-center",
          listGaps[size],
          listVariantClasses[variant],
          variant === "vertical" && "min-w-[140px]",
          className,
        )}
        {...props}
      >
        {children}
      </BaseTabs.List>
    );
  },
);

/* ─── <TabsTrigger> ─────────────────────────────────────────── */

function TabIndicator({
  layoutKey,
  layoutId,
  className,
  style,
}: {
  layoutKey: string;
  layoutId: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <span aria-hidden="true" className={className} style={style} />;
  }
  return (
    <motion.span
      aria-hidden="true"
      layoutId={`${layoutKey}-${layoutId}`}
      transition={indicatorSpring}
      className={className}
      style={style}
    />
  );
}

export const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  TabsTriggerProps
>(function TabsTrigger({ value, className, children, ...props }, ref) {
  const { variant, size, activeValue, layoutId } = useTabsContext();
  const isActive = activeValue === value;

  return (
    <BaseTabs.Tab
      ref={ref}
      value={value}
      data-variant={variant}
      className={cn(
        triggerBase,
        triggerSizes[size],
        triggerVariantClasses(variant, isActive),
        !isActive && hoverClasses[variant],
        className,
      )}
      {...props}
    >
      {children}

      {variant === "default" && isActive && (
        <TabIndicator
          layoutKey="tabs-default-pill"
          layoutId={layoutId}
          className={cn(
            "absolute inset-0 rounded-[0.625rem]",
            "bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]",
            "border border-border",
          )}
          style={{ zIndex: -1 }}
        />
      )}

      {variant === "underline" && isActive && (
        <TabIndicator
          layoutKey="tabs-underline"
          layoutId={layoutId}
          className="absolute inset-x-0 -bottom-px h-[2px] bg-foreground"
          style={{ borderRadius: 1 }}
        />
      )}

      {variant === "pills" && isActive && (
        <TabIndicator
          layoutKey="tabs-pill"
          layoutId={layoutId}
          className={cn(
            "absolute inset-0 rounded-full",
            "bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]",
            "border border-border",
          )}
          style={{ zIndex: -1 }}
        />
      )}

      {variant === "segmented" && isActive && (
        <TabIndicator
          layoutKey="tabs-segment"
          layoutId={layoutId}
          className={cn(
            "absolute inset-0 rounded-[0.625rem]",
            "bg-card",
            "border border-border",
            "[box-shadow:0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
          )}
          style={{ zIndex: -1 }}
        />
      )}

      {variant === "vertical" && isActive && (
        <TabIndicator
          layoutKey="tabs-vertical-bar"
          layoutId={layoutId}
          className="absolute -left-px top-1 bottom-1 w-[2px] rounded-full bg-foreground"
        />
      )}
    </BaseTabs.Tab>
  );
});

/* ─── <TabsContent> ─────────────────────────────────────────── */

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  function TabsContent({ className, ...props }, ref) {
    return (
      <BaseTabs.Panel
        ref={ref}
        className={cn(
          "flex-1 outline-none",
          "focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--foreground)_45%,transparent)] focus-visible:ring-offset-2",
          "transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
          "motion-reduce:transition-none",
          className,
        )}
        {...props}
      />
    );
  },
);
