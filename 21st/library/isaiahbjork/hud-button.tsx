"use client"

import { motion, useReducedMotion } from "framer-motion"
import type React from "react"
import type { CSSProperties } from "react"
import { useState } from "react"
import { useIsDarkTheme } from "@/hooks/use-is-dark-theme"
import { BJORK_SURFACE } from "@/components/bjork-ui/_core/surface"

export type HudButtonVariant = "primary" | "secondary" | "ghost"

interface HudButtonProps {
  children: React.ReactNode
  /**
   * primary: ember fill (deep rust with light labels in light mode).
   * secondary: the canon surface with a #232323 border and inset light.
   * ghost: text only, lifts onto a surface on hover.
   */
  variant?: HudButtonVariant
  /** Kept for existing call sites. Both values now draw the same shape family. */
  style?: "style1" | "style2"
  size?: "small" | "default" | "large"
  onClick?: () => void
  delay?: number
  enableAnimations?: boolean
}

const SIZES = {
  small: { height: 32, padX: 12, fontSize: 11, tracking: "0.12em" },
  default: { height: 40, padX: 18, fontSize: 12, tracking: "0.14em" },
  large: { height: 52, padX: 26, fontSize: 13, tracking: "0.16em" },
} as const

const RADIUS = 12

interface Tokens {
  ink: string
  bg: string
  hoverBg: string
  border: string
  hoverBorder: string
  shadow: string
  hoverShadow: string
  tick: string
  tickHover: string
  scan: string
}

function tokensFor(variant: HudButtonVariant, isDark: boolean): Tokens {
  if (isDark) {
    const surface = BJORK_SURFACE.dark
    if (variant === "primary") {
      return {
        ink: "#140803",
        bg: "#ec5c13",
        hoverBg: "#f36b24",
        border: "#f47a3d",
        hoverBorder: "#ff8a52",
        shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 12px 24px -14px rgba(236, 92, 19, 0.75)",
        hoverShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 16px 30px -14px rgba(236, 92, 19, 0.85)",
        tick: "rgba(20, 8, 3, 0.5)",
        tickHover: "rgba(20, 8, 3, 0.9)",
        scan: "rgba(20, 8, 3, 0.1)",
      }
    }
    if (variant === "secondary") {
      return {
        ink: "#ededed",
        bg: surface.surfaceHover,
        hoverBg: surface.surfaceActive,
        border: surface.border,
        hoverBorder: surface.borderStrong,
        shadow: surface.shadowSurface,
        hoverShadow: surface.shadowSurface,
        tick: "rgba(237, 237, 237, 0.34)",
        tickHover: "#ec5c13",
        scan: "rgba(237, 237, 237, 0.035)",
      }
    }
    return {
      ink: "rgba(237, 237, 237, 0.72)",
      bg: "transparent",
      hoverBg: surface.surfaceHover,
      border: "transparent",
      hoverBorder: surface.border,
      shadow: "none",
      hoverShadow: surface.shadowSoft,
      tick: "transparent",
      tickHover: "#ec5c13",
      scan: "rgba(237, 237, 237, 0.03)",
    }
  }

  const surface = BJORK_SURFACE.light
  if (variant === "primary") {
    return {
      ink: "#fff8f0",
      bg: "#b84a12",
      hoverBg: "#a8430f",
      border: "#a4420f",
      hoverBorder: "#963a0c",
      shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 12px 22px -14px rgba(120, 60, 20, 0.55)",
      hoverShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 16px 26px -14px rgba(120, 60, 20, 0.6)",
      tick: "rgba(255, 248, 240, 0.6)",
      tickHover: "#fff8f0",
      scan: "rgba(255, 248, 240, 0.09)",
    }
  }
  if (variant === "secondary") {
    return {
      ink: "#171717",
      bg: surface.surface,
      hoverBg: surface.surfaceHover,
      border: surface.borderStrong,
      hoverBorder: "#d6c9b5",
      shadow: surface.shadowSurface,
      hoverShadow: surface.shadowSurface,
      tick: "rgba(23, 23, 23, 0.3)",
      tickHover: "#b84a12",
      scan: "rgba(88, 72, 49, 0.05)",
    }
  }
  return {
    ink: "rgba(23, 23, 23, 0.72)",
    bg: "transparent",
    hoverBg: surface.surfaceHover,
    border: "transparent",
    hoverBorder: surface.border,
    shadow: "none",
    hoverShadow: surface.shadowSoft,
    tick: "transparent",
    tickHover: "#b84a12",
    scan: "rgba(88, 72, 49, 0.04)",
  }
}

type Corner = "tl" | "tr" | "bl" | "br"

