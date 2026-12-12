"use client";

import * as React from "react";
import MuiAvatar, { type AvatarProps as MuiAvatarProps } from "@mui/material/Avatar";
import MuiAvatarGroup, { type AvatarGroupProps as MuiAvatarGroupProps } from "@mui/material/AvatarGroup";
import Badge, { type BadgeProps } from "@mui/material/Badge";
import { styled } from "@mui/material/styles";

// ─── Status badge ──────────────────────────────────────────────────────────────

export type AvatarStatus = "online" | "offline" | "busy" | "away";

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: "#44b700",
  offline: "#bdbdbd",
  busy: "#f44336",
  away: "#ff9800",
};

const StyledBadge = styled(Badge)<{ ownerState: { status: AvatarStatus } }>(
  ({ ownerState }) => ({
    "& .MuiBadge-badge": {
      backgroundColor: STATUS_COLOR[ownerState.status],
      color: STATUS_COLOR[ownerState.status],
      "&::after": {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        animation: ownerState.status === "online" ? "ripple 1.2s infinite ease-in-out" : "none",
        border: "1px solid currentColor",
        content: '""',
      },
    },
    "@keyframes ripple": {
      "0%": { transform: "scale(.8)", opacity: 1 },
      "100%": { transform: "scale(2.4)", opacity: 0 },
    },
  })
);

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AvatarProps extends MuiAvatarProps {
  /** Show a colored status indicator dot */
  status?: AvatarStatus;
  /** Convenience: derive initials from a full name */
  name?: string;
  badgeProps?: Omit<BadgeProps, "children">;
}

export interface AvatarGroupProps extends MuiAvatarGroupProps {
  avatars: AvatarProps[];
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

// ─── Avatar ────────────────────────────────────────────────────────────────────

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  function Avatar({ status, name, children, badgeProps, ...props }, ref) {
    const content = children ?? (name ? getInitials(name) : undefined);

    const avatar = (
      <MuiAvatar ref={ref} {...props}>
        {content}
      </MuiAvatar>
    );

    if (status) {
      return (
        <StyledBadge
          overlap="circular"
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          variant="dot"
          ownerState={{ status }}
          {...badgeProps}
        >
          {avatar}
        </StyledBadge>
      );
    }

    return avatar;
  }
);

Avatar.displayName = "Avatar";

// ─── AvatarGroup ───────────────────────────────────────────────────────────────

export function AvatarGroup({ avatars, ...props }: AvatarGroupProps) {
  return (
    <MuiAvatarGroup {...props}>
      {avatars.map((avatarProps, i) => (
        <Avatar key={i} {...avatarProps} />
      ))}
    </MuiAvatarGroup>
  );
}

AvatarGroup.displayName = "AvatarGroup";
