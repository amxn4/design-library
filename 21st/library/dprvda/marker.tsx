"use client";

import { useComponentDefaults } from "../../runtime/appearance";
import type { MarkerDefaults } from "./defaults";
export type { MarkerDefaults } from "./defaults";

import { type ComponentProps, type ComponentPropsWithoutRef, type ElementType, type Ref } from "react";
import { cn } from "../../lib/utils";
import styles from "./marker.module.css";

export type MarkerTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface MarkerProps extends ComponentPropsWithoutRef<"div"> {
  /** `event`: an icon and a line of status in a timeline or thread. `divider`: a label between two hairlines (a day, a phase). */
  variant?: "event" | "divider";
  /** Colours the icon only; the words stay readable ink. */
  tone?: MarkerTone;
  /** The element to render: `li` inside a list, `div` elsewhere. */
  as?: "div" | "li";
  ref?: Ref<HTMLElement>;
}

/**
 * A labelled point in a stream: "✓ Build passed in 42s" between messages, or "Today" between two days. Compose
 * `Marker` › `MarkerIcon` (optional) › `MarkerLabel`; the label can hold a time or a link.
 */
export function Marker({
  variant: variantProp,
  tone: toneProp,
  as = "div",
  className,
  children,
  ...props
}: MarkerProps) {
  const scopeDefaults = useComponentDefaults<MarkerDefaults>("marker", ["variant", "tone"]);
  const variant = variantProp ?? scopeDefaults.variant ?? "event";
  const tone = toneProp ?? scopeDefaults.tone ?? "neutral";

  const Tag = as as ElementType;
  return (
    <Tag
      role={variant === "divider" && as !== "li" ? "separator" : undefined}
      data-slot="marker"
      data-variant={variant}
      data-tone={tone}
      className={cn(styles.root, className)}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function MarkerIcon({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="marker-icon" aria-hidden className={cn(styles.icon, className)} {...props} />;
}

export function MarkerLabel({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="marker-label" className={cn(styles.label, className)} {...props} />;
}

export default Marker;
