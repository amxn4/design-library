'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { CardGutter } from '@/lib/goop/meadow/card-gutter';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

const RAISE =
  'shadow-[0px_0px_0px_1px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_1px_1px_-0.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_3px_3px_-1.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_6px_6px_-3px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_12px_12px_-6px_color-mix(in_srgb,var(--scrim)_16.3%,transparent),_0px_24px_24px_-12px_color-mix(in_srgb,var(--scrim)_16.3%,transparent)]';

const FEINT =
  'shadow-[0px_1px_2px_0px_color-mix(in_srgb,var(--scrim)_16.7%,transparent),_0px_2px_6px_0px_color-mix(in_srgb,var(--scrim)_33.3%,transparent)]';

export const cardVariants = cva(
  [
    'group/card relative flex w-full min-w-0 flex-col rounded-xl bg-card text-card-foreground dark:bg-accent',
    RAISE,
    // A card on a button or a link is the touch size at least on a touch screen: a one-line tile is 44 px.
    '[&:is(a,button)]:touch:min-h-control-touch',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'gap-3 p-3 [&:is(a,button)]:text-start',
          // On a button or a link: the outline button's wash under the pointer and the press, the theme's ring on
          // keyboard focus and the disabled fade.
          '[&:is(a,button)]:cursor-pointer',
          '[&:is(a,button)]:not-disabled:hover:bg-background [&:is(a,button)]:not-disabled:active:bg-background',
          'dark:[&:is(a,button)]:not-disabled:hover:bg-secondary dark:[&:is(a,button)]:not-disabled:active:bg-secondary',
          '[&:is(a,button)]:transition-[background-color] [&:is(a,button)]:motion-press',
          '[&:is(a,button)]:focus-visible:outline-solid [&:is(a,button)]:focus-visible:outline-2',
          '[&:is(a,button)]:focus-visible:outline-offset-2 [&:is(a,button)]:focus-visible:outline-ring',
          'disabled:cursor-default disabled:opacity-50',
        ].join(' '),
        // The settings card: the theme's Field rows (`Field as="li"`) straight in it (the card on their `ul`) or in a
        // `ul` straight in it. Each row 12 px in on every side, the panel's inset, as a CardList's rows are; between rows
        // the panel's divider edge to edge (the field's own rule, recoloured) in place of the page section's 32 px, its
        // hairline and 32 px more; a list after another part a divider above it, as a CardList draws. Named by the
        // row's orientation, so these outweigh the field's own page rhythm; a Field on the page keeps it.
        outline: [
          '[&>[data-slot=field][data-orientation=horizontal]]:p-3',
          '[&>[data-slot=field][data-orientation=horizontal]]:mb-0',
          '[&>[data-slot=field][data-orientation=horizontal]]:border-border',
          '[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]]:p-3',
          '[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]]:mb-0',
          '[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]]:border-border',
          '[&>ul:has(>[data-slot=field]):not(:first-child)]:border-t',
          '[&>ul:has(>[data-slot=field])]:border-border',
          '[&>[data-slot=field][data-orientation=horizontal]_[data-slot=field-label]]:text-lg',
          '[&>[data-slot=field][data-orientation=horizontal]_[data-slot=field-label]]:leading-4.5',
          '[&>[data-slot=field][data-orientation=horizontal]_[data-slot=field-label]]:font-medium',
          '[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]_[data-slot=field-label]]:text-lg',
          '[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]_[data-slot=field-label]]:leading-4.5',
          '[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]_[data-slot=field-label]]:font-medium',
          // In dark a bordered select's edge and a segmented control's frame and lines are the accent grey, the dark
          // card's own fill, where they vanish (card's eye, 3 Dec): in a row here they take the next grey up, the
          // secondary, as a ring on the dark card does; a danger edge and a control that is off keep their own.
          'dark:[&>[data-slot=field][data-orientation=horizontal]_[data-slot=select-trigger][data-shape=field]:not([aria-invalid=true])]:border-secondary',
          'dark:[&>[data-slot=field][data-orientation=horizontal]_[data-slot=segmented-control]:not([aria-invalid=true],[data-disabled])]:border-secondary',
          'dark:[&>[data-slot=field][data-orientation=horizontal]_[data-slot=segmented-control-item]]:border-secondary',
          'dark:[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]_[data-slot=select-trigger][data-shape=field]:not([aria-invalid=true])]:border-secondary',
          'dark:[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]_[data-slot=segmented-control]:not([aria-invalid=true],[data-disabled])]:border-secondary',
          'dark:[&>ul:not([data-slot=card-list])>[data-slot=field][data-orientation=horizontal]_[data-slot=segmented-control-item]]:border-secondary',
        ].join(' '),
        tray: [
          'overflow-hidden rounded-2xl bg-background dark:bg-muted',
          '*:data-[slot=card-header]:px-3 *:data-[slot=card-header]:py-2 *:data-[slot=card-header]:gap-x-1.5',
          '*:data-[slot=card-header]:text-muted-foreground',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:text-base',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:leading-4',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:font-book',
          '[&>[data-slot=card-header]>[data-slot=card-action]]:-my-0.5',
        ].join(' '),
        filled: [
          'border border-muted bg-muted shadow-none dark:border-accent dark:bg-accent',
          '*:data-[slot=card-header]:p-4',
          // The title 14/20 at 530; the line under it 13/16 at 530 in the muted grey, 2 px into the title's line.
          '[&>[data-slot=card-header]>[data-slot=card-title]]:leading-5',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:-mt-1',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:text-base',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:leading-4',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:font-medium',
          // With a media (the 36 px avatar), the media and the action are centred on both lines of words, the action
          // 8 px further in from the end.
          '[&>[data-slot=card-header]:has(>[data-slot=card-media])>[data-slot=card-media]]:[grid-area:1/1/3/2]',
          '[&>[data-slot=card-header]:has(>[data-slot=card-media])>[data-slot=card-description]]:[grid-area:2/2/3/3]',
          '[&>[data-slot=card-header]:has(>[data-slot=card-media])>[data-slot=card-action]]:[grid-area:1/3/3/4]',
          '[&>[data-slot=card-header]>[data-slot=card-action]]:my-0 [&>[data-slot=card-header]>[data-slot=card-action]]:me-2',
          '*:data-[slot=card-content]:flex *:data-[slot=card-content]:flex-col *:data-[slot=card-content]:gap-5',
          '*:data-[slot=card-content]:p-5 *:data-[slot=card-content]:border-input',
          '[&>[data-slot=card-content]>*]:flex [&>[data-slot=card-content]>*]:items-start',
          '[&>[data-slot=card-content]>*]:justify-between [&>[data-slot=card-content]>*]:gap-2',
          '[&>[data-slot=card-content]>*>[data-slot=card-text]]:max-w-lg',
          '[&>[data-slot=card-content]>*>[data-slot=card-text]>[data-slot=card-title]]:leading-5',
          '[&>[data-slot=card-content]>*>[data-slot=card-text]>[data-slot=card-description]]:text-lg',
          '[&>[data-slot=card-content]>*>[data-slot=card-text]>[data-slot=card-description]]:leading-5',
          '[&>[data-slot=card-content]>*>[data-slot=card-text]>[data-slot=card-description]]:line-clamp-none',
        ].join(' '),
        cover: [
          'isolate overflow-hidden border border-accent bg-accent shadow-none',
          'before:absolute before:inset-0 before:-z-10',
          'before:bg-[radial-gradient(circle,var(--hairline)_1px,transparent_2px)]',
          'before:bg-size-[calc(var(--spacing)*6)_calc(var(--spacing)*6)]',
          'after:absolute after:inset-0 after:-z-10 after:bg-linear-to-t',
          'after:from-background after:to-background/20 dark:after:from-accent dark:after:to-accent/20',
          // The band: 176 px, the picture 28 px in and centred on its height (the picture's 33 px above and below).
          '*:data-[slot=card-media]:h-44 *:data-[slot=card-media]:justify-start *:data-[slot=card-media]:px-7',
          // The picture as the band's control (the caller's Avatar on a button): the pointer, the theme's keyboard
          // ring 2 px off its round edge, and the scrim fading in over it under the pointer and while its menu is open.
          '[&>[data-slot=card-media]>:is(a,button)]:relative [&>[data-slot=card-media]>:is(a,button)]:cursor-pointer',
          '[&>[data-slot=card-media]>:is(a,button)]:outline-none',
          '[&>[data-slot=card-media]>:is(a,button)]:focus-visible:outline-solid',
          '[&>[data-slot=card-media]>:is(a,button)]:focus-visible:outline-2',
          '[&>[data-slot=card-media]>:is(a,button)]:focus-visible:outline-offset-2',
          '[&>[data-slot=card-media]>:is(a,button)]:focus-visible:outline-ring',
          '[&>[data-slot=card-media]>:is(a,button)]:after:absolute [&>[data-slot=card-media]>:is(a,button)]:after:inset-0',
          '[&>[data-slot=card-media]>:is(a,button)]:after:rounded-full [&>[data-slot=card-media]>:is(a,button)]:after:bg-scrim',
          '[&>[data-slot=card-media]>:is(a,button)]:after:opacity-0',
          '[&>[data-slot=card-media]>:is(a,button)]:after:transition-opacity',
          '[&>[data-slot=card-media]>:is(a,button)]:after:motion-hover',
          '[&>[data-slot=card-media]>:is(a,button):hover]:after:opacity-100',
          '[&>[data-slot=card-media]>:is(a,button)[data-state=open]]:after:opacity-100',
          // The words: 32 px in at the sides and the foot, none above (the band holds the room); the name 20/20 at
          // the semibold weight; the email 16/16 at 530 in the muted grey, 6 px under it, both on one line, cut short.
          '*:data-[slot=card-header]:px-8 *:data-[slot=card-header]:pt-0 *:data-[slot=card-header]:pb-8',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:text-xl',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:leading-5',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:font-semibold',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:whitespace-nowrap',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:mt-1',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:text-[16px]',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:leading-4',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:font-medium',
          '[&>[data-slot=card-header]>[data-slot=card-description]]:line-clamp-1',
        ].join(' '),
        promo: [
          '@container/promo min-h-57.5 flex-row overflow-clip dark:bg-card',
          FEINT,
          // The words' column: 24 px in, at the top; it takes the whole card when the picture area is gone.
          '*:data-[slot=card-content]:basis-8/12 *:data-[slot=card-content]:grow *:data-[slot=card-content]:p-6',
          '[&>[data-slot=card-content]>[data-slot=card-text]]:gap-1',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]:first-child]:text-pink-ink',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]:first-child]:font-bold',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]:first-child]:uppercase',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]:first-child]:tracking-[0.05em]',
          // The heading: 18/28 at the semibold weight, wrapping (no type step of the theme is 18 px: a literal).
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:text-[18px]',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:leading-7',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:font-semibold',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:whitespace-normal',
          // A line under the heading (a CardDescription after the title): the muted 14/20 line, never cut.
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]~[data-slot=card-description]]:text-lg',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]~[data-slot=card-description]]:leading-5',
          '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]~[data-slot=card-description]]:line-clamp-none',
          // The actions: 64 px under the words, in the column's flow, 8 px apart, wrapping on a narrow card.
          '[&>[data-slot=card-content]>[data-slot=card-action]]:static [&>[data-slot=card-content]>[data-slot=card-action]]:mt-16',
          '[&>[data-slot=card-content]>[data-slot=card-action]]:flex-wrap',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:h-11',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:gap-2',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:px-5',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:rounded-lg',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:text-lg',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:leading-5',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:font-semibold',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:bg-accent-strong',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:text-foreground',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]:hover:not(:disabled)]:tinted-strong-accent-strong',
          'motion-safe:[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]:active:not(:disabled)]:transform-[scale(0.98)]',
          'dark:[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]]:bg-secondary',
          'dark:[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]:hover:not(:disabled)]:tinted-strong-secondary',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]>svg]:relative',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]>svg]:-top-px',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]>svg]:-ms-1',
          '[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]>svg]:text-icon',
          'dark:[&>[data-slot=card-content]>[data-slot=card-action]>[data-slot=button]>svg]:text-current',
          '*:data-[slot=card-media]:basis-5/12 *:data-[slot=card-media]:shrink *:data-[slot=card-media]:mt-10',
          '*:data-[slot=card-media]:rounded-ss-2xl *:data-[slot=card-media]:rounded-se-none',
          '*:data-[slot=card-media]:rounded-ee-none *:data-[slot=card-media]:rounded-es-none',
          '*:data-[slot=card-media]:border-s *:data-[slot=card-media]:border-t *:data-[slot=card-media]:border-border',
          '*:data-[slot=card-media]:bg-muted',
          '*:data-[slot=card-media]:bg-[radial-gradient(circle,var(--hairline)_1px,transparent_2px)]',
          '*:data-[slot=card-media]:bg-size-[calc(var(--spacing)*6)_calc(var(--spacing)*6)]',
          '*:data-[slot=card-media]:@max-lg/promo:hidden',
        ].join(' '),
      },
      // The tray's two sizes (no other frame has a second one): `md` the settings panes' tray, `sm` the action card.
      size: { md: '', sm: '' },
    },
    compoundVariants: [
      {
        // The settings panes' tray: its raised sheet stands flush with the tray's sides and foot, so of the sheet's
        // ring and drop only the edge over its top shows; the sheet's own paint ends at its sides and its foot, as the
        // tray's clip already drew it, and no drop runs on under the tray's edge (the tray still rounds its corners).
        variant: 'tray',
        size: 'md',
        class: '*:data-[slot=card-sheet]:[clip-path:inset(-1px_0_0)]',
      },
      {
        variant: 'tray',
        size: 'sm',
        class: [
          'rounded-xl dark:bg-accent',
          // The strip: 10 px above and below, 12 px at the sides (36 px), its words in the text colour.
          '*:data-[slot=card-header]:px-3 *:data-[slot=card-header]:py-2.5 *:data-[slot=card-header]:gap-x-1.25',
          '*:data-[slot=card-header]:text-foreground',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:text-sm',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:leading-4',
          '[&>[data-slot=card-header]>[data-slot=card-title]]:font-medium',
          // The mark: a 14 px box with 4 px corners in the caller's colour, its 10 px icon white at 90 %.
          '[&>[data-slot=card-header]>[data-slot=card-media]]:size-3.5',
          '[&>[data-slot=card-header]>[data-slot=card-media]]:rounded-sm',
          '[&>[data-slot=card-header]>[data-slot=card-media]]:text-primary-foreground',
          '[&>[data-slot=card-header]>[data-slot=card-media]>svg]:opacity-90',
          '[&>[data-slot=card-header]>[data-slot=card-action]]:my-0',
          '[&>[data-slot=card-header]>[data-slot=card-action]>hr]:h-3',
          '[&>[data-slot=card-header]>[data-slot=card-action]>hr]:w-px',
          '[&>[data-slot=card-header]>[data-slot=card-action]>hr]:shrink-0',
          '[&>[data-slot=card-header]>[data-slot=card-action]>hr]:border-0',
          '[&>[data-slot=card-header]>[data-slot=card-action]>hr]:bg-input',
          'dark:[&>[data-slot=card-header]>[data-slot=card-action]>hr]:bg-chip',
          '*:data-[slot=card-sheet]:overflow-hidden *:data-[slot=card-sheet]:shadow-none',
          '*:data-[slot=card-sheet]:border-t *:data-[slot=card-sheet]:border-sheet-edge',
          'dark:*:data-[slot=card-sheet]:bg-card',
          // A message at the sheet's foot (the theme's bare Textarea) takes the card's lower corners, so its keyboard
          // ring is never cut; under the draft's rows its top is square, as their washes are, so its wash meets the
          // rule above it and the card's sides with no sliver of sheet in a corner (the owner's 2 Dec look).
          '[&>[data-slot=card-sheet]>[data-slot=textarea]:last-child]:rounded-b-xl',
          '[&>[data-slot=card-sheet]>[data-slot=textarea]:not(:first-child)]:rounded-t-none',
          // A section: 16 px in, its parts touching, 12/16 words in the muted grey; a CardTitle in it 14/20 in the text
          // colour, a CardDescription on the 16 px line, never cut.
          '[&>[data-slot=card-sheet]>[data-slot=card-content]]:gap-0',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]]:p-4',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]]:text-sm',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]]:leading-4',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]]:text-muted-foreground',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]_[data-slot=card-title]]:text-lg',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]_[data-slot=card-title]]:leading-5',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]_[data-slot=card-title]]:text-foreground',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]_[data-slot=card-description]]:leading-4',
          '[&>[data-slot=card-sheet]>[data-slot=card-content]_[data-slot=card-description]]:line-clamp-none',
        ].join(' '),
      },
    ],
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

