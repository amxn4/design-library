"use client";
// organism-allow-file: raw-control -- the shared part every pressable row is drawn from

import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "../../lib/utils";
import styles from "./row-action.module.css";

export interface RowActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The one row open beside the list: the current tint and edge (.row-current; the accent, or the look's own where
   *  its accent is a status hue, as in pop). Say which with aria-current or
   *  aria-pressed as well; colour is never the only signal. */
  current?: boolean;
  /** How the current row is painted: the accent (default), or neutral (an ink edge on a quiet plate) for a choice in a
   *  side list that is only "the one open", where a look's accent (red in Pop) would read as an alarm. */
  tone?: "accent" | "neutral";
  /** The hover plate; off for a row whose list already draws its own (a gliding indicator, an inset card). */
  plate?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** A row pressed as a whole (a list item, a table's record, a disclosure header); its content is the caller's layout. */
export function RowAction({
  current,
  tone = "accent",
  plate = true,
  type = "button",
  className,
  ref,
  ...props
}: RowActionProps) {
  return (
    <button
      ref={ref}
      type={type}
      data-plate={plate ? "" : undefined}
      data-current={current ? "" : undefined}
      data-tone={tone === "neutral" ? "neutral" : undefined}
      className={cn(styles.root, current && tone !== "neutral" && "row-current", className)}
      {...props}
    />
  );
}
