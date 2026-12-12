"use client";

import React from "react";
import {
  Box,
  CircularProgress as MuiCircularProgress,
  LinearProgress as MuiLinearProgress,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProgressColor =
  | "primary"
  | "secondary"
  | "error"
  | "info"
  | "success"
  | "warning"
  | "inherit";

// ── Linear ───────────────────────────────────────────────────────────────────

export type LinearProgressMode = "indeterminate" | "determinate" | "buffer" | "query";

export interface LinearProgressProps {
  /** @default "indeterminate" */
  mode?: LinearProgressMode;
  /** Progress value 0–100 (used when mode is determinate / buffer) */
  value?: number;
  /** Buffer value 0–100 (used when mode is buffer) */
  valueBuffer?: number;
  /** Show the percentage label to the right of the bar */
  showLabel?: boolean;
  /** @default "primary" */
  color?: ProgressColor;
  /** Border-radius of the track. @default 4 */
  radius?: number | string;
  sx?: SxProps<Theme>;
}

export function LinearProgress({
  mode = "indeterminate",
  value,
  valueBuffer,
  showLabel = false,
  color = "primary",
  radius = 4,
  sx,
}: LinearProgressProps) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: "100%", ...sx }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <MuiLinearProgress
          variant={
            mode === "indeterminate"
              ? "indeterminate"
              : mode === "determinate"
              ? "determinate"
              : mode === "buffer"
              ? "buffer"
              : "query"
          }
          value={value}
          valueBuffer={valueBuffer}
          color={color === "inherit" ? undefined : color}
          sx={{ borderRadius: radius, height: 6 }}
        />
      </Box>
      {showLabel && mode === "determinate" && value != null && (
        <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0, minWidth: 36 }}>
          {Math.round(value)}%
        </Typography>
      )}
    </Box>
  );
}

// ── Circular ─────────────────────────────────────────────────────────────────

export type CircularProgressMode = "indeterminate" | "determinate";

export interface CircularProgressProps {
  /** @default "indeterminate" */
  mode?: CircularProgressMode;
  /** Progress value 0–100 (used when mode is determinate) */
  value?: number;
  /** Show percentage label in the center */
  showLabel?: boolean;
  /** @default 40 */
  size?: number | string;
  /** Stroke width. @default 3.6 */
  thickness?: number;
  /** @default "primary" */
  color?: ProgressColor;
  sx?: SxProps<Theme>;
}

export function CircularProgress({
  mode = "indeterminate",
  value,
  showLabel = false,
  size = 40,
  thickness = 3.6,
  color = "primary",
  sx,
}: CircularProgressProps) {
  return (
    <Box sx={{ position: "relative", display: "inline-flex", ...sx }}>
      <MuiCircularProgress
        variant={mode === "determinate" ? "determinate" : "indeterminate"}
        value={value}
        size={size}
        thickness={thickness}
        color={color === "inherit" ? undefined : color}
      />
      {showLabel && mode === "determinate" && value != null && (
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography
            variant="caption"
            component="div"
            color="text.secondary"
            fontWeight={700}
            sx={{ fontSize: typeof size === "number" ? size * 0.22 : "0.7rem" }}
          >
            {Math.round(value)}%
          </Typography>
        </Box>
      )}
    </Box>
  );
}
