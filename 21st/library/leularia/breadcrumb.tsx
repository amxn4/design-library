"use client";

import * as React from "react";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import MuiLink from "@mui/material/Link";
import MuiTypography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface BreadcrumbItem {
  /** Text label for this crumb */
  label?: React.ReactNode;
  /** Icon shown before the label */
  icon?: React.ReactNode;
  /** When provided renders the crumb as a link */
  href?: string;
  onClick?: React.MouseEventHandler;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /**
   * Separator between crumbs.
   * Accepts a string (`"/"`, `"·"`) or a ReactNode (icon).
   * Defaults to `">"` (MUI default chevron).
   */
  separator?: React.ReactNode;
  /** Collapse crumbs beyond this count, showing "…". 0 = no limit. */
  maxItems?: number;
  /**
   * Wrap the breadcrumb in a rounded outlined pill.
   */
  outlined?: boolean;
  size?: "small" | "medium";
  sx?: SxProps<Theme>;
}

// ─── Crumb ─────────────────────────────────────────────────────────────────────

function Crumb({
  item,
  isLast,
  size,
}: {
  item: BreadcrumbItem;
  isLast: boolean;
  size: "small" | "medium";
}) {
  const fontSize = size === "small" ? "0.8125rem" : "0.875rem";

  const inner = (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
    >
      {item.icon && (
        <Box
          component="span"
          sx={{ display: "flex", alignItems: "center", fontSize: size === "small" ? 16 : 18 }}
        >
          {item.icon}
        </Box>
      )}
      {item.label}
    </Box>
  );

  if (isLast) {
    return (
      <MuiTypography
        component="span"
        sx={{ fontSize, fontWeight: 600, color: "text.primary", display: "inline-flex", alignItems: "center" }}
      >
        {inner}
      </MuiTypography>
    );
  }

  if (item.href || item.onClick) {
    return (
      <MuiLink
        href={item.href}
        onClick={item.onClick}
        underline="hover"
        color="text.secondary"
        sx={{ fontSize, display: "inline-flex", alignItems: "center" }}
      >
        {inner}
      </MuiLink>
    );
  }

  return (
    <MuiTypography
      component="span"
      color="text.secondary"
      sx={{ fontSize, display: "inline-flex", alignItems: "center" }}
    >
      {inner}
    </MuiTypography>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function Breadcrumb({
  items,
  separator,
  maxItems = 0,
  outlined = false,
  size = "medium",
  sx,
}: BreadcrumbProps) {
  const crumbs = (
    <MuiBreadcrumbs
      separator={separator}
      maxItems={maxItems > 0 ? maxItems : undefined}
      sx={{
        "& .MuiBreadcrumbs-ol": { flexWrap: "nowrap", alignItems: "center" },
        "& .MuiBreadcrumbs-separator": { mx: 0.75 },
        ...(!outlined ? sx : undefined),
      }}
    >
      {items.map((item, i) => (
        <Crumb key={i} item={item} isLast={i === items.length - 1} size={size} />
      ))}
    </MuiBreadcrumbs>
  );

  if (outlined) {
    return (
      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "999px",
          px: 2,
          py: 0.75,
          ...sx,
        }}
      >
        {crumbs}
      </Box>
    );
  }

  return crumbs;
}

Breadcrumb.displayName = "Breadcrumb";
