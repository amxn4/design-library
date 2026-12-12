"use client";

import * as React from "react";
import MuiTooltip, { type TooltipProps as MuiTooltipProps } from "@mui/material/Tooltip";
import { styled } from "@mui/material/styles";
import MuiTypography from "@mui/material/Typography";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type TooltipColor = "default" | "primary" | "secondary" | "error" | "warning" | "info" | "success" | "dark";

export interface TooltipProps extends Omit<MuiTooltipProps, "title"> {
  title: React.ReactNode;
  /** Sub-description rendered below the title */
  description?: React.ReactNode;
  /** Adds a color tint to the tooltip background */
  color?: TooltipColor;
}

// ─── Colored tooltip factory ───────────────────────────────────────────────────

const COLOR_MAP: Record<Exclude<TooltipColor, "default">, string> = {
  primary: "#1976d2",
  secondary: "#9c27b0",
  error: "#d32f2f",
  warning: "#ed6c02",
  info: "#0288d1",
  success: "#2e7d32",
  dark: "#1a1a1a",
};

function makeColoredTooltip(bg: string) {
  return styled(({ className, ...props }: MuiTooltipProps) => (
    <MuiTooltip {...props} classes={{ popper: className }} />
  ))({
    [`& .MuiTooltip-tooltip`]: {
      backgroundColor: bg,
    },
    [`& .MuiTooltip-arrow`]: {
      color: bg,
    },
  });
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function Tooltip({
  title,
  description,
  color = "default",
  children,
  ...props
}: TooltipProps) {
  const content =
    description ? (
      <span>
        <MuiTypography variant="body2" fontWeight={600} component="div" sx={{ mb: 0.25 }}>
          {title}
        </MuiTypography>
        <MuiTypography variant="caption" component="div" sx={{ opacity: 0.85 }}>
          {description}
        </MuiTypography>
      </span>
    ) : (
      title
    );

  if (color !== "default") {
    const ColoredTooltip = makeColoredTooltip(COLOR_MAP[color]);
    return (
      <ColoredTooltip title={content} {...props}>
        {children}
      </ColoredTooltip>
    );
  }

  return (
    <MuiTooltip title={content} {...props}>
      {children}
    </MuiTooltip>
  );
}

Tooltip.displayName = "Tooltip";
