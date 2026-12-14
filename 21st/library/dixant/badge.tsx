import { forwardRef, type ReactNode } from "react";
import styles from "@/components/ui/badge-utils/Badge.module.css";

function cn(...classes: (string | undefined | null | false | 0)[]): string {
  return classes.filter(Boolean).join(" ");
}

function vc(
  styles: Record<string, string>,
  base: string,
  value: string | undefined | null,
): string | undefined {
  if (!value) return undefined;
  const key = `${base}${value[0].toUpperCase()}${value.slice(1)}`;
  return styles[key];
}

export type BadgeVariant = "solid" | "outline" | "subtle";
export type BadgeColor =
  "primary" | "success" | "error" | "warning" | "info" | "neutral";
export type BadgeSize = "sm" | "md";

export interface BadgeProps {
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BadgeSize;
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
  children?: ReactNode;
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = "solid",
    color = "primary",
    size = "md",
    removable = false,
    onRemove,
    className,
    children,
    "data-testid": dataTestId = "tatva-badge",
  }: BadgeProps & { "data-testid"?: string },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cn(
        styles.badge,
        vc(styles, "variant", variant),
        vc(styles, "color", color),
        vc(styles, "size", size),
        className,
      )}
      data-testid={dataTestId}
    >
      {children}
      {removable && (
        <button
          type="button"
          className={styles.remove}
          aria-label={`Remove ${typeof children === "string" ? children : "item"}`}
          onClick={onRemove}
        >
          ×
        </button>
      )}
    </span>
  );
});

export default Badge;
