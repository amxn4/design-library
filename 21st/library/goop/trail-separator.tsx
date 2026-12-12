'use client';

// Separator: the hairline that divides two groups of content, the same line the theme's menus draw between their
// groups, in the border colour. It is not a control (no click, no key, no focus) and adds no space of its own. It runs
// horizontally by default; `orientation="vertical"` stands the same hairline upright between toolbar items or columns.
import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/goop/trail/utils';

/** The hairline on one axis: across on its foot, the caller's width; upright on its start edge, its row's height. */
const separatorVariants = cva('', {
  variants: {
    orientation: {
      horizontal: 'w-full border-b-(length:--spacing-hairline) border-b-border',
      vertical: 'self-stretch shrink-0 border-s-(length:--spacing-hairline) border-s-border',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/**
 * A hairline between two groups of content, across or upright, such as between menu sections or toolbar groups.
 * A hairline between two groups of content. By default it runs across its caller's width; `orientation="vertical"`
 * stands it upright, as tall as its row (it stretches in a flex or grid row: put it between toolbar items or two
 * columns). The caller spaces it: it adds no margin or padding. By default it is decoration a screen reader passes
 * over (`role="none"`); pass `decorative={false}` where the split means something to the reader — two sections of a
 * form, two sets of actions — and it is a `role="separator"`, an upright one saying `aria-orientation="vertical"`.
 * Inside a menu, use the menu's own separator part, which draws this line in its own spaced box.
 */
export function Separator({
  decorative = true,
  orientation = 'horizontal',
  className,
  ...props
}: ComponentProps<'div'> & {
  /** Whether the line is decoration only or a split a screen reader announces. */
  decorative?: boolean;
  /** Across its caller's width or upright, as tall as its row. */
  orientation?: 'horizontal' | 'vertical';
}) {
  const vertical = orientation === 'vertical';
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the orientation is said only when the role is separator, which the lint cannot follow
    <div
      data-slot="separator"
      data-orientation={orientation}
      role={decorative ? 'none' : 'separator'}
      // a separator's own default is horizontal: only an announced upright one says its orientation (role none takes none)
      aria-orientation={!decorative && vertical ? 'vertical' : undefined}
      className={cn(separatorVariants({ orientation }), className)}
      {...props}
    />
  );
}

/** The props `Separator` takes, by name. */
export type SeparatorProps = ComponentProps<typeof Separator>;
