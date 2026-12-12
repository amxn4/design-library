"use client";

import * as React from "react";
import MuiTabs, { type TabsProps as MuiTabsProps } from "@mui/material/Tabs";
import MuiTab, { type TabProps as MuiTabProps } from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import type { SxProps, Theme } from "@mui/material/styles";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface TabItem {
  label: React.ReactNode;
  value?: string | number;
  icon?: React.ReactElement;
  iconPosition?: "start" | "end" | "top" | "bottom";
  disabled?: boolean;
  tabProps?: Omit<MuiTabProps, "label" | "value" | "icon" | "disabled">;
}

/**
 * Visual style preset for the tab strip.
 *
 * - `"underline"` — default MUI indicator line beneath the active tab
 * - `"pills"`     — active tab gets a filled rounded-pill background; no underline
 * - `"contained"` — all tabs share a filled container; active tab has a solid fill
 * - `"segment"`   — iOS-style segmented control: grey container, white active pill
 */
export type TabsVisualVariant = "underline" | "pills" | "contained" | "segment";

/**
 * Horizontal alignment of the tab strip (ignored for `orientation="vertical"`).
 *
 * - `"left"`   — tabs are left-aligned (default)
 * - `"center"` — tabs are horizontally centred (same as `centered` prop)
 * - `"right"`  — tabs are pushed to the right edge
 */
export type TabsAlign = "left" | "center" | "right";

export interface TabsProps {
  items: TabItem[];
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string | number) => void;
  orientation?: "horizontal" | "vertical";

  /** MUI scrolling/fullWidth layout variant. Default: "standard" */
  variant?: "standard" | "scrollable" | "fullWidth";
  scrollButtons?: "auto" | false;
  /** Always show scroll buttons even on mobile / small containers */
  allowScrollButtonsMobile?: boolean;
  centered?: boolean;

  /** Horizontal alignment of the tab strip. Default: "left" */
  align?: TabsAlign;

  /** Visual style preset. Default: "underline" */
  tabVariant?: TabsVisualVariant;

  indicatorColor?: "primary" | "secondary";
  textColor?: "primary" | "secondary" | "inherit";

  /** Render content for the selected tab (keyed by value/index) */
  panels?: Record<string | number, React.ReactNode>;

  /**
   * Extra items shown in a "more ▾" overflow dropdown appended after the
   * visible tabs. Selecting a menu item fires `onChange` normally.
   */
  overflowItems?: TabItem[];
  /** Label for the overflow trigger. Default: "more" */
  moreLabel?: React.ReactNode;

  tabsProps?: Omit<MuiTabsProps, "value" | "onChange" | "orientation" | "variant">;
  /** Extra sx passed to the tabs container */
  sx?: SxProps<Theme>;
}

// ─── Visual variant style maps ──────────────────────────────────────────────────

function buildTabsSx(
  tabVariant: TabsVisualVariant,
  align: TabsAlign,
  indicatorColor: string
): SxProps<Theme> {
  const alignSx: SxProps<Theme> =
    align === "right"
      ? { "& .MuiTabs-flexContainer": { justifyContent: "flex-end" } }
      : align === "center"
      ? { "& .MuiTabs-flexContainer": { justifyContent: "center" } }
      : {};

  switch (tabVariant) {
    case "pills":
      return {
        ...alignSx,
        minHeight: 40,
        "& .MuiTabs-indicator": { display: "none" },
        "& .MuiTab-root": {
          borderRadius: "20px",
          minHeight: 36,
          textTransform: "none",
          fontWeight: 500,
          transition: "background-color 0.2s",
          "&:hover": { bgcolor: "action.hover" },
        },
        "& .MuiTab-root.Mui-selected": {
          bgcolor: `${indicatorColor}.main`,
          color: `${indicatorColor}.contrastText`,
        },
      };

    case "contained":
      return {
        ...alignSx,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        overflow: "hidden",
        minHeight: 40,
        "& .MuiTabs-indicator": { display: "none" },
        "& .MuiTabs-flexContainer": {
          ...(align === "right" ? { justifyContent: "flex-end" } : {}),
          ...(align === "center" ? { justifyContent: "center" } : {}),
        },
        "& .MuiTab-root": {
          textTransform: "none",
          fontWeight: 500,
          minHeight: 40,
          borderRight: "1px solid",
          borderColor: "divider",
          "&:last-child": { borderRight: "none" },
          "&:hover": { bgcolor: "action.hover" },
        },
        "& .MuiTab-root.Mui-selected": {
          bgcolor: `${indicatorColor}.main`,
          color: `${indicatorColor}.contrastText`,
        },
      };

    case "segment":
      return {
        ...alignSx,
        bgcolor: "action.selected",
        borderRadius: 2,
        p: 0.5,
        minHeight: 40,
        "& .MuiTabs-indicator": {
          height: "100%",
          borderRadius: 1.5,
          bgcolor: "background.paper",
          boxShadow: 1,
          zIndex: 0,
        },
        "& .MuiTab-root": {
          textTransform: "none",
          fontWeight: 500,
          minHeight: 34,
          zIndex: 1,
          borderRadius: 1.5,
          "&:hover": { bgcolor: "action.hover" },
        },
        "& .MuiTab-root.Mui-selected": {
          color: "text.primary",
        },
      };

    default: // "underline"
      return alignSx;
  }
}

// ─── Tab Panel ─────────────────────────────────────────────────────────────────

