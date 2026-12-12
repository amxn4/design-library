"use client";

import React from "react";
import {
  List as MuiList,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListItemAvatar,
  ListSubheader,
  Collapse,
  Divider,
  Avatar,
  type SxProps,
  type Theme,
} from "@mui/material";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ListItemConfig {
  id?: string | number;
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  icon?: React.ReactNode;
  /** Avatar src string or element */
  avatar?: string | React.ReactNode;
  /** Slot rendered at the right edge via MUI secondaryAction */
  action?: React.ReactNode;
  divider?: boolean;
  selected?: boolean;
  disabled?: boolean;
  onClick?: React.MouseEventHandler;
  href?: string;
  /** Nested items rendered in a collapsible Collapse panel */
  children?: ListItemConfig[];
}

export interface AriaListProps {
  items?: ListItemConfig[];
  dense?: boolean;
  disablePadding?: boolean;
  subheader?: string;
  /** Show a Divider between every item */
  divider?: boolean;
  sx?: SxProps<Theme>;
  children?: React.ReactNode;
}

// ─── Sub-component: single item (recursive for nested) ────────────────────────

function AriaListItem({
  item,
  dense,
  depth = 0,
}: {
  item: ListItemConfig;
  dense?: boolean;
  depth?: number;
}) {
  const [open, setOpen] = React.useState(false);
  const hasChildren = Boolean(item.children?.length);
  const isLink = Boolean(item.href);
  const isClickable = Boolean(item.onClick) || hasChildren || isLink;
  // Only use secondaryAction when there's an action slot and no collapse toggle
  const hasSecondaryAction = Boolean(item.action) && !hasChildren;

  const avatarNode =
    typeof item.avatar === "string" ? (
      <Avatar src={item.avatar} sx={{ width: 36, height: 36 }} />
    ) : (
      (item.avatar as React.ReactNode)
    );

  // Core content — never includes the secondary action (handled separately)
  const content = (
    <>
      {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
      {item.avatar != null && <ListItemAvatar>{avatarNode}</ListItemAvatar>}
      <ListItemText
        primary={item.primary}
        secondary={item.secondary}
        primaryTypographyProps={{ variant: "body2" }}
        secondaryTypographyProps={{ variant: "caption" }}
      />
      {hasChildren && (open ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
    </>
  );

  const handleClick = (e: React.MouseEvent) => {
    item.onClick?.(e as React.MouseEvent<HTMLDivElement>);
    if (hasChildren) setOpen((v) => !v);
  };

  // Build the row, choosing the right MUI structure:
  //
  //   clickable + secondaryAction  → <ListItem disablePadding secondaryAction=…>
  //                                      <ListItemButton pl={…} pr={7}>…</ListItemButton>
  //                                  </ListItem>
  //
  //   clickable, no action         → <ListItemButton>…</ListItemButton>
  //
  //   static + secondaryAction     → <ListItem secondaryAction=…>…</ListItem>
  //
  //   static, no action            → <ListItem>…</ListItem>

  let row: React.ReactNode;

  if (isClickable && hasSecondaryAction) {
    row = (
      <ListItem
        disablePadding
        dense={dense}
        divider={item.divider}
        secondaryAction={item.action}
      >
        <ListItemButton
          selected={item.selected}
          disabled={item.disabled}
          sx={{ pl: 2 + depth * 2, pr: 7 }}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          component={isLink ? ("a" as any) : "button"}
          href={isLink ? item.href : undefined}
          onClick={handleClick}
        >
          {content}
        </ListItemButton>
      </ListItem>
    );
  } else if (isClickable) {
    row = (
      <ListItemButton
        selected={item.selected}
        disabled={item.disabled}
        dense={dense}
        divider={item.divider}
        sx={{ pl: 2 + depth * 2 }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={isLink ? ("a" as any) : "button"}
        href={isLink ? item.href : undefined}
        onClick={handleClick}
      >
        {content}
      </ListItemButton>
    );
  } else if (hasSecondaryAction) {
    row = (
      <ListItem
        dense={dense}
        divider={item.divider}
        secondaryAction={item.action}
        sx={{ pl: 2 + depth * 2 }}
      >
        {content}
      </ListItem>
    );
  } else {
    row = (
      <ListItem
        dense={dense}
        divider={item.divider}
        sx={{ pl: 2 + depth * 2 }}
      >
        {content}
      </ListItem>
    );
  }

  return (
    <>
      {row}
      {hasChildren && (
        <Collapse in={open} timeout="auto" unmountOnExit>
          <MuiList dense={dense} disablePadding>
            {item.children!.map((child, ci) => (
              <AriaListItem
                key={child.id ?? ci}
                item={child}
                dense={dense}
                depth={depth + 1}
              />
            ))}
          </MuiList>
        </Collapse>
      )}
    </>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AriaList({
  items,
  dense,
  disablePadding,
  subheader,
  divider,
  sx,
  children,
}: AriaListProps) {
  return (
    <MuiList
      dense={dense}
      disablePadding={disablePadding}
      subheader={
        subheader ? (
          <ListSubheader disableSticky={false}>{subheader}</ListSubheader>
        ) : undefined
      }
      sx={{ width: "100%", ...sx }}
    >
      {items?.map((item, i) => (
        <React.Fragment key={item.id ?? i}>
          <AriaListItem item={item} dense={dense} />
          {divider && i < items.length - 1 && <Divider component="li" />}
        </React.Fragment>
      ))}
      {children}
    </MuiList>
  );
}
