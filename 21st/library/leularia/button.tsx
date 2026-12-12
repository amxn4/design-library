"use client";

import * as React from "react";
import MuiButton, {
  type ButtonProps as MuiButtonProps,
} from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

export interface ButtonProps extends MuiButtonProps {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      loading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      startIcon,
      endIcon,
      size = "medium",
      ...props
    },
    ref
  ) {
    const spinnerSize = size === "large" ? 20 : size === "small" ? 14 : 16;

    return (
      <MuiButton
        ref={ref}
        size={size}
        disabled={disabled || loading}
        startIcon={
          loading ? (
            <CircularProgress size={spinnerSize} color="inherit" />
          ) : (
            (leftIcon ?? startIcon)
          )
        }
        endIcon={loading ? undefined : (rightIcon ?? endIcon)}
        {...props}
      >
        {children}
      </MuiButton>
    );
  }
);

Button.displayName = "Button";
