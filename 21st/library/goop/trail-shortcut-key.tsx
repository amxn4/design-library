'use client';

// ShortcutKey: one key of a shortcut, a small cap inline in hint text: 17 px tall with 4 px corners, no fill and a
// hairline border, its 11 px words at weight 450 (a letter, or a modifier symbol as a character) centred in it. One
// look, no axis. A chord of several keys is a group of these, drawn by the component that holds them.
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The cap's classes: an inline box that lays out as a block in a flex row, as wide as its key wherever it is placed
 * (`w-fit`: in a flex column it would otherwise stretch to the column's width), and the type its words take.
 * `font-sans` restates the family the hint text passes down, which the base layer turns to mono on a `kbd`; the key
 * carries the hint text's 450 weight itself, so it reads the same wherever it sits.
 */
const SHORTCUT_KEY = [
  'inline-block w-fit min-w-4.5 p-0.5 rounded-sm border-half border-accent-strong',
  // in dark the key-cap fill's edge sits a step from the page and is lost: the default edge (`border`) shows it
  'dark:border-border',
  'font-sans text-xs font-book text-muted-foreground text-center whitespace-nowrap',
].join(' ');

/** One keyboard key: its children are the key's words — a letter, a word, or a modifier's glyph as a character. */
export function ShortcutKey({
  className,
  asChild = false,
  ...props
}: ComponentProps<'kbd'> & {
  /** Render the key's look on the one child element instead of a `kbd`. */
  asChild?: boolean;
}) {
  const Root = asChild ? Slot.Root : 'kbd';
  return <Root data-slot="shortcut-key" className={cn(SHORTCUT_KEY, className)} {...props} />;
}

/** The props `ShortcutKey` takes, by name. */
export type ShortcutKeyProps = ComponentProps<typeof ShortcutKey>;
