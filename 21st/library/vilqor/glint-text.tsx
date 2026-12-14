"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
.mn-gt{background:linear-gradient(100deg,var(--mn-glint-c) 0 38%,var(--mn-glint-g) 50%,var(--mn-glint-c) 62% 100%);background-size:250% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em;margin-right:-.1em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
@media (prefers-reduced-motion:no-preference){
.mn-gt{animation:mn-glint var(--mn-glint-d,7s) ease-in-out infinite var(--mn-glint-delay,1s)}
}
@keyframes mn-glint{0%{background-position:100% 0}40%,100%{background-position:0% 0}}
`

export interface GlintTextProps extends React.HTMLAttributes<HTMLElement> {
  /** The element to render, such as "em", "span" or "h1". */
  as?: React.ElementType
  /** The text colour. Defaults to the primary colour. */
  color?: string
  /** The light that runs over it. Defaults to the text colour mixed with white. */
  glint?: string
  /** Seconds from one pass of light to the next; the pass itself takes the first 40 %. */
  duration?: number
  /** Seconds before the first pass. */
  delay?: number
}

/**
 * Text in one colour that catches the light: every few seconds a soft glint runs across it.
 * At rest (and with reduced motion) it is plain coloured text. Italic overhang is kept, so the last letter is not clipped.
 */
export function GlintText({
  as: Tag = "span",
  color,
  glint,
  duration = 7,
  delay = 1,
  className,
  style,
  children,
  ...props
}: GlintTextProps) {
  const vars = {
    "--mn-glint-c": color ?? "var(--color-primary)",
    "--mn-glint-g": glint ?? "color-mix(in oklab, var(--mn-glint-c) 35%, white)",
    "--mn-glint-d": `${duration}s`,
    "--mn-glint-delay": `${delay}s`,
    ...style,
  } as React.CSSProperties

  return (
    <>
      <style>{css}</style>
      <Tag className={cn("mn-gt", className)} style={vars} {...props}>
        {children}
      </Tag>
    </>
  )
}

export default GlintText
