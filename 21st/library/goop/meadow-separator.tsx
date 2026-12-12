'use client';

import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/goop/meadow/utils';

const separatorVariants = cva('block overflow-hidden min-w-0 min-h-0 bg-input select-none', {
  variants: {
    orientation: {
      horizontal: 'w-full h-px',
      vertical: 'w-px shrink-0 self-stretch',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/**
 * A thin line between two groups of content, across or upright, such as between toolbar items or two columns. It is
 * 1 px thick. By default it runs across its caller's width; `orientation="vertical"`
 * stands it upright, as tall as its row (it stretches in a flex or grid row: put it between toolbar items or two
 * columns). The caller spaces it: it adds no margin or padding. By default it is decoration a screen reader passes
 * over (`role="none"`); pass `decorative={false}` where the split means something to the reader — two sections of a
 * settings page, two sets of actions — and it is a `role="separator"`, an upright one saying `aria-orientation="vertical"`.
 * Inside a menu, use the menu's own separator part, which draws its line in its own spaced box.
 */
export function Separator({
  decorative = true,
  orientation = 'horizontal',
  className,
  ...props
}: ComponentProps<'div'> & {
  /** Whether the line is decoration only (the default) or a split a screen reader announces. */
  decorative?: boolean;
  /** Across its caller's width (the default) or upright, as tall as its row. */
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
