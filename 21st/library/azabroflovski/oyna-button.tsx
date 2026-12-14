"use client";

import * as React from "react";

import {
  hotkeyLabel as labelFor,
  useHotkey,
} from "./oyna-button-utils/use-hotkey";
import Spinner from "./oyna-button-utils/spinner";

export type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonShape = "rounded" | "pill";

export interface ButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type">,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "type" | "href"> {
  /** Visual weight. Use `primary` once per screen. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** `pill` for navigation and chips. */
  shape?: ButtonShape;
  /** A square (or round, with `pill`) button holding only an icon. Give it an `aria-label`. */
  icon?: boolean;
  /** Physical key (`KeyboardEvent.code`, e.g. `Enter`, `KeyR`) that clicks the button. Shown inside it. */
  hotkey?: string;
  /** Text shown for the key; by default made from `hotkey`. */
  hotkeyLabel?: string;
  /** Also turns the hotkey off. */
  disabled?: boolean;
  /** Work is under way: shows a spinner and does not react to clicks or to the hotkey. */
  loading?: boolean;
  /** Renders a link instead of a button. */
  href?: string;
  type?: "button" | "submit" | "reset";
}

/** An action. One accent button per screen is the main thing; the rest stay quiet. A button can display its hotkey and own it. */
export default function Button({
  variant = "secondary",
  size = "md",
  shape = "rounded",
  icon,
  hotkey,
  hotkeyLabel,
  disabled,
  loading,
  href,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  const el = React.useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const keyText = hotkey ? (hotkeyLabel ?? labelFor(hotkey)) : undefined;

  // a short brightening, so a key press is seen on the button it belongs to
  const [flashing, setFlashing] = React.useState(false);
  useHotkey(
    hotkey,
    () => {
      setFlashing(true);
      setTimeout(() => setFlashing(false), 140);
      el.current?.click();
    },
    { enabled: !disabled && !loading },
  );

  const classes = [
    "o-button",
    `o-button--${variant}`,
    `o-button--${size}`,
    shape === "pill" && "o-button--pill",
    icon && "o-button--icon",
    flashing && "o-button--flash",
    loading && "o-button--loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const ariaKeyshortcuts = hotkey?.replace(/^(Key|Digit)/, "");

  if (href) {
    return (
      <a
        ref={el as React.Ref<HTMLAnchorElement>}
        className={classes}
        href={disabled ? undefined : href}
        aria-disabled={disabled ? true : undefined}
        aria-keyshortcuts={ariaKeyshortcuts}
        aria-busy={loading || undefined}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {loading && <Spinner />}
        {children}
        {keyText && <kbd className="o-button__key">{keyText}</kbd>}
      </a>
    );
  }

  return (
    <button
      ref={el as React.Ref<HTMLButtonElement>}
      className={classes}
      type={type}
      disabled={disabled}
      aria-keyshortcuts={ariaKeyshortcuts}
      aria-busy={loading || undefined}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {loading && <Spinner />}
      {children}
      {keyText && <kbd className="o-button__key">{keyText}</kbd>}
    </button>
  );
}