// Corner ticks sit inside the 1px border and draw the HUD bracket.
const TICKS: Record<Corner, CSSProperties> = {
  tl: { top: 4, left: 4, borderWidth: "1px 0 0 1px" },
  tr: { top: 4, right: 4, borderWidth: "1px 1px 0 0" },
  bl: { bottom: 4, left: 4, borderWidth: "0 0 1px 1px" },
  br: { bottom: 4, right: 4, borderWidth: "0 1px 1px 0" },
}

export function HudButton({
  children,
  variant = "primary",
  size = "default",
  onClick,
  delay = 0,
  enableAnimations = true,
}: HudButtonProps) {
  const shouldReduceMotion = useReducedMotion()
  const shouldAnimate = enableAnimations && !shouldReduceMotion
  const [isHovered, setIsHovered] = useState(false)
  const isDark = useIsDarkTheme()

  const t = tokensFor(variant, isDark)
  const s = SIZES[size]
  const ease = shouldAnimate ? "200ms ease-out" : "0ms"

  const buttonStyle: CSSProperties = {
    height: s.height,
    padding: `0 ${s.padX}px`,
    borderRadius: RADIUS,
    fontSize: s.fontSize,
    letterSpacing: s.tracking,
    color: t.ink,
    background: isHovered ? t.hoverBg : t.bg,
    border: `1px solid ${isHovered ? t.hoverBorder : t.border}`,
    boxShadow: isHovered ? t.hoverShadow : t.shadow,
    transition: `background-color ${ease}, border-color ${ease}, box-shadow ${ease}, color ${ease}`,
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      initial={shouldAnimate ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.8, delay: shouldAnimate ? delay : 0 }}
      whileHover={shouldAnimate ? { y: -1 } : undefined}
      whileTap={shouldAnimate ? { scale: 0.98 } : undefined}
      className="relative inline-flex cursor-pointer select-none items-center justify-center overflow-hidden whitespace-nowrap font-mono uppercase outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ec5c13]"
      style={buttonStyle}
    >
      {(Object.keys(TICKS) as Corner[]).map((corner) => (
        <span
          key={corner}
          aria-hidden
          className="pointer-events-none absolute h-[5px] w-[5px] border-solid"
          style={{
            ...TICKS[corner],
            borderColor: isHovered ? t.tickHover : t.tick,
            transition: `border-color ${ease}`,
          }}
        />
      ))}

      {/* Scanline detail: fades in on hover. Static under reduced motion. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, ${t.scan} 0 1px, transparent 1px 3px)`,
          opacity: isHovered ? 1 : 0,
          transition: `opacity ${shouldAnimate ? "240ms ease-out" : "0ms"}`,
        }}
      />

      <span className="relative z-[1]">{children}</span>
    </motion.button>
  )
}
"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

/**
 * Hydration-safe dark flag for components that paint SVG or inline colors.
 *
 * The server and the first client render both report dark (the default look).
 * The real theme is applied after mount. Reading `resolvedTheme` during the
 * first client render makes React keep the server-rendered attributes on
 * light pages, which leaves dark-only strokes and fills in place.
 */
export function useIsDarkTheme(): boolean {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return mounted ? resolvedTheme !== "light" : true
}
import type { CSSProperties } from "react";
import type { BjorkTone } from "./palette";

// The library surface (CANON.md §1). Values mirror app/globals.css :root and .dark. Change both together.
export const BJORK_SURFACE = {
  light: {
    surface: "#fffcf6", surfaceMuted: "rgba(250, 246, 237, 0.94)", surfaceHover: "#f5efe3", surfaceActive: "#efe7d8",
    panel: "#f8f2e7", menu: "rgba(255, 252, 246, 0.98)", field: "rgba(255, 252, 246, 0.96)",
    fieldMuted: "rgba(248, 242, 231, 0.82)", fieldInset: "rgba(239, 231, 216, 0.72)",
    border: "#eee6db", borderMuted: "#f5ede2", borderStrong: "#e1d7c8",
    shadowSurface: "inset 0 7px 14px rgba(88, 72, 49, 0.045), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.92), inset 1px 0 0 rgba(88, 72, 49, 0.026), inset -1px 0 0 rgba(255, 255, 255, 0.68), 0 14px 22px -9px rgba(66, 52, 33, 0.11)",
    shadowSoft: "inset 0 1px 0 rgba(88, 72, 49, 0.045), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.86)",
    shadowPanel: "inset 0 1px 0 rgba(88, 72, 49, 0.04), inset 1px 0 0 rgba(88, 72, 49, 0.024), inset -1px 0 0 rgba(255, 255, 255, 0.64), 0 18px 38px -30px rgba(66, 52, 33, 0.2)",
    shadowMenu: "inset 0 1px 0 rgba(88, 72, 49, 0.04), inset 0 12px 24px rgba(88, 72, 49, 0.022), inset 1px 0 0 rgba(88, 72, 49, 0.024), inset -1px 0 0 rgba(255, 255, 255, 0.62), 0 22px 44px -26px rgba(66, 52, 33, 0.22)",
    shadowInset: "inset 0 1px 10px rgba(88, 72, 49, 0.12), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.72)",
  },
  dark: {
    surface: "#121212", surfaceMuted: "rgba(22, 22, 22, 0.92)", surfaceHover: "#161616", surfaceActive: "#202020",
    panel: "#0d0d0d", menu: "rgba(18, 18, 18, 0.98)", field: "rgba(18, 18, 18, 0.95)",
    fieldMuted: "rgba(18, 18, 18, 0.55)", fieldInset: "rgba(9, 9, 9, 0.75)",
    border: "#232323", borderMuted: "#1c1c1c", borderStrong: "#343434",
    shadowSurface: "inset 0 7px 14px rgba(255, 255, 255, 0.03), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.06), 0 14px 20px -6px rgba(0, 0, 0, 0.45)",
    shadowSoft: "inset 0 1px 0 rgba(255, 255, 255, 0.045)",
    shadowPanel: "inset 0 1px 0 rgba(255, 255, 255, 0.035), 0 18px 36px -28px rgba(0, 0, 0, 0.9)",
    shadowMenu: "inset 0 1px 0 rgba(255, 255, 255, 0.055), inset 0 12px 24px rgba(255, 255, 255, 0.018), inset 0 -18px 26px rgba(0, 0, 0, 0.24), 0 22px 42px -22px rgba(0, 0, 0, 0.9)",
    shadowInset: "inset 0 1px 10px rgba(0, 0, 0, 0.45)",
  },
} as const;

/** Writes the surface tokens for a pinned tone as --bjork-* custom properties. Spread first; kit-specific keys may override. */
export function surfaceVars(tone: BjorkTone): CSSProperties {
  const s = BJORK_SURFACE[tone];
  return {
    "--bjork-surface": s.surface, "--bjork-surface-muted": s.surfaceMuted, "--bjork-surface-hover": s.surfaceHover,
    "--bjork-surface-active": s.surfaceActive, "--bjork-panel": s.panel, "--bjork-menu": s.menu, "--bjork-field": s.field,
    "--bjork-field-muted": s.fieldMuted, "--bjork-field-inset": s.fieldInset, "--bjork-border": s.border,
    "--bjork-border-muted": s.borderMuted, "--bjork-border-strong": s.borderStrong,
    "--bjork-shadow-surface": s.shadowSurface, "--bjork-shadow-soft": s.shadowSoft, "--bjork-shadow-panel": s.shadowPanel,
    "--bjork-shadow-menu": s.shadowMenu, "--bjork-shadow-inset": s.shadowInset,
  } as CSSProperties;
}
export type BjorkTone = "dark" | "light";

// Canvas, WebGL and SVG attribute colours. DOM code uses the CSS tokens with these as fallbacks.
export const BJORK_PALETTE = {
  dark: {
    bg: "#050505", stage: "#111111", surface: "#121212", raised: "#161616", active: "#202020",
    border: "#232323", borderStrong: "#343434",
    text: "#ededed", textMedium: "rgba(237,237,237,0.72)", textMuted: "rgba(237,237,237,0.6)",
    textSoft: "rgba(237,237,237,0.5)", textFaint: "rgba(237,237,237,0.22)", hair: "rgba(237,237,237,0.12)",
    accent: "#ec5c13", accentInk: "#ec5c13", accentFill: "#b84a12", accentSoft: "rgba(236,92,19,0.12)", accentMuted: "rgba(236,92,19,0.24)",
    accentFg: "#fff2ea", success: "#4cc38a", warning: "#f2b544", error: "#ff5c4d",
  },
  light: {
    bg: "#f7f5ef", stage: "#f7f5ef", surface: "#fffcf6", raised: "#f5efe3", active: "#efe7d8",
    border: "#eee6db", borderStrong: "#e1d7c8",
    text: "#171717", textMedium: "rgba(23,23,23,0.78)", textMuted: "rgba(23,23,23,0.68)",
    textSoft: "rgba(23,23,23,0.62)", textFaint: "rgba(23,23,23,0.22)", hair: "rgba(23,23,23,0.10)",
    accent: "#ec7d43", accentInk: "#b4531f", accentFill: "#ec7d43", accentSoft: "rgba(236,125,67,0.10)", accentMuted: "rgba(236,125,67,0.20)",
    accentFg: "#3f2112", success: "#1f8a55", warning: "#a86b00", error: "#c8361f",
  },
} as const;
