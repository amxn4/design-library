"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-system-notice")) {
  const style = document.createElement("style")
  style.id = "chatcn-system-notice"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/** A text-sized action for a notice, such as "View summary". */
export function SystemNoticeAction({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="system-notice-action"
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) relative font-medium",
        "decoration-(color:--chatcn-border-strong) underline decoration-1 underline-offset-[0.22em] transition-colors duration-150",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
        className,
      )}
      {...props}
    />
  )
}

export interface SystemNoticeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What happened, in a few words: "Switched to a faster model". */
  children: React.ReactNode
  /** A 14 px icon before the text. */
  icon?: React.ReactNode
  /** An optional action after the text, such as a "View summary" or "Undo" button. */
  action?: React.ReactNode
  /** When it happened, shown after the text. */
  time?: React.ReactNode
}

/**
 * A divider-style event in the thread: model switched, context compacted, memory updated, agent
 * joined. Small, centered, muted, between two hairlines. It is part of the transcript, not chrome.
 */
export function SystemNotice({ children, icon, action, time, className, ...props }: SystemNoticeProps) {
  return (
    <div
      data-slot="system-notice"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex w-full min-w-0 items-center gap-3",
        "before:bg-(color:--chatcn-border) after:bg-(color:--chatcn-border) before:h-px before:min-w-6 before:flex-1 after:h-px after:min-w-6 after:flex-1",
        className,
      )}
      {...props}
    >
      <span className="flex max-w-[85%] min-w-0 flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-center text-balance [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon ? (
          <span aria-hidden="true" className="grid place-items-center">
            {icon}
          </span>
        ) : null}
        <span>{children}</span>
        {time ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{time}</span>
          </>
        ) : null}
        {action}
      </span>
    </div>
  )
}

export default SystemNotice
