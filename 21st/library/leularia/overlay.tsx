"use client";

import React from "react";
import {
  Box,
  Backdrop,
  Fade,
  Portal,
  alpha,
  type SxProps,
  type Theme,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OverlayVariant =
  | "fullscreen"  // position:fixed — covers the entire viewport
  | "contained"   // position:absolute — covers a relative-positioned parent
  | "card";       // position:absolute with a subtle frosted look

export interface OverlayProps {
  open: boolean;
  onClose?: () => void;
  /** @default "fullscreen" */
  variant?: OverlayVariant;
  /** Semi-transparent background color. @default "rgba(0,0,0,0.5)" */
  color?: string;
  /** Apply a blur backdrop-filter */
  blur?: number;
  /** Content rendered in the center of the overlay */
  children?: React.ReactNode;
  sx?: SxProps<Theme>;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Overlay({
  open,
  onClose,
  variant = "fullscreen",
  color,
  blur,
  children,
  sx,
}: OverlayProps) {
  const theme = useTheme();
  const defaultColor =
    variant === "card"
      ? alpha(theme.palette.common.black, 0.45)
      : alpha(theme.palette.common.black, 0.5);
  const bg = color ?? defaultColor;

  if (variant === "fullscreen") {
    return (
      <Backdrop
        open={open}
        onClick={onClose}
        sx={{
          zIndex: theme.zIndex.modal,
          bgcolor: bg,
          ...(blur ? { backdropFilter: `blur(${blur}px)` } : {}),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...sx,
        }}
      >
        {children}
      </Backdrop>
    );
  }

  // contained / card — renders inside the parent (parent must be position:relative)
  return (
    <Fade in={open}>
      <Box
        onClick={onClose}
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          bgcolor: bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...(blur ? { backdropFilter: `blur(${blur}px)` } : {}),
          borderRadius: "inherit",
          ...sx,
        }}
      >
        {children}
      </Box>
    </Fade>
  );
}
