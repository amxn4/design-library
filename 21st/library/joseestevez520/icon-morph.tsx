import * as React from "react";
import { cn } from "@/lib/utils";
import {
  glyphs,
  pathOf,
  type Glyph,
  type GlyphName,
} from "./icon-morph-utils/glyphs";

/**
 * An icon that becomes another, as TextMorph's text does: its strokes travel point by point
 * from one shape to the next (the menu's lines crossing into a close, play folding into pause), on
 * the library's ease, rather than one icon shrinking away as the next grows in (IconSwap). Strokes
 * an icon does not need fold onto one it keeps and fade, so nothing appears from nowhere.
 */
export interface IconMorphProps {
  icon: GlyphName;
  className?: string;
}

// A menu that closes, play that pauses, a send that is done: name the button, not the icon, which
// is only drawn (`aria-hidden`).
export default function IconMorph({ icon, className }: IconMorphProps) {
  const strokes: Glyph = glyphs[icon];

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
    >
      {strokes.map((stroke, i) => (
        <path
          key={i}
          style={
            {
              d: `path('${pathOf(stroke)}')`,
              opacity: stroke.hidden ? 0 : 1,
            } as React.CSSProperties
          }
          className="transition-[d,opacity] duration-[350ms] ease-emphasized motion-reduce:transition-none"
        />
      ))}
    </svg>
  );
}

export type { GlyphName as IconMorphName } from "./icon-morph-utils/glyphs";
