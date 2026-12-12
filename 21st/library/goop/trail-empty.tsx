'use client';

// Empty: what a view or a section shows when it holds nothing: its words and its actions, in parts (Empty, EmptyHeader,
// EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent). Three looks:
//   the empty row (`variant="outline"`): a white card with 10 px corners on the theme's ring and shadow, 16 px padding
//   and at least 60 px tall, one grey line of words;
//   the empty row with its action: the same row, its action (a quiet 32 px button with a plus) at its end, 12 px off
//   the words;
//   the empty slot (`variant="default"`): no fill, a hairline border in the border grey, 16 px padding, one quiet
//   action with its icon in the middle.
// The actions are the caller's, the theme's Button in an EmptyContent (this module draws no button, link or icon); the
// card, the slot, the words' column, its rows and the actions' row are the empty state's own. EmptyMedia is a bare
// holder for the caller's picture (the theme ships no illustrations). The section around it places it.
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ComponentProps, createContext, useContext } from 'react';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The root, its container's width. `outline` is the card the row sits in (the framed white card; Card and Item call it
 * `outline` too): 10 px corners, the white fill, the theme's ring and shadow and its own dark shadow, in dark the
 * Card's 1 px border in the resting border colour, no padding of its own. `default` is the slot: no fill, a hairline
 * border in the border grey, 16 px padding, its content centred.
 */
export const emptyVariants = cva('w-full', {
  variants: {
    variant: {
      default: 'flex items-center justify-center p-4 rounded-card border-half border-hairline-subtle',
      outline: ['rounded-card bg-background ring-half ring-hairline-subtle shadow-xs dark:ring dark:ring-border'].join(
        ' ',
      ),
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The row the card holds, an element of its own: 16 px padding, at least 60 px tall, its words at the start and its
 * actions at the end 12 px apart; below the theme's narrow step (`--breakpoint-narrow`) the padding narrows to 10.67 px
 * and the gap to 8.
 */
const EMPTY_ROW = [
  'flex items-center justify-between gap-3 relative min-h-15 p-4 rounded-card',
  'max-narrow:px-2.5',
  'max-narrow:gap-2',
].join(' ');

/**
 * The actions' row by variant: in the card's row (`outline`) 4 px apart and kept whole, the trailing action 6 px into
 * the row's padding (the quiet button's wash reaches past its words); in the slot (`default`) 8 px apart, centred. The
 * holder itself reaches into the padding, never its last button: a button pulled out by a margin is wider than the
 * holder its width makes, and a button no wider than its holder would then cut its own words by those 6 px though the
 * row had room.
 */
const emptyContentVariants = cva('flex', {
  variants: {
    variant: {
      default: 'items-center gap-2',
      outline: 'shrink-0 relative min-w-0 gap-1 -me-1.5',
    },
  },
  defaultVariants: { variant: 'default' },
});

type EmptyVariant = NonNullable<VariantProps<typeof emptyVariants>['variant']>;

/** The root's variant, handed to its parts so a caller writes it once. */
const EmptyContext = createContext<EmptyVariant>('default');

/**
 * An empty state, what a view or a section shows when it holds nothing yet, with a line of help and an action to add
 * the first item.
 * What a view or a section shows when it holds nothing: `variant="outline"` (the row: a framed white card whose row holds
 * the words at the start and the actions at the end) or `variant="default"` (the slot: a hairline edge, its content
 * centred).
 * Holds an `EmptyHeader` (its words) and an `EmptyContent` (its actions, the theme's Buttons). `className` and the
 * caller's props reach the root, which is its caller's width. The row is two elements, the card and its row, so the
 * root takes no `asChild`.
 */
export function Empty({
  className,
  variant,
  children,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof emptyVariants>) {
  const kind = variant ?? 'default';
  return (
    <EmptyContext.Provider value={kind}>
      <div data-slot="empty" data-variant={kind} className={cn(emptyVariants({ variant: kind }), className)} {...props}>
        {kind === 'outline' ? (
          <div data-slot="empty-row" className={EMPTY_ROW}>
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    </EmptyContext.Provider>
  );
}

/** The props `Empty` takes, by name. */
export type EmptyProps = ComponentProps<typeof Empty>;

/** The words' column: it takes what the actions leave, its rows 2 px apart. */
export function EmptyHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-header"
      className={cn('flex flex-col flex-wrap grow min-w-0 gap-0.5', className)}
      {...props}
    />
  );
}

/** The props `EmptyHeader` takes, by name. */
export type EmptyHeaderProps = ComponentProps<typeof EmptyHeader>;

/** The caller's picture or icon: a bare holder, no look of its own. */
export function EmptyMedia({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="empty-media" className={cn('flex shrink-0 items-center justify-center', className)} {...props} />
  );
}

/** The props `EmptyMedia` takes, by name. */
export type EmptyMediaProps = ComponentProps<typeof EmptyMedia>;

/**
 * The few words: 13 px at weight 450 in grey on its normal line height. `asChild` sets them on the caller's own element
 * (a heading of the page's level).
 */
export function EmptyTitle({
  className,
  asChild = false,
  ...props
}: ComponentProps<'div'> & {
  /** Draw the title on the caller's own element (a heading), merging the title's props onto it. */
  asChild?: boolean;
}) {
  const Root = asChild ? Slot.Root : 'div';
  return (
    <Root
      data-slot="empty-title"
      className={cn('text-base leading-auto font-book text-muted-foreground text-start', className)}
      {...props}
    />
  );
}

/** The props `EmptyTitle` takes, by name. */
export type EmptyTitleProps = ComponentProps<typeof EmptyTitle>;

/**
 * One short sentence under the title saying why the space is empty or what to do next.
 *
 * A line under the title: 12 px at weight 450 in the same grey, on its normal line height.
 */
export function EmptyDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="empty-description"
      className={cn('text-sm leading-auto font-book text-muted-foreground text-left', className)}
      {...props}
    />
  );
}

/** The props `EmptyDescription` takes, by name. */
export type EmptyDescriptionProps = ComponentProps<typeof EmptyDescription>;

/**
 * The row of actions under the words; put the theme's Buttons in it, spaced to match the empty state.
 *
 * The actions' row: the theme's Buttons, spaced by the root's variant.
 */
export function EmptyContent({ className, ...props }: ComponentProps<'div'>) {
  const variant = useContext(EmptyContext);
  return <div data-slot="empty-content" className={cn(emptyContentVariants({ variant }), className)} {...props} />;
}

/** The props `EmptyContent` takes, by name. */
export type EmptyContentProps = ComponentProps<typeof EmptyContent>;
