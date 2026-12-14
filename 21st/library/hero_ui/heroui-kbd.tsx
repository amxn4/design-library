"use client";

// Adapted from HeroUI (MIT): https://github.com/heroui-inc/heroui/tree/v3/packages/react/src/components/kbd
import * as React from "react";
import { twMerge } from "tailwind-merge";

export type KbdKey =
  | "command"
  | "shift"
  | "ctrl"
  | "option"
  | "enter"
  | "delete"
  | "escape"
  | "tab"
  | "capslock"
  | "up"
  | "right"
  | "down"
  | "left"
  | "pageup"
  | "pagedown"
  | "home"
  | "end"
  | "help"
  | "space"
  | "fn"
  | "win"
  | "alt";

export const kbdKeysMap: Record<KbdKey, string> = {
  command: "⌘",
  shift: "⇧",
  ctrl: "⌃",
  option: "⌥",
  enter: "↵",
  delete: "⌫",
  escape: "⎋",
  tab: "⇥",
  capslock: "⇪",
  up: "↑",
  right: "→",
  down: "↓",
  left: "←",
  pageup: "⇞",
  pagedown: "⇟",
  home: "↖",
  end: "↘",
  help: "?",
  space: "␣",
  fn: "Fn",
  win: "⌘",
  alt: "⌥",
};

export const kbdKeysLabelMap: Record<KbdKey, string> = {
  command: "Command",
  shift: "Shift",
  ctrl: "Control",
  option: "Option",
  enter: "Enter",
  delete: "Delete",
  escape: "Escape",
  tab: "Tab",
  capslock: "Caps Lock",
  up: "Up",
  right: "Right",
  down: "Down",
  left: "Left",
  pageup: "Page Up",
  pagedown: "Page Down",
  home: "Home",
  end: "End",
  help: "Help",
  space: "Space",
  fn: "Fn",
  win: "Win",
  alt: "Alt",
};

export type KbdProps = React.ComponentPropsWithRef<"kbd"> & { variant?: "default" | "light" };
export type KbdAbbrProps = React.ComponentPropsWithRef<"abbr"> & { keyValue?: KbdKey };

function KbdRoot({ className, variant = "default", children, ...props }: KbdProps) {
  return (
    <kbd {...props} className={twMerge("inline-flex h-6 items-center space-x-0.5 rounded-lg bg-default px-2 text-center font-sans text-sm font-medium whitespace-nowrap text-muted [word-spacing:-0.25rem] rtl:space-x-reverse", variant === "light" && "bg-transparent", className)}>
      {children}
    </kbd>
  );
}

function KbdAbbr({ keyValue, title, children, className, ...props }: KbdAbbrProps) {
  return (
    <abbr {...props} title={title ?? (keyValue ? kbdKeysLabelMap[keyValue] : undefined)} className={twMerge("flex h-full w-full items-center justify-center no-underline", className)}>
      {children ?? (keyValue ? kbdKeysMap[keyValue] : undefined)}
    </abbr>
  );
}

function KbdContent({ className, ...props }: React.ComponentPropsWithRef<"span">) {
  return <span {...props} className={twMerge("flex items-center justify-center", className)} />;
}

const Kbd = Object.assign(KbdRoot, { Root: KbdRoot, Abbr: KbdAbbr, Content: KbdContent });
export { Kbd, KbdRoot, KbdAbbr, KbdContent };
