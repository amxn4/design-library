'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ComponentProps, createContext, useContext } from 'react';
import { cn } from '@/lib/goop/meadow/utils';

export const shortcutKeyVariants = cva(
  'inline-flex items-center justify-center w-fit bg-chip shrink-0 whitespace-nowrap cursor-default select-none',
  {
    variants: {
      size: {
        md: [
          'h-5 min-w-5 px-1 rounded-sm',
          'font-mono text-base leading-4 font-semibold text-muted-foreground',
          'transition-[color,background-color,border-color,text-decoration-color,fill,stroke] motion-overlay',
        ].join(' '),
        lg: [
          'h-7 min-w-7 px-2 rounded-md dark:bg-secondary',
          'font-sans text-lg leading-5 font-medium tabular-nums text-foreground',
        ].join(' '),
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type ShortcutKeySize = NonNullable<VariantProps<typeof shortcutKeyVariants>['size']>;

/** The size a `ShortcutKeyGroup` gives the keys and the joiner inside it. */
const GroupSize = createContext<ShortcutKeySize | undefined>(undefined);

/**
 * One keyboard key: its children are the key's words — a letter, a word, or a modifier's glyph as a character. `size`
 * md (the default) for a key inside hint text, a menu row or a field's end; lg for a shortcut list's own keys. Inside a
 * `ShortcutKeyGroup` a key takes the group's size unless it names its own.
 */
export function ShortcutKey({
  className,
  size,
  asChild = false,
  ...props
}: ComponentProps<'kbd'> &
  VariantProps<typeof shortcutKeyVariants> & {
    /** Render the key's look on the one child element instead of a `kbd`. */
    asChild?: boolean;
  }) {
  const group = useContext(GroupSize);
  const Root = asChild ? Slot.Root : 'kbd';
  return (
    <Root data-slot="shortcut-key" className={cn(shortcutKeyVariants({ size: size ?? group }), className)} {...props} />
  );
}

/** The props `ShortcutKey` takes, by name. */
export type ShortcutKeyProps = ComponentProps<typeof ShortcutKey>;

const GROUP_GAP: Record<ShortcutKeySize, string> = { md: 'gap-1', lg: 'gap-1.5' };

/**
 * One key combination — a chord such as Command and K, or a choice of chords with a `ShortcutKeySeparator` between
 * them — said to a reader as one group (a `kbd` of `kbd`s, HTML's own markup for a key combination). Name it with
 * `aria-label` in words ("Command K"): a modifier's glyph alone reads poorly aloud. `size` (md, the default, or lg) is
 * the size of every key and joiner inside it.
 */
export function ShortcutKeyGroup({
  className,
  size = 'md',
  ...props
}: ComponentProps<'kbd'> & {
  /** The size of the keys and the joiner inside the group: md (the default) or lg. */
  size?: 'md' | 'lg';
}) {
  const value = size;
  return (
    <GroupSize.Provider value={value}>
      {/* biome-ignore lint/a11y/useSemanticElements: a key combination is no form's fieldset, which brings a frame and disables what it holds */}
      {/* biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: a kbd is no control; a kbd of kbds is HTML's key combination, said to a reader as one named group */}
      <kbd
        data-slot="shortcut-key-group"
        role="group"
        className={cn('inline-flex w-fit items-center whitespace-nowrap', GROUP_GAP[value], className)}
        {...props}
      />
    </GroupSize.Provider>
  );
}

/** The props `ShortcutKeyGroup` takes, by name. */
export type ShortcutKeyGroupProps = ComponentProps<typeof ShortcutKeyGroup>;

/**
 * The joiner's classes by size: the text colour faded to 40 %, one line, never selected. `md` (ours): 13/16, 4 px
 * from its keys. `lg`: 14/20, 4 px from its keys (the group's 6 px less 2 px each side).
 */
const SEPARATOR: Record<ShortcutKeySize, string> = {
  md: 'text-base leading-4',
  lg: '-mx-0.5 text-lg leading-5',
};

/**
 * The faint joiner between two chords in a `ShortcutKeyGroup` — a comma by default, or your own word ("or", "then").
 * It is read with the keys.
 */
export function ShortcutKeySeparator({ className, children = ',', ...props }: ComponentProps<'span'>) {
  const size = useContext(GroupSize) ?? 'md';
  return (
    <span
      data-slot="shortcut-key-separator"
      className={cn(
        'shrink-0 font-sans font-normal text-foreground opacity-40 cursor-default select-none',
        SEPARATOR[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/** The props `ShortcutKeySeparator` takes, by name. */
export type ShortcutKeySeparatorProps = ComponentProps<typeof ShortcutKeySeparator>;
