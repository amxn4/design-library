"use client"
// Shortcut hint: a key combination drawn as raised keycaps, spelled the way the visitor's keyboard spells it. "mod" is
// ⌘ on a Mac (and iPad) and Ctrl elsewhere; Mac caps sit side by side (⌘ ⇧ P), other platforms join them with a plus
// (Ctrl + Shift + P). The platform is read from navigator.userAgentData / navigator.platform after hydration, so the
// server and the first paint show a neutral spelling (Ctrl/⌘); pass `platform` to force one. Screen readers hear the
// words ("Command K"), not the symbols. The hint only draws the keys: listening for them is up to your app (the
// exported `ariaKeys` gives the matching aria-keyshortcuts value for the control the shortcut triggers).
import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

export type KbdPlatform = "mac" | "other"

export type KbdShortcutProps = {
  /** The keys, in order: modifiers ("mod", "ctrl", "alt", "shift"), named keys ("enter", "escape", "backspace", "delete", "tab", "space", "up", "down", "left", "right") or a character ("K", "/", "?"). "mod" is ⌘ on a Mac and Ctrl elsewhere. */
  keys: string[]
  /** What the shortcut does, before the keys ("Search"). Null or left out: keys only. */
  label?: string | null
  /** Force a platform's spelling. Left out: the visitor's own, read after hydration (neutral until then). */
  platform?: KbdPlatform | null
  /** Said between the key words for screen readers when keys are pressed together: "Command plus K" with " plus ". */
  joinWord: string
  className?: string
}

export const kbdShortcutDefaults: KbdShortcutProps = {
  keys: ["mod", "K"],
  label: "Search",
  joinWord: " ",
}

/** A key combination in raised keycaps, with ⌘ on a Mac and Ctrl elsewhere, and spoken words for screen readers. */
export function KbdShortcut(props: Partial<KbdShortcutProps>) {
  const c = { ...kbdShortcutDefaults, ...props }
  const platform = usePlatform(c.platform)
  const caps = c.keys.map((k) => keyGlyph(k, platform))
  const words = c.keys.map((k) => keyWord(k, platform)).join(c.joinWord)
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm", c.className)}>
      {c.label ? <span className="text-muted-foreground">{c.label}</span> : null}
      <kbd className="inline-flex items-center gap-1 font-sans">
        <span className="sr-only">{words}</span>
        {caps.map((g, i) => (
          <span key={i} aria-hidden="true" className="inline-flex items-center gap-1">
            {i > 0 && platform !== "mac" ? <span className="text-xs text-muted-foreground">+</span> : null}
            <kbd className={keycap}>{g}</kbd>
          </span>
        ))}
      </kbd>
    </span>
  )
}

const keycap =
  "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-b-2 border-border bg-background px-1.5 font-sans text-xs leading-none font-medium text-foreground shadow-xs dark:border-muted-foreground/30 dark:bg-muted/60"

type KeySpelling = { mac: string; other: string; neutral?: string; macWord: string; otherWord: string; neutralWord?: string; aria: [string, string] }

const KEYS: Record<string, KeySpelling> = {
  mod: { mac: "⌘", other: "Ctrl", neutral: "Ctrl/⌘", macWord: "Command", otherWord: "Control", neutralWord: "Control or Command", aria: ["Meta", "Control"] },
  ctrl: { mac: "⌃", other: "Ctrl", macWord: "Control", otherWord: "Control", aria: ["Control", "Control"] },
  alt: { mac: "⌥", other: "Alt", neutral: "Alt/⌥", macWord: "Option", otherWord: "Alt", neutralWord: "Alt or Option", aria: ["Alt", "Alt"] },
  shift: { mac: "⇧", other: "Shift", macWord: "Shift", otherWord: "Shift", aria: ["Shift", "Shift"] },
  enter: { mac: "↵", other: "Enter", macWord: "Return", otherWord: "Enter", aria: ["Enter", "Enter"] },
  escape: { mac: "Esc", other: "Esc", macWord: "Escape", otherWord: "Escape", aria: ["Escape", "Escape"] },
  backspace: { mac: "⌫", other: "Backspace", macWord: "Delete", otherWord: "Backspace", aria: ["Backspace", "Backspace"] },
  delete: { mac: "⌦", other: "Del", macWord: "Forward delete", otherWord: "Delete", aria: ["Delete", "Delete"] },
  tab: { mac: "⇥", other: "Tab", macWord: "Tab", otherWord: "Tab", aria: ["Tab", "Tab"] },
  space: { mac: "Space", other: "Space", macWord: "Space", otherWord: "Space", aria: ["Space", "Space"] },
  up: { mac: "↑", other: "↑", macWord: "Up arrow", otherWord: "Up arrow", aria: ["ArrowUp", "ArrowUp"] },
  down: { mac: "↓", other: "↓", macWord: "Down arrow", otherWord: "Down arrow", aria: ["ArrowDown", "ArrowDown"] },
  left: { mac: "←", other: "←", macWord: "Left arrow", otherWord: "Left arrow", aria: ["ArrowLeft", "ArrowLeft"] },
  right: { mac: "→", other: "→", macWord: "Right arrow", otherWord: "Right arrow", aria: ["ArrowRight", "ArrowRight"] },
}

const CHAR_WORDS: Record<string, string> = { "/": "Slash", "?": "Question mark", ".": "Period", ",": "Comma", "[": "Left bracket", "]": "Right bracket" }

/** How a key is drawn on a platform (null: neutral, before hydration). */
export function keyGlyph(key: string, platform: KbdPlatform | null) {
  const k = KEYS[key.toLowerCase()]
  if (!k) return key.length === 1 ? key.toUpperCase() : key
  return platform === "mac" ? k.mac : platform === "other" ? k.other : (k.neutral ?? k.other)
}

/** How a key is spoken on a platform. */
export function keyWord(key: string, platform: KbdPlatform | null) {
  const k = KEYS[key.toLowerCase()]
  if (!k) return CHAR_WORDS[key] ?? (key.length === 1 ? key.toUpperCase() : key)
  return platform === "mac" ? k.macWord : platform === "other" ? k.otherWord : (k.neutralWord ?? k.otherWord)
}

/** The aria-keyshortcuts value for the keys ("Meta+K" on a Mac, "Control+K" elsewhere). */
export function ariaKeys(keys: string[], platform: KbdPlatform | null) {
  return keys.map((key) => KEYS[key.toLowerCase()]?.aria[platform === "mac" ? 0 : 1] ?? (key.length === 1 ? key.toUpperCase() : key)).join("+")
}

// The platform never changes during a visit: nothing to subscribe to.
const subscribe = () => () => {}
const detect = (): KbdPlatform => {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const p = nav.userAgentData?.platform || nav.platform || nav.userAgent
  return /mac|iphone|ipad|ipod/i.test(p) ? "mac" : "other"
}
const onServer = () => null

/** The visitor's platform after hydration (null on the server and during hydration), or the forced one. */
export function usePlatform(force?: KbdPlatform | null): KbdPlatform | null {
  const live = useSyncExternalStore(subscribe, detect, onServer)
  return force ?? live
}
