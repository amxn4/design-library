"use client";

import * as React from "react";
import MuiIconButton, {
  type IconButtonProps as MuiIconButtonProps,
} from "@mui/material/IconButton";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type IconButtonShape = "rounded" | "square";
export type IconButtonVariant = "default" | "outlined";

export interface IconButtonProps extends MuiIconButtonProps {
  /**
   * - `"rounded"` — circular (default)
   * - `"square"` — 5px border-radius
   */
  shape?: IconButtonShape;
  /**
   * - `"default"` — no border (standard MUI icon button)
   * - `"outlined"` — border using the current `color` token
   */
  variant?: IconButtonVariant;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ shape = "rounded", variant = "default", color = "default", sx, ...props }, ref) {
    const radius = shape === "square" ? "5px" : "50%";

    const outlinedSx =
      variant === "outlined"
        ? {
            border: "1px solid",
            // Map MUI color tokens → border color
            borderColor:
              color === "default" || color === "inherit"
                ? "divider"
                : `${color}.main`,
            // Tighten hover so it stays inside the border
            "&:hover": {
              bgcolor:
                color === "default" || color === "inherit"
                  ? "action.hover"
                  : `${color}.light`,
              opacity: 0.9,
            },
          }
        : {};

    return (
      <MuiIconButton
        ref={ref}
        color={color}
        sx={{
          borderRadius: radius,
          ...outlinedSx,
          ...sx,
        }}
        {...props}
      />
    );
  }
);

IconButton.displayName = "IconButton";