type CardVariant = NonNullable<VariantProps<typeof cardVariants>['variant']>;

export function Card({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<'div'> &
  VariantProps<typeof cardVariants> & {
    /** Draw the card on the caller's own element (the button or link a tile is), merging the card's props onto it. */
    asChild?: boolean;
  }) {
  const value: CardVariant = variant ?? 'default';
  const Root = asChild ? Slot.Root : 'div';
  return (
    // A Table straight in the outline card, given no gutter, takes the card's (lib/card-gutter.ts); every other frame
    // holds its parts on insets of its own, so a table in it keeps none.
    <CardGutter value={value === 'outline' ? 'card' : undefined}>
      <Root
        data-slot="card"
        data-variant={value}
        data-size={size === 'sm' ? 'sm' : undefined}
        className={cn(cardVariants({ variant: value, size }), className)}
        {...props}
      />
    </CardGutter>
  );
}

/** The props `Card` takes, by name. */
export type CardProps = ComponentProps<typeof Card>;

const HEADER_BUTTON = [
  'relative flex shrink-0 items-center gap-1 rounded-sm whitespace-nowrap',
  'text-sm leading-4 font-medium text-icon cursor-pointer select-none',
  'not-disabled:hover:text-foreground',
  'transition-transform motion-overlay motion-safe:not-disabled:active:transform-[scale(0.98)]',
  'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2',
  'focus-visible:outline-ring',
  'disabled:cursor-default disabled:pointer-events-none',
  TOUCH_HIT,
].join(' ');

/**
 * A quiet button in a card's header strip: an action in a few words ("Send email"), or the close, a 12 px pack icon
 * with an `aria-label` saying what it dismisses. A `button` (`type="button"` unless you say otherwise): give it
 * `onClick`; `disabled` takes no press and no focus, its grey unchanged.
 * @compose
 * In a CardHeader's CardAction, as `<CardHeaderButton onClick={send}>Send email</CardHeaderButton>`, an `hr`, then
 * `<CardHeaderButton aria-label="Dismiss draft" onClick={dismiss}>` holding one pack icon. The card removes nothing
 * itself: on close, take the card away and move the focus to the next one.
 */
export function CardHeaderButton({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return <button type={type} data-slot="card-header-button" className={cn(HEADER_BUTTON, className)} {...props} />;
}

/** The props `CardHeaderButton` takes, by name. */
export type CardHeaderButtonProps = ComponentProps<typeof CardHeaderButton>;

/**
 * The tile's action at its top end (12 px in from the top and the end, its items 8 px apart); in a CardHeader, the
 * header's action at its end, its items 12 px apart, centred on the title's line. `reveal` shows it only on hover, press
 * or keyboard focus on the card.
 */
export function CardAction({
  className,
  reveal = false,
  ...props
}: ComponentProps<'span'> & {
  /** A pointer behaviour: hidden at rest, shown under the pointer, the press or the keyboard's focus on the card. */
  reveal?: boolean;
}) {
  return (
    <span
      data-slot="card-action"
      data-reveal={reveal ? '' : undefined}
      className={cn(
        'absolute top-3 end-3 flex items-center gap-2',
        reveal && 'hidden group-hover/card:flex group-active/card:flex group-focus-visible/card:flex',
        className,
      )}
      {...props}
    />
  );
}

/** The props `CardAction` takes, by name. */
export type CardActionProps = ComponentProps<typeof CardAction>;

export function CardText({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="card-text" className={cn('flex min-w-0 flex-col gap-0.5', className)} {...props} />;
}

/** The props `CardText` takes, by name. */
export type CardTextProps = ComponentProps<typeof CardText>;

/**
 * The panel's header (a `header`) on the card fill, 12 px in on every side, 42 px tall for one line of words; its title
 * at its start and its action at its end, 10 px apart, centred on the title's line. A CardDescription takes its own
 * line under the title and the action, 2 px below them; the title and the description wrap and are never cut. With a
 * CardMedia first (an icon tile, an avatar), the media stands at the start, 10 px before the title and centred on the
 * title's line, the description under the title. Only its parts are placed, whatever the order they are written in:
 * the media first, the title over the description, a column of your own holding the title (and its description) in
 * the title's place, and any other child (a CardAction, the theme's Button) at the header's end. A CardAction there holds the header's controls (a quiet Button, an IconButton) 12 px apart, a 28 px
 * control reaching into the header's padding so the header stays 42 px.
 */
export function CardHeader({ className, ...props }: ComponentProps<'header'>) {
  return (
    // a dialog its action opens holds a table on the dialog's own inset, never the card's gutter
    <CardGutter value={undefined}>
      <header
        data-slot="card-header"
        className={cn(
          'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 p-3',
          // One row of words; a second, 2 px under the title, only when there is a description (an empty second row
          // would take a share of a spanning media's height). The action stays on the title's line; the description runs
          // under both.
          "[grid-template-areas:'title_action']",
          "has-[>[data-slot=card-description]]:[grid-template-areas:'title_action'_'description_description']",
          'has-[>[data-slot=card-description]]:gap-y-0.5',
          'has-[>[data-slot=card-media]]:grid-cols-[auto_minmax(0,1fr)_auto]',
          "has-[>[data-slot=card-media]]:[grid-template-areas:'media_title_action']",
          "has-[>[data-slot=card-media]]:has-[>[data-slot=card-description]]:[grid-template-areas:'media_title_action'_'._description_description']",
          // Every child is the bar's action unless it is one of the placed parts; a column of the caller's holding the
          // title (its title and description in a `div`) takes the title's place, at the header's start (the owner's
          // 2 Dec look: it stood in the action's column, near the card's middle).
          '*:[grid-area:action] *:has-[[data-slot=card-title]]:[grid-area:title]',
          '*:data-[slot=card-title]:[grid-area:title]',
          '*:data-[slot=card-title]:whitespace-normal',
          '*:data-[slot=card-description]:[grid-area:description] *:data-[slot=card-description]:line-clamp-none',
          '*:data-[slot=card-media]:[grid-area:media] *:data-[slot=card-media]:self-center',
          // The action stands in the header's flow at its end, its items 12 px apart; a control up to 28 px tall (the
          // theme's Button) reaches 6 px into the header's padding rather than grow the 42 px header.
          '*:data-[slot=card-action]:static *:data-[slot=card-action]:-my-1.5 *:data-[slot=card-action]:gap-3',
          className,
        )}
        {...props}
      />
    </CardGutter>
  );
}

/** The props `CardHeader` takes, by name. */
export type CardHeaderProps = ComponentProps<typeof CardHeader>;

export function CardMedia({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-media"
      className={cn('flex shrink-0 items-center justify-center rounded-md', className)}
      {...props}
    />
  );
}

/** The props `CardMedia` takes, by name. */
export type CardMediaProps = ComponentProps<typeof CardMedia>;

export function CardSheet({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-sheet"
      className={cn(
        'flex w-full min-w-0 flex-col rounded-t-xl bg-card',
        RAISE,
        '*:data-[slot=card-content]:flex *:data-[slot=card-content]:flex-col *:data-[slot=card-content]:gap-2',
        '*:data-[slot=card-content]:p-5 *:data-[slot=card-content]:border-input',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:text-[16px]',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:leading-6.5',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:font-book',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-title]]:whitespace-normal',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]]:text-lg',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]]:leading-5',
        '[&>[data-slot=card-content]>[data-slot=card-text]>[data-slot=card-description]]:line-clamp-none',
        className,
      )}
      {...props}
    />
  );
}

/** The props `CardSheet` takes, by name. */
export type CardSheetProps = ComponentProps<typeof CardSheet>;

/**
 * What every part under a header draws: a divider above it after another part; the frame's corners where it is the
 * card's first or last part (a row's wash keeps them).
 */
const SHEET = ['min-w-0 border-border', 'not-first:border-t first:rounded-t-xl last:rounded-b-xl'].join(' ');

/**
 * The panel's padded body: its own words or content, 12 px in on every side, its words 14 px on 21 px lines, a long
 * word (a link) broken rather than run past the card; a block with no layout of its own. Not the tile's column of
 * words: that is CardText.
 */
export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  // the body is padded already: a table in it keeps no gutter of its own
  return (
    <CardGutter value={undefined}>
      <div data-slot="card-content" className={cn(SHEET, 'p-3 text-lg wrap-break-word', className)} {...props} />
    </CardGutter>
  );
}

