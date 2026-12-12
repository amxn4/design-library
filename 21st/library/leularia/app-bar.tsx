"use client";

import * as React from "react";
import MuiAppBar, {
  type AppBarProps as MuiAppBarProps,
} from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Slide from "@mui/material/Slide";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import type { SxProps, Theme } from "@mui/material/styles";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type AppBarPosition = "fixed" | "sticky" | "static" | "absolute" | "relative";
export type AppBarColor =
  | "default"
  | "primary"
  | "secondary"
  | "transparent"
  | "inherit"
  | "error"
  | "info"
  | "success"
  | "warning";

export interface AppBarProps {
  // ── Slots ──────────────────────────────────────────────────────────────────
  /** Brand logo or icon at the start of the toolbar */
  logo?: React.ReactNode;
  /** Title text or node */
  title?: React.ReactNode;
  /** Action buttons / icons at the end of the toolbar */
  actions?: React.ReactNode;
  /**
   * Search field slot. When provided a search input is rendered between
   * the title and actions, expanding to fill available space.
   */
  search?: React.ReactNode;
  /**
   * Tabs slot. When provided a second, denser toolbar row is appended
   * directly below the main toolbar row.
   */
  tabs?: React.ReactNode;
  /**
   * Free-form children. When provided the default slot layout (logo /
   * title / search / actions) is replaced entirely by `children` inside
   * the toolbar.
   */
  children?: React.ReactNode;

  // ── Positioning & colour ───────────────────────────────────────────────────
  /** MUI position. Default: "fixed" */
  position?: AppBarPosition;
  /** Background / colour variant. Default: "primary" */
  color?: AppBarColor;
  /** Shadow depth (0–24). Default: 2 */
  elevation?: number;

  // ── Layout flags ───────────────────────────────────────────────────────────
  /** Use the compact/dense toolbar height. Default: false */
  dense?: boolean;
  /** Horizontally centre the title in the toolbar. Default: false */
  centerTitle?: boolean;
  /**
   * Anchor the bar to the bottom of the viewport instead of the top.
   * Automatically sets position="fixed". Default: false
   */
  bottom?: boolean;

  // ── Scroll behaviours ──────────────────────────────────────────────────────
  /** Slide the bar off-screen when the user scrolls down. Default: false */
  hideOnScroll?: boolean;
  /** Add elevation shadow when the page is scrolled (flat when at top). Default: false */
  elevateOnScroll?: boolean;
  /**
   * DOM node or `window` to watch for scroll events.
   * Defaults to `window`.
   */
  scrollTarget?: Node | Window;

  sx?: SxProps<Theme>;
  /** Props forwarded to the inner MUI Toolbar */
  ToolbarProps?: React.ComponentPropsWithoutRef<typeof Toolbar>;
  /** Props forwarded to the root MUI AppBar */
  AppBarProps?: Omit<MuiAppBarProps, "color" | "position" | "elevation" | "sx">;
}

// ─── Internal helpers ───────────────────────────────────────────────────────────

function ElevationTrigger({
  children,
  target,
  baseElevation,
}: {
  children: (elevation: number) => React.ReactElement;
  target?: Node | Window;
  baseElevation: number;
}) {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
    target: target ?? (typeof window !== "undefined" ? window : undefined),
  });
  return children(trigger ? Math.max(baseElevation, 4) : 0);
}

function HideOnScrollWrapper({
  children,
  target,
}: {
  children: React.ReactElement;
  target?: Node | Window;
}) {
  const trigger = useScrollTrigger({
    target: target ?? (typeof window !== "undefined" ? window : undefined),
  });
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function AppBar({
  logo,
  title,
  actions,
  search,
  tabs,
  children,
  position = "fixed",
  color = "primary",
  elevation = 2,
  dense = false,
  centerTitle = false,
  bottom = false,
  hideOnScroll = false,
  elevateOnScroll = false,
  scrollTarget,
  sx,
  ToolbarProps,
  AppBarProps: appBarPassthrough,
}: AppBarProps) {
  // ── Resolve position & sx for "bottom" mode ────────────────────────────────
  const resolvedPosition: AppBarPosition = bottom ? "fixed" : position;
  const resolvedSx: SxProps<Theme> = bottom
    ? { top: "auto", bottom: 0, ...((sx as object) ?? {}) }
    : (sx ?? {});

  // ── Build toolbar content ──────────────────────────────────────────────────
  const toolbarContent = children ? (
    children
  ) : centerTitle ? (
    // Center-title layout: logo | [spacer] | title | [spacer] | actions
    <>
      {logo && <Box sx={{ mr: 1, display: "flex", alignItems: "center" }}>{logo}</Box>}
      <Box sx={{ flexGrow: 1 }} />
      {title && (
        <Box sx={{ display: "flex", alignItems: "center" }}>
          {typeof title === "string" ? (
            <Box component="span" sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
              {title}
            </Box>
          ) : (
            title
          )}
        </Box>
      )}
      <Box sx={{ flexGrow: 1 }} />
      {actions && <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>{actions}</Box>}
    </>
  ) : search ? (
    // Search layout: logo | title | [search grows] | actions
    <>
      {logo && <Box sx={{ mr: 1.5, display: "flex", alignItems: "center" }}>{logo}</Box>}
      {title && (
        <Box sx={{ mr: 2, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
          {typeof title === "string" ? (
            <Box component="span" sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
              {title}
            </Box>
          ) : (
            title
          )}
        </Box>
      )}
      <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>{search}</Box>
      {actions && (
        <Box sx={{ ml: 1, display: "flex", alignItems: "center", gap: 0.5 }}>{actions}</Box>
      )}
    </>
  ) : (
    // Standard layout: logo | title [grows] | actions
    <>
      {logo && <Box sx={{ mr: 1.5, display: "flex", alignItems: "center" }}>{logo}</Box>}
      {title && (
        <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
          {typeof title === "string" ? (
            <Box component="span" sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
              {title}
            </Box>
          ) : (
            title
          )}
        </Box>
      )}
      {!title && <Box sx={{ flexGrow: 1 }} />}
      {actions && <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>{actions}</Box>}
    </>
  );

  // ── Build the bar element ──────────────────────────────────────────────────
  const buildBar = (elev: number) => (
    <MuiAppBar
      {...appBarPassthrough}
      position={resolvedPosition}
      color={color}
      elevation={elev}
      sx={resolvedSx}
    >
      <Toolbar variant={dense ? "dense" : "regular"} {...ToolbarProps}>
        {toolbarContent}
      </Toolbar>
      {tabs && (
        <Toolbar
          variant="dense"
          disableGutters
          sx={{ minHeight: 0, px: 0 }}
        >
          {tabs}
        </Toolbar>
      )}
    </MuiAppBar>
  );

  // ── Apply scroll behaviours ────────────────────────────────────────────────
  if (hideOnScroll) {
    return (
      <HideOnScrollWrapper target={scrollTarget}>
        {buildBar(elevation)}
      </HideOnScrollWrapper>
    );
  }

  if (elevateOnScroll) {
    return (
      <ElevationTrigger target={scrollTarget} baseElevation={elevation}>
        {(elev) => buildBar(elev)}
      </ElevationTrigger>
    );
  }

  return buildBar(elevation);
}

AppBar.displayName = "AppBar";