function TabPanel({ children, active }: { children: React.ReactNode; active: boolean }) {
  return (
    <Box role="tabpanel" hidden={!active} sx={{ p: 2, flex: 1 }}>
      {active && children}
    </Box>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function Tabs({
  items,
  value: valueProp,
  defaultValue,
  onChange,
  orientation = "horizontal",
  variant = "standard",
  scrollButtons = "auto",
  allowScrollButtonsMobile = false,
  centered = false,
  align = "left",
  tabVariant = "underline",
  indicatorColor = "primary",
  textColor = "primary",
  panels,
  overflowItems,
  moreLabel = "more",
  tabsProps,
  sx,
}: TabsProps) {
  const resolvedDefault = defaultValue ?? items[0]?.value ?? 0;
  const [internal, setInternal] = React.useState<string | number>(resolvedDefault);
  const controlled = valueProp !== undefined;
  const active = controlled ? valueProp : internal;

  // "more" dropdown state
  const [moreAnchor, setMoreAnchor] = React.useState<null | HTMLElement>(null);
  const moreOpen = Boolean(moreAnchor);

  const handleChange = (_: React.SyntheticEvent, newValue: string | number) => {
    if (!controlled) setInternal(newValue);
    onChange?.(newValue);
  };

  const handleMoreClose = () => setMoreAnchor(null);

  const handleOverflowSelect = (val: string | number) => {
    handleMoreClose();
    if (!controlled) setInternal(val);
    onChange?.(val);
  };

  // Resolved centering: prop wins, align="center" also triggers it
  const resolvedCentered = (centered || align === "center") && orientation === "horizontal";

  // Build variant + align sx
  const variantSx = buildTabsSx(tabVariant, align, indicatorColor);

  const tabsEl = (
    <MuiTabs
      {...tabsProps}
      value={active}
      onChange={handleChange}
      orientation={orientation}
      variant={variant}
      scrollButtons={scrollButtons}
      allowScrollButtonsMobile={allowScrollButtonsMobile}
      centered={resolvedCentered}
      indicatorColor={indicatorColor}
      textColor={textColor}
      sx={{ ...variantSx, ...(sx as object) }}
    >
      {items.map((item, i) => {
        const val = item.value ?? i;
        return (
          <MuiTab
            key={val}
            label={item.label}
            value={val}
            icon={item.icon}
            iconPosition={item.iconPosition ?? (item.icon ? "start" : undefined)}
            disabled={item.disabled}
            {...item.tabProps}
          />
        );
      })}
    </MuiTabs>
  );

  // ── "more" overflow dropdown ───────────────────────────────────────────────
  // Determines if the active value belongs to an overflow item (used to
  // visually highlight the "more" trigger when an overflow tab is active).
  const activeIsOverflow = overflowItems?.some(
    (item, i) => (item.value ?? `__overflow_${i}`) === active
  );

  const tabsWithMore = overflowItems ? (
    <Box sx={{ display: "flex", alignItems: "flex-end" }}>
      {tabsEl}

      {/* "more ▾" trigger — styled to look like a sibling tab */}
      <Box
        component="button"
        onClick={(e: React.MouseEvent<HTMLElement>) => setMoreAnchor(e.currentTarget)}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.25,
          px: 2,
          py: 1.5,
          border: "none",
          bgcolor: "transparent",
          cursor: "pointer",
          fontFamily: "inherit",
          fontSize: "0.875rem",
          fontWeight: activeIsOverflow ? 700 : 500,
          color: activeIsOverflow ? `${indicatorColor}.main` : "inherit",
          opacity: activeIsOverflow ? 1 : 0.7,
          transition: "opacity 0.15s",
          "&:hover": { opacity: 1 },
          position: "relative",
          // Draw an indicator line when an overflow item is active
          ...(activeIsOverflow && {
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: 0,
              left: 8,
              right: 8,
              height: 2,
              bgcolor: `${indicatorColor}.main`,
              borderRadius: "1px 1px 0 0",
            },
          }),
        }}
        aria-haspopup="true"
        aria-expanded={moreOpen}
      >
        {moreLabel}
        <ArrowDropDownIcon
          sx={{
            fontSize: 18,
            transition: "transform 0.2s",
            transform: moreOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </Box>

      <Menu
        anchorEl={moreAnchor}
        open={moreOpen}
        onClose={handleMoreClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{ sx: { minWidth: 160, mt: 0.5 } }}
      >
        {overflowItems.map((item, i) => {
          const val = item.value ?? `__overflow_${i}`;
          return (
            <MenuItem
              key={val}
              selected={active === val}
              disabled={item.disabled}
              onClick={() => handleOverflowSelect(val)}
              sx={{ gap: 1 }}
            >
              {item.icon && (
                <Box sx={{ display: "flex", color: "text.secondary" }}>{item.icon}</Box>
              )}
              {item.label}
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  ) : tabsEl;

  // ── Panels layout ─────────────────────────────────────────────────────────
  if (!panels) return tabsWithMore;

  const allItems = overflowItems ? [...items, ...(overflowItems ?? [])] : items;

  if (orientation === "vertical") {
    return (
      <Box sx={{ display: "flex", width: "100%" }}>
        <Box sx={{ borderRight: 1, borderColor: "divider", minWidth: 160 }}>
          {tabsEl}
        </Box>
        {allItems.map((item, i) => {
          const val = item.value ?? i;
          return (
            <TabPanel key={val} active={active === val}>
              {panels[val]}
            </TabPanel>
          );
        })}
      </Box>
    );
  }

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>{tabsWithMore}</Box>
      {allItems.map((item, i) => {
        const val = item.value ?? i;
        return (
          <TabPanel key={val} active={active === val}>
            {panels[val]}
          </TabPanel>
        );
      })}
    </Box>
  );
}

Tabs.displayName = "Tabs";
