"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  Box,
  Paper,
  ButtonBase,
  Typography,
  Popover,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  alpha,
  type SxProps,
  type Theme,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MenuBarItem {
  /** Unique key */
  id: string;
  /** Label shown in the menu bar */
  label: string;
  /** Icon shown left of the label (for top-level items this appears in the bar) */
  icon?: React.ReactNode;
  /** If provided, clicking opens a dropdown with these items */
  items?: MenuBarDropdownItem[];
  /** When no `items`, fires on click */
  onClick?: () => void;
  disabled?: boolean;
}

export interface MenuBarDropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  /** Renders a divider above this item */
  divider?: boolean;
  onClick?: () => void;
}

export interface MenuBarProps {
  items: MenuBarItem[];
  /** Visual density of menu items. @default "comfortable" */
  density?: "compact" | "comfortable";
  /** Elevation of the menu bar container. @default 1 */
  elevation?: number;
  sx?: SxProps<Theme>;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function MenuBar({ items, density = "comfortable", elevation = 1, sx }: MenuBarProps) {
  const theme = useTheme();
  const [openId, setOpenId] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  // Track hover for "connect" behaviour (open next dropdown on hover when one is already open)
  const anyOpen = openId !== null;

  const handleOpen = (id: string, el: HTMLElement) => {
    setOpenId(id);
    setAnchorEl(el);
  };

  const handleClose = () => {
    setOpenId(null);
    setAnchorEl(null);
  };

  const px = density === "compact" ? 1.25 : 1.75;
  const py = density === "compact" ? 0.5 : 0.75;

  const openItem = items.find((it) => it.id === openId);

  return (
    <Paper elevation={elevation} sx={{ display: "inline-flex", ...sx }}>
      <Box
        component="nav"
        role="menubar"
        sx={{ display: "flex", alignItems: "center", minHeight: 40 }}
      >
        {items.map((item) => {
          const isOpen = openId === item.id;
          const hasDropdown = Boolean(item.items?.length);

          return (
            <ButtonBase
              key={item.id}
              role="menuitem"
              aria-haspopup={hasDropdown ? "true" : undefined}
              aria-expanded={isOpen ? "true" : undefined}
              disabled={item.disabled}
              onClick={(e) => {
                if (!hasDropdown) {
                  item.onClick?.();
                  handleClose();
                  return;
                }
                if (isOpen) {
                  handleClose();
                } else {
                  handleOpen(item.id, e.currentTarget as HTMLElement);
                }
              }}
              onMouseEnter={(e) => {
                if (anyOpen && hasDropdown) {
                  handleOpen(item.id, e.currentTarget as HTMLElement);
                }
              }}
              sx={{
                px,
                py,
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                borderRadius: 0.5,
                mx: 0.25,
                color: isOpen ? "primary.main" : "text.primary",
                bgcolor: isOpen ? alpha(theme.palette.primary.main, 0.08) : "transparent",
                "&:hover": {
                  bgcolor: alpha(theme.palette.primary.main, 0.06),
                  color: "primary.main",
                },
                "&:disabled": { opacity: 0.5 },
                transition: "background-color 0.15s, color 0.15s",
              }}
            >
              {item.icon && (
                <Box component="span" sx={{ display: "flex", fontSize: 18 }}>
                  {item.icon}
                </Box>
              )}
              <Typography variant="body2" fontWeight={500} component="span">
                {item.label}
              </Typography>
              {hasDropdown && (
                <KeyboardArrowDownIcon
                  sx={{
                    fontSize: 16,
                    transition: "transform 0.2s",
                    transform: isOpen ? "rotate(-180deg)" : "none",
                  }}
                />
              )}
            </ButtonBase>
          );
        })}
      </Box>

      {/* Shared dropdown Popover */}
      <Popover
        open={Boolean(openId && openItem?.items?.length)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        disableRestoreFocus
        slotProps={{
          paper: {
            elevation: 4,
            sx: { minWidth: 180, mt: 0.5 },
            onMouseLeave: handleClose,
          },
        }}
      >
        <List dense={density === "compact"} disablePadding sx={{ py: 0.5 }}>
          {openItem?.items?.map((drop) => (
            <React.Fragment key={drop.id}>
              {drop.divider && <Divider sx={{ my: 0.5 }} />}
              <ListItemButton
                disabled={drop.disabled}
                onClick={() => {
                  drop.onClick?.();
                  handleClose();
                }}
                sx={{ px: 1.5, py: 0.75 }}
              >
                {drop.icon && (
                  <ListItemIcon sx={{ minWidth: 32, color: "text.secondary" }}>
                    {drop.icon}
                  </ListItemIcon>
                )}
                <ListItemText
                  primary={drop.label}
                  primaryTypographyProps={{ variant: "body2" }}
                />
                {drop.shortcut && (
                  <Typography variant="caption" color="text.disabled" sx={{ ml: 2 }}>
                    {drop.shortcut}
                  </Typography>
                )}
              </ListItemButton>
            </React.Fragment>
          ))}
        </List>
      </Popover>
    </Paper>
  );
}
