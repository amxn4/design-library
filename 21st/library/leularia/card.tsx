"use client";

import React from "react";
import {
  Card as MuiCard,
  CardActionArea,
  CardContent,
  CardMedia,
  CardHeader,
  CardActions,
  Avatar,
  type SxProps,
  type Theme,
} from "@mui/material";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CardElevation = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24;

export interface CardProps {
  // ─── Layout helpers ────────────────────────────────────────────────────
  /** Image URL rendered via CardMedia above the content */
  image?: string;
  /** Alt text for the image */
  imageAlt?: string;
  /** Height of the media area. @default 200 */
  imageHeight?: number | string;
  /** Title shown in the card header or top of content area */
  title?: React.ReactNode;
  /** Subheader line below the title */
  subheader?: React.ReactNode;
  /** Avatar element rendered left of the header */
  avatar?: React.ReactNode;
  /** Action element rendered in the header (top-right corner) */
  headerAction?: React.ReactNode;
  /** Main content rendered inside CardContent */
  content?: React.ReactNode;
  /** Action strip rendered at the card's bottom */
  actions?: React.ReactNode;
  /** Aligns the actions to the right */
  actionsAlign?: "left" | "right";

  // ─── Behavior ─────────────────────────────────────────────────────────
  /** Wraps the media+content in a CardActionArea */
  clickable?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;

  // ─── MUI Card pass-through ─────────────────────────────────────────────
  variant?: "elevation" | "outlined";
  /** Shadow depth (elevation). @default 1 */
  elevation?: CardElevation;
  raised?: boolean;
  sx?: SxProps<Theme>;
  children?: React.ReactNode;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Card({
  image,
  imageAlt = "",
  imageHeight = 200,
  title,
  subheader,
  avatar,
  headerAction,
  content,
  actions,
  actionsAlign = "left",
  clickable = false,
  onClick,
  variant,
  elevation,
  raised,
  sx,
  children,
}: CardProps) {
  const hasHeader = title || subheader || avatar || headerAction;

  const inner = (
    <>
      {image && (
        <CardMedia
          component="img"
          height={imageHeight}
          image={image}
          alt={imageAlt}
        />
      )}
      {hasHeader && (
        <CardHeader
          avatar={avatar}
          action={headerAction}
          title={title}
          subheader={subheader}
        />
      )}
      {content != null && <CardContent>{content}</CardContent>}
      {children}
    </>
  );

  return (
    <MuiCard variant={variant} elevation={elevation} raised={raised} sx={sx}>
      {clickable ? (
        <CardActionArea onClick={onClick}>{inner}</CardActionArea>
      ) : (
        inner
      )}
      {actions && (
        <CardActions sx={actionsAlign === "right" ? { justifyContent: "flex-end" } : undefined}>
          {actions}
        </CardActions>
      )}
    </MuiCard>
  );
}

// ─── Named re-exports (allow granular imports) ────────────────────────────────
export {
  CardActionArea,
  CardContent,
  CardMedia,
  CardHeader,
  CardActions,
} from "@mui/material";
