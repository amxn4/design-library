"use client";

import React from "react";
import {
  BottomNavigation as MuiBottomNavigation,
  BottomNavigationAction,
  Badge,
  Paper,
  type SxProps,
  type Theme,
} from "@mui/material";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BottomNavItem {
  /** Unique key / value for this tab */
  value: string;
  /** Label shown below the icon */
  label: string;
  /** Icon element */
  icon: React.ReactNode;
  disabled?: boolean;
  /** Badge content (number or string). Omit to hide the badge. */
  badge?: number | string;
}

export interface BottomNavigationProps {
  items: BottomNavItem[];
  /** Controlled selected value */
  value?: string;
  onChange?: (value: string) => void;
  /** Always show labels, even when not selected. @default true */
  showLabels?: boolean;
  /** Paper elevation for the container. @default 3 */
  elevation?: number;
  sx?: SxProps<Theme>;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function BottomNavigation({
  items,
  value,
  onChange,
  showLabels = true,
  elevation = 3,
  sx,
}: BottomNavigationProps) {
  return (
    <Paper elevation={elevation} sx={{ overflow: "hidden", ...sx }}>
      <MuiBottomNavigation
        showLabels={showLabels}
        value={value}
        onChange={(_, newVal) => onChange?.(newVal)}
      >
        {items.map((item) => (
          <BottomNavigationAction
            key={item.value}
            label={item.label}
            value={item.value}
            disabled={item.disabled}
            icon={
              item.badge != null ? (
                <Badge badgeContent={item.badge} color="error">
                  {item.icon}
                </Badge>
              ) : (
                item.icon
              )
            }
          />
        ))}
      </MuiBottomNavigation>
    </Paper>
  );
}
