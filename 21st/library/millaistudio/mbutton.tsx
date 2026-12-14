import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface MButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "plain" | "secondary" | "ghost";
  compact?: boolean;
  children?: ReactNode;
}

/**
 * Ported from MillaiUI's MButton.vue (https://github.com/MillaiStudio/millai-ui)
 * MIT License. Copyright (c) 2026 Millai.
 */
export default function MButton({
  variant = "primary",
  compact = false,
  type = "button",
  className,
  children,
  ...rest
}: MButtonProps) {
  const classes = [
    "m-button",
    `m-button--${variant}`,
    compact ? "m-button--compact" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={classes} type={type} {...rest}>
      {children}
    </button>
  );
}
