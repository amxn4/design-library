import type { ReactElement } from 'react';
import { createGlyph, type GlyphProps } from '@/lib/goop/meadow/glyph-kit';
import {
  GLYPH_ANSWERED,
  GLYPH_DRAWINGS,
  GLYPH_INK,
  GLYPH_INK_PACK,
  GLYPH_OUTLINE,
  type IconName,
} from '@/lib/goop/meadow/glyph-ink';

// The glyph's types, for a part that places an ink or paints one; its maths (`inkFit`, `sizeClass`, …) is the kit's own,
// imported from lib/glyph-kit.tsx, so this file exports components alone.
export type { GlyphInk, GlyphPaint } from '@/lib/goop/meadow/glyph-kit';
// The theme's icon names as a type, for a part's `icon` prop: a component takes it from here, never from the generated
// table.
export type { IconName } from '@/lib/goop/meadow/glyph-ink';

// The names the table draws from the pack's outline twin (GLYPH_OUTLINE, empty when none), drawn by its adapter; and
// the names of another second pack a shared example asks for, each drawn as the theme's own (GLYPH_ANSWERED).
export const ThemeGlyph = createGlyph({
  pack: GLYPH_INK_PACK.key,
  ink: GLYPH_INK,
  drawings: GLYPH_DRAWINGS,
  outline: GLYPH_OUTLINE,
  answered: GLYPH_ANSWERED,
});

/** What your `Glyph` takes: an svg's own props, the pack icon's name and its box. */
export type IconGlyphProps = Omit<GlyphProps, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** The pack icon's own name, one the theme draws (`iconNames`); a name it lacks is a type error. */
  icon: IconName;
  /** The glyph's box, CSS px: 12, 14 or 16 square; 16 by default. */
  box?: { w: number; h: number };
};

const BOX = { w: 16, h: 16 } as const;

/**
 * The theme's icon, for your own `mark` or any place a component takes an element: a pack icon by its name, sized and
 * centred the way the components draw theirs (`<Glyph icon="star" box={{ w: 14, h: 14 }} />`).
 */
export function Glyph({ box = BOX, ...props }: IconGlyphProps): ReactElement {
  return <ThemeGlyph box={box} {...props} />;
}
