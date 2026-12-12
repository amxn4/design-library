"use client";

import * as React from "react";
import MuiFab, { type FabProps as MuiFabProps } from "@mui/material/Fab";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface FabProps extends MuiFabProps {
  /** Icon for the button */
  icon?: React.ReactNode;
  /** When provided renders an extended FAB with this text beside the icon */
  label?: string;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const Fab = React.forwardRef<HTMLButtonElement, FabProps>(
  function Fab({ icon, label, children, ...props }, ref) {
    const isExtended = !!label;

    return (
      <MuiFab
        ref={ref}
        variant={isExtended ? "extended" : "circular"}
        {...props}
      >
        {icon && (
          <span
            style={{
              display: "flex",
              alignItems: "center",
              marginRight: isExtended ? 8 : 0,
            }}
          >
            {icon}
          </span>
        )}
        {label ?? children}
      </MuiFab>
    );
  }
);

Fab.displayName = "Fab";
