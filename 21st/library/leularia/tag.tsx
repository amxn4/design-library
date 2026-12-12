"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type TagColor =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "info";

export type TagVariant = "filled" | "outlined" | "soft";
export type TagSize = "small" | "medium";

export interface TagProps {
  label: React.ReactNode;
  color?: TagColor;
  variant?: TagVariant;
  size?: TagSize;
  /** Icon rendered before the label */
  icon?: React.ReactNode;
  /** Render a small colored dot before the label */
  dot?: boolean;
  /** Render an × delete button */
  onDelete?: () => void;
}

// ─── Color tokens ─────────────────────────────────────────────────────────────

const PALETTE: Record<
  TagColor,
  { filled: { bg: string; color: string }; soft: { bg: string; color: string }; dot: string }
> = {
  default:   { filled: { bg: "#616161", color: "#fff" },    soft: { bg: "#f5f5f5",   color: "#424242" }, dot: "#9e9e9e" },
  primary:   { filled: { bg: "#6366f1", color: "#fff" },    soft: { bg: "#eef2ff",   color: "#4338ca" }, dot: "#6366f1" },
  secondary: { filled: { bg: "#8b5cf6", color: "#fff" },    soft: { bg: "#f5f3ff",   color: "#6d28d9" }, dot: "#8b5cf6" },
  success:   { filled: { bg: "#10b981", color: "#fff" },    soft: { bg: "#ecfdf5",   color: "#065f46" }, dot: "#10b981" },
  warning:   { filled: { bg: "#f59e0b", color: "#fff" },    soft: { bg: "#fffbeb",   color: "#92400e" }, dot: "#f59e0b" },
  error:     { filled: { bg: "#ef4444", color: "#fff" },    soft: { bg: "#fef2f2",   color: "#991b1b" }, dot: "#ef4444" },
  info:      { filled: { bg: "#3b82f6", color: "#fff" },    soft: { bg: "#eff6ff",   color: "#1e40af" }, dot: "#3b82f6" },
};

const OUTLINED_BORDER: Record<TagColor, string> = {
  default:   "rgba(0,0,0,0.23)",
  primary:   "#6366f1",
  secondary: "#8b5cf6",
  success:   "#10b981",
  warning:   "#f59e0b",
  error:     "#ef4444",
  info:      "#3b82f6",
};

const OUTLINED_COLOR: Record<TagColor, string> = {
  default:   "#424242",
  primary:   "#4338ca",
  secondary: "#6d28d9",
  success:   "#065f46",
  warning:   "#92400e",
  error:     "#991b1b",
  info:      "#1e40af",
};

// ─── Component ─────────────────────────────────────────────────────────────────

export function Tag({
  label,
  color = "default",
  variant = "soft",
  size = "medium",
  icon,
  dot,
  onDelete,
}: TagProps) {
  const tokens = PALETTE[color];

  const isSmall = size === "small";
  const px = isSmall ? "8px" : "10px";
  const py = isSmall ? "1px" : "3px";
  const fontSize = isSmall ? "0.6875rem" : "0.75rem";
  const iconSize = isSmall ? 12 : 14;
  const dotSize = isSmall ? 6 : 7;

  let bgColor: string;
  let textColor: string;
  let border: string | undefined;

  if (variant === "filled") {
    bgColor = tokens.filled.bg;
    textColor = tokens.filled.color;
  } else if (variant === "outlined") {
    bgColor = "transparent";
    textColor = OUTLINED_COLOR[color];
    border = `1px solid ${OUTLINED_BORDER[color]}`;
  } else {
    bgColor = tokens.soft.bg;
    textColor = tokens.soft.color;
  }

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        px,
        py,
        borderRadius: "999px",
        bgcolor: bgColor,
        color: textColor,
        border,
        fontSize,
        fontWeight: 500,
        lineHeight: 1.5,
        whiteSpace: "nowrap",
        verticalAlign: "middle",
        userSelect: "none",
      }}
    >
      {dot && (
        <Box
          component="span"
          sx={{
            width: dotSize,
            height: dotSize,
            borderRadius: "50%",
            bgcolor: variant === "filled" ? "rgba(255,255,255,0.7)" : tokens.dot,
            flexShrink: 0,
            display: "inline-block",
          }}
        />
      )}
      {icon && (
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            fontSize: iconSize,
            "& svg": { fontSize: `${iconSize}px !important` },
          }}
        >
          {icon}
        </Box>
      )}
      {label}
      {onDelete && (
        <Box
          component="span"
          onClick={(e: React.MouseEvent) => { e.stopPropagation(); onDelete(); }}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            cursor: "pointer",
            opacity: 0.7,
            fontSize: iconSize,
            ml: "2px",
            "&:hover": { opacity: 1 },
            "& svg": { fontSize: `${iconSize}px !important` },
          }}
        >
          <CloseIcon />
        </Box>
      )}
    </Box>
  );
}

Tag.displayName = "Tag";
