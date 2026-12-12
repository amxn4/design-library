"use client";

import * as React from "react";
import MuiDrawer, { type DrawerProps as MuiDrawerProps } from "@mui/material/Drawer";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import Box from "@mui/material/Box";
import { styled, useTheme } from "@mui/material/styles";
import type { SxProps, Theme } from "@mui/material/styles";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type DrawerAnchor = "left" | "right" | "top" | "bottom";
export type DrawerVariant = "temporary" | "persistent" | "permanent";

export interface DrawerProps {
  /** Controls open/visible state */
  open: boolean;
  /** Called when the drawer requests to close */
  onClose?: (event: React.SyntheticEvent | Event, reason?: string) => void;
  /** Called when a swipeable drawer requests to open — required when swipeable=true */
  onOpen?: (event: React.SyntheticEvent | Event) => void;

  /** Which edge the drawer slides from. Default: "left" */
  anchor?: DrawerAnchor;
  /** Mounting/positioning variant. Default: "temporary" */
  variant?: DrawerVariant;

  /** Paper width for left/right anchors. Default: 280 */
  width?: number | string;
  /** Paper height for top/bottom anchors. Default: "auto" */
  height?: number | string;

  /** Expand to cover the full viewport */
  fullScreen?: boolean;

  /** Use SwipeableDrawer for touch open/close */
  swipeable?: boolean;
  /** Show a puller handle inside the paper (visual affordance for swipe) */
  swipeEdge?: boolean;
  /** Width (px) of the invisible swipe-to-open zone at the screen edge. Default: 20 */
  swipeAreaWidth?: number;
  /** Disable swipe-from-edge-to-open gesture */
  disableSwipeToOpen?: boolean;

  /** Keep the drawer mounted in the DOM even when closed */
  keepMounted?: boolean;

  /**
   * Collapsed state for the mini variant.
   * When true the drawer narrows to miniWidth (icon-only mode).
   * Best combined with variant="permanent".
   */
  collapsed?: boolean;
  /** Width when collapsed. Default: 56 */
  miniWidth?: number;

  /** Sticky header rendered inside the paper, above children */
  header?: React.ReactNode;
  /** Sticky footer rendered inside the paper, below children */
  footer?: React.ReactNode;
  /** Drawer body content */
  children?: React.ReactNode;

  sx?: SxProps<Theme>;
  PaperProps?: MuiDrawerProps["PaperProps"];
  ModalProps?: MuiDrawerProps["ModalProps"];
  elevation?: number;
  hideBackdrop?: boolean;
}

// ─── Styled helpers ────────────────────────────────────────────────────────────

const Puller = styled(Box)(({ theme }) => ({
  width: 32,
  height: 4,
  backgroundColor:
    theme.palette.mode === "light"
      ? theme.palette.grey[300]
      : theme.palette.grey[700],
  borderRadius: 2,
  position: "absolute",
  top: 10,
  left: "calc(50% - 16px)",
}));

// ─── Component ─────────────────────────────────────────────────────────────────

export function Drawer({
  open,
  onClose,
  onOpen,
  anchor = "left",
  variant = "temporary",
  width = 280,
  height = "auto",
  fullScreen = false,
  swipeable = false,
  swipeEdge = false,
  swipeAreaWidth = 20,
  disableSwipeToOpen = false,
  keepMounted = false,
  collapsed = false,
  miniWidth = 56,
  header,
  footer,
  children,
  sx,
  PaperProps,
  ModalProps,
  elevation,
  hideBackdrop = false,
}: DrawerProps) {
  const theme = useTheme();
  const isHorizontal = anchor === "left" || anchor === "right";

  // ── Paper size ──────────────────────────────────────────────────────────────
  const paperWidth = fullScreen
    ? "100vw"
    : isHorizontal
    ? collapsed
      ? miniWidth
      : width
    : undefined;

  const paperHeight = fullScreen
    ? "100vh"
    : !isHorizontal
    ? height
    : undefined;

  const paperSx: SxProps<Theme> = {
    ...(paperWidth !== undefined && {
      width: paperWidth,
      overflowX: "hidden",
      transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: collapsed
          ? theme.transitions.duration.leavingScreen
          : theme.transitions.duration.enteringScreen,
      }),
    }),
    ...(paperHeight !== undefined && {
      height: paperHeight,
    }),
    display: "flex",
    flexDirection: "column",
    ...(PaperProps?.sx as object),
  };

  // ── Shared drawer props ──────────────────────────────────────────────────────
  const sharedProps = {
    anchor,
    variant,
    open,
    elevation,
    hideBackdrop,
    sx,
    PaperProps: {
      ...PaperProps,
      sx: paperSx,
    },
    ModalProps: {
      keepMounted,
      ...ModalProps,
    },
  };

  // ── Inner content ────────────────────────────────────────────────────────────
  const content = (
    <>
      {/* Puller for swipe-edge drawers */}
      {swipeEdge && isHorizontal && (
        <Box sx={{ position: "relative", height: 24, flexShrink: 0 }}>
          <Puller />
        </Box>
      )}
      {swipeEdge && !isHorizontal && (
        <Box
          sx={{
            position: "relative",
            width: 24,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Box
            sx={{
              width: 4,
              height: 32,
              bgcolor:
                theme.palette.mode === "light"
                  ? "grey.300"
                  : "grey.700",
              borderRadius: 2,
            }}
          />
        </Box>
      )}

      {/* Header slot */}
      {header && (
        <Box sx={{ flexShrink: 0 }}>
          {header}
        </Box>
      )}

      {/* Scrollable body */}
      <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        {children}
      </Box>

      {/* Footer slot */}
      {footer && (
        <Box sx={{ flexShrink: 0 }}>
          {footer}
        </Box>
      )}
    </>
  );

  // ── Swipeable ────────────────────────────────────────────────────────────────
  if (swipeable) {
    return (
      <SwipeableDrawer
        {...sharedProps}
        onClose={(onClose as React.ReactEventHandler<{}>) ?? (() => {})}
        onOpen={(onOpen as React.ReactEventHandler<{}>) ?? (() => {})}
        disableSwipeToOpen={disableSwipeToOpen}
        swipeAreaWidth={swipeAreaWidth}
      >
        {content}
      </SwipeableDrawer>
    );
  }

  // ── Regular ──────────────────────────────────────────────────────────────────
  return (
    <MuiDrawer
      {...sharedProps}
      onClose={onClose}
    >
      {content}
    </MuiDrawer>
  );
}

Drawer.displayName = "Drawer";