/** The props `CardContent` takes, by name. */
export type CardContentProps = ComponentProps<typeof CardContent>;

export function CardTitle({
  className,
  asChild = false,
  ...props
}: ComponentProps<'span'> & {
  /** Draw the title on the caller's own heading (the header's `h3`), merging the title's props onto it. */
  asChild?: boolean;
}) {
  const Root = asChild ? Slot.Root : 'span';
  return (
    <Root
      data-slot="card-title"
      className={cn('block truncate text-lg leading-4.5 font-medium', className)}
      {...props}
    />
  );
}

/** The props `CardTitle` takes, by name. */
export type CardTitleProps = ComponentProps<typeof CardTitle>;

/**
 * A muted line or two under the card's title that says what the card or the row holds: 12 px in the muted grey on
 * 15 px lines, two at most.
 */
export function CardDescription({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="card-description"
      className={cn('line-clamp-2 text-sm leading-3.75 text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `CardDescription` takes, by name. */
export type CardDescriptionProps = ComponentProps<typeof CardDescription>;

/**
 * A small grey line of words, not a footer bar: the tile's meta line under its description (a date, a count), or a
 * closing note at a CardContent's end; never a row of actions. 6 px below the description (its 4 px plus the
 * column's 2), 12 px in the muted grey on a 15 px line, its items 8 px apart and centred.
 */
export function CardFooter({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="card-footer"
      className={cn('mt-1 flex items-center gap-2 text-sm leading-3.75 text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `CardFooter` takes, by name. */
export type CardFooterProps = ComponentProps<typeof CardFooter>;
