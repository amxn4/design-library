"use client";

import * as React from "react";
import MuiBadge, { type BadgeProps as MuiBadgeProps } from "@mui/material/Badge";
import { styled, keyframes } from "@mui/material/styles";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type BadgeStatus = "online" | "offline" | "busy" | "away";

export interface BadgeProps extends MuiBadgeProps {
  /**
   * When provided, renders as a colored status dot (ignores `badgeContent`).
   * Adds a pulse animation for "online".
   */
  status?: BadgeStatus;
  /** Pulse the badge dot (default: true when status="online") */
  pulse?: boolean;
}

// ─── Status colors ─────────────────────────────────────────────────────────────

const STATUS_COLOR: Record<BadgeStatus, string> = {
  online: "#44b700",
  busy: "#d32f2f",
  away: "#ed6c02",
  offline: "#9e9e9e",
};

const pulseAnim = keyframes`
  0%   { transform: scale(1);   opacity: 1; }
  50%  { transform: scale(1.6); opacity: 0.4; }
  100% { transform: scale(1);   opacity: 1; }
`;

interface StatusBadgeOwnerState {
  statusColor: string;
  pulse: boolean;
}

const StatusBadge = styled(MuiBadge, {
  shouldForwardProp: (p) => p !== "statusColor" && p !== "pulse",
})<{ statusColor: string; pulse: boolean }>(({ statusColor, pulse }) => ({
  "& .MuiBadge-badge": {
    backgroundColor: statusColor,
    color: statusColor,
    boxShadow: "0 0 0 2px #fff",
    width: 10,
    height: 10,
    borderRadius: "50%",
    minWidth: "unset",
    padding: 0,
    ...(pulse && {
      "&::after": {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        animation: `${pulseAnim} 1.4s ease-in-out infinite`,
        border: `1px solid ${statusColor}`,
        content: '""',
      },
    }),
  },
}));

// ─── Component ─────────────────────────────────────────────────────────────────

export function Badge({ status, pulse, children, ...props }: BadgeProps) {
  if (status) {
    const shouldPulse = pulse !== undefined ? pulse : status === "online";
    return (
      <StatusBadge
        overlap="circular"
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        variant="dot"
        statusColor={STATUS_COLOR[status]}
        pulse={shouldPulse}
        {...props}
      >
        {children}
      </StatusBadge>
    );
  }

  return <MuiBadge {...props}>{children}</MuiBadge>;
}

Badge.displayName = "Badge";
