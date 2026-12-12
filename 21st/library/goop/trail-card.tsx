'use client';

// Card: the framed surface that groups content: the white surface with 10 px corners on the theme's hairline ring and
// soft drop shadow. Two frames:
//   the settings card (`variant="outline"`): no inner padding of its own; its rows (the theme's Field with its
//   hairline) sit on its edge;
//   the tile (`variant="default"`): a button 12 px in, its icon over a column of words (CardText: CardTitle,
//   CardDescription, CardFooter), greying on hover and press, ringed on keyboard focus, its action (CardAction) shown
//   at its top end only then.
// The rows, the controls, the icons and the action's pill are the caller's: the theme's Field, Switch, Button, Badge
// and icons. The card draws its frame, its inner padding, its words' column and their type. A single row standing alone
// in a card is the theme's Item (it draws this frame around one row itself); an empty card row is Empty; a section's
// title and words ABOVE a card belong to the page, outside the frame. A frame may hold a header INSIDE it (a list of
// sessions, for example): `CardHeader` is a banner over its rows, its title the card's own CardTitle on the caller's
// heading, its action the theme's Button, and at its start, when the caller gives one, a `CardMedia` (a progress ring,
// an avatar, an icon tile) with the title and description beside it. Under it, the outline card's two insides:
// `CardContent`, its own words or content on the card's inset, and the theme's `CardList` (card-list.tsx), its rows
// (the theme's Item rows) edge to edge, their words and their hairlines on the same inset, with the theme's Empty row
// when it holds none.
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { CardGutter } from '@/lib/goop/trail/card-gutter';
import { withCutTitle } from '@/lib/goop/trail/cut-title';
import { cn } from '@/lib/goop/trail/utils';

/**
 * Both frames: 10 px corners, the white fill and the theme's ring and drop shadow (dark: its own drop shadow). In dark
 * the border is 1 px in the resting border colour (color.border), so the card's edge stays visible on a page of the
 * same colour: 1.42:1 on the page, 1.53:1 on the app frame's panel, quieter than a field's border. `default` is the
 * tile's 12 px padding, a column 12 px apart; on a button or a link (the tile is a button) it greys on hover, press and
 * keyboard focus, with a 1 px accent ring on focus. `outline` has no padding: its rows sit on its edge (the framed
 * white card; Item and Empty call it `outline` too).
 */
export const cardVariants = cva(
  [
    'group/card relative w-full min-w-0 rounded-card bg-background ring-half ring-hairline-subtle shadow-xs text-accent-foreground',
    'dark:ring dark:ring-border',
    // A card on a button or a link is the touch size at least on a touch screen (lib/touch-kit.ts's TOUCH_BOX, on the
    // control alone): a one-line tile is 40 px.
    '[&:is(a,button)]:touch:min-h-control-touch',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'flex flex-col gap-3 p-3 text-start',
          // A disabled tile takes no wash on hover or press (its fade below is its whole look).
          '[&:is(a,button)]:not-disabled:hover:tinted-background [&:is(a,button)]:not-disabled:active:tinted-background',
          '[&:is(a,button)]:focus-visible:outline-solid [&:is(a,button)]:focus-visible:outline-1',
          '[&:is(a,button)]:focus-visible:outline-ring [&:is(a,button)]:focus-visible:tinted-background',
          // A disabled tile fades whole.
          'disabled:opacity-disabled-soft',
        ].join(' '),
        // The rows under a header start under its rule, so the first row's top corners are square; the header takes the
        // card's.
        outline: [
          '[&>[data-slot=card-header]+ul>[data-slot=item]:first-child]:rounded-t-none',
          // The whole outline card on the caller's button or link: its words at the start, the tile's wash on hover and
          // press, its 1 px ring on keyboard focus, its fade when disabled.
          '[&:is(a,button)]:text-start',
          '[&:is(a,button)]:not-disabled:hover:tinted-background [&:is(a,button)]:not-disabled:active:tinted-background',
          '[&:is(a,button)]:focus-visible:outline-solid [&:is(a,button)]:focus-visible:outline-1',
          '[&:is(a,button)]:focus-visible:outline-ring [&:is(a,button)]:focus-visible:tinted-background',
          '[&:is(a,button)]:disabled:opacity-disabled-soft',
        ].join(' '),
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type CardVariant = NonNullable<VariantProps<typeof cardVariants>['variant']>;

/**
 * A framed surface that holds one piece of content or a list of settings rows; to set several cards out in a grid, use
 * CardGrid. The framed surface: `variant="outline"` holds a settings list's rows on its edge, `variant="default"` (the tile) holds a
 * glyph, CardAction and CardText 12 px in. `asChild` draws the card on the caller's own element — the button or link
 * the whole tile is.
 * @compose
 * CardText is the tile's column of words, with no inside of its own: the tile holds it 12 px in. An outline card's own
 * content (words, MetaFacts, meters) goes under its CardHeader in a `CardContent`, never in a CardText or a hand-padded
 * `div`. An outline card's Item rows go in a `CardList` (each an `Item asChild` on an `li`; a whole row as a link:
 * `ItemOverlay asChild` round the `a`), never a bare `ul`; with no rows, its `empty` words show. An outline card's Table
 * goes straight under its CardHeader, never in a CardContent: it takes the card's gutter by itself. A settings card's rows
 * are Fields, not Items: `Card variant="outline" asChild` round a `ul`, each a `Field as="li"`, no CardList. A
 * CardHeader holds only its parts, straight in it (no `div` round the title and description): a `CardMedia` first (a
 * ring, an avatar or an icon tile), its `CardTitle`, a `CardDescription` and its action (a `CardAction` or a Button).
 * CardHeader is the outline card's: in a tile its title stands 16 px further in than the tile's words. A whole tile as
 * a button: `Card asChild` round the caller's `button type="button"`, a CardText in it. A whole outline card as a
 * button: `Card variant="outline" asChild` round the button, its words in a CardText with
 * `className="p-4 max-narrow:p-2.5"` (no CardHeader); never round an outline card whose rows hold controls of their
 * own. A border of your own in place of the card's edge takes it away: `ring-0 dark:ring-0`.
 */
export function Card({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<'div'> &
  VariantProps<typeof cardVariants> & {
    /** Draw the card on your own element (the button or link a tile is). */
    asChild?: boolean;
  }) {
  const value: CardVariant = variant ?? 'default';
  const Root = asChild ? Slot.Root : 'div';
  return (
    // A Table straight in the outline card, given no gutter, takes the card's (lib/card-gutter.ts); the tile's padding
    // is its own inset, so a table in a tile keeps none.
    <CardGutter value={value === 'outline' ? 'card' : undefined}>
      <Root
        data-slot="card"
        data-variant={value}
        className={cn(cardVariants({ variant: value }), className)}
        {...props}
      />
    </CardGutter>
  );
}

/** The props `Card` takes, by name. */
export type CardProps = ComponentProps<typeof Card>;

/**
 * The tile's action at its top end (12 px in from the top and the end, its items 6 px apart). `reveal` shows it only on
 * hover, press or keyboard focus on the card (hidden at rest); on a touch screen, where no finger hovers, it stands at
 * rest.
 */
export function CardAction({
  className,
  reveal = false,
  ...props
}: ComponentProps<'span'> & {
  /**
   * Hidden at rest, shown under the pointer, the press or the keyboard's focus on the card; shown on a touch screen.
   */
  reveal?: boolean;
}) {
  return (
    <span
      data-slot="card-action"
      data-reveal={reveal ? '' : undefined}
      className={cn(
        'absolute top-3 end-3 flex items-start gap-1.5',
        // On a touch screen two 28 px icon buttons 6 px apart (a checklist's collapse and close) would lay their 44 px
        // squares over each other's 8 px: each is cut 6 px on the side facing the other (lib/touch-kit.ts, on the 2 px
        // grid), so the squares stop 2 px short of each other and never overlap, and the nearer button takes the tap.
        'touch:[&>[data-slot=icon-button]:has(+[data-slot=icon-button])]:[--touch-cut-end:--spacing(1.5)]',
        'touch:[&>[data-slot=icon-button]+[data-slot=icon-button]]:[--touch-cut-start:--spacing(1.5)]',
        // On a touch screen no finger hovers, so a revealed action stands at rest there (lib/touch-kit.ts's `touch:`).
        reveal && 'hidden group-hover/card:flex group-active/card:flex group-focus-visible/card:flex touch:flex',
        className,
      )}
      {...props}
    />
  );
}

/** The props `CardAction` takes, by name. */
export type CardActionProps = ComponentProps<typeof CardAction>;

/** The tile's column of words: 4 px apart, taking the card's width (its CardTitle, CardDescription and CardFooter). */
export function CardText({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="card-text" className={cn('flex min-w-0 flex-col gap-1', className)} {...props} />;
}

/** The props `CardText` takes, by name. */
export type CardTextProps = ComponentProps<typeof CardText>;

/**
 * The header inside the list frame, above its rows (a `header`, the banner): its title and its action at its two ends,
 * centred, 16 px in and 16 px apart, at least 60 px tall, with a 0.5 px rule in the border grey under it across the
 * card; at or below 640 px, 10.67 px in, 8 px apart, at least 50 px. Its title is CardTitle on the caller's heading,
 * its action the caller's (the theme's Button, or several in one CardAction, which stands in the bar's flow at its
 * end). As the frame's last part (a header-only frame) it draws no rule: the
 * frame's ring is its foot. A CardDescription in it takes its own line under the title and the action, 4 px below them
 * (the tile's words' gap); there the title and the description wrap and are never cut (on a phone a title beside its
 * description would be cut to a few letters); a long title wraps beside the action, which stays at its first line's
 * end. There a CardAction keeps a control's height (28 px; a Button's touch size on a touch screen) with the title's
 * first line centred in it, so a button keeps the inset above it and stands clear of the description. Beside an action
 * with no description, the title keeps 2 px under it, so
 * its heading stands 1 px above the bar's middle. A title alone in its bar (a status count) is the heading alone there,
 * with no 2 px.
 *
 * With a CardMedia first, the bar is three columns: the media at the start, centred on the title and description
 * stacked beside it (on the title's line when there is no description); the words 16 px after it (8 px at or below
 * 640 px, the bar's own gap, the step a picture keeps from its words in the theme's Item rows); the description 4 px
 * under the title; the action at the end. A CardAction stays on the title's first line however many lines the title
 * wraps to (a Button put straight in the bar centres on the whole title instead: put it in a CardAction). The words
 * never wrap under the media or the action, and a media taller than the words makes the bar taller, its padding and
 * rule unchanged.
 *
 * Only its parts are placed: the title stays first in its words' column, and the description under it, whatever the
 * order they are written in; any other child stands at the bar's end, where the action does.
 */
export function CardHeader({ className, ...props }: ComponentProps<'header'>) {
  return (
    // a dialog its action opens holds a table on the dialog's own inset, never the card's gutter
    <CardGutter value={undefined}>
      <header
        data-slot="card-header"
        className={cn(
          'flex items-center justify-between gap-4 p-4 min-h-15',
          'border-b-half border-hairline-subtle last:border-b-0',
          'max-narrow:gap-2 max-narrow:min-h-12.5',
          'max-narrow:p-2.5',
          'has-[>[data-slot=card-description]]:flex-wrap has-[>[data-slot=card-description]]:gap-y-1',
          // Over a description a long title wraps BESIDE its action, never pushing it to a line of its own: the title takes
          // the room the action leaves.
          'has-[>[data-slot=card-description]]:*:data-[slot=card-title]:flex-1 has-[>[data-slot=card-description]]:*:data-[slot=card-title]:min-w-0',
          CARD_HEADER_ACTION_LINE,
          'not-has-[>[data-slot=card-description]]:has-[>:nth-child(2)]:*:data-[slot=card-title]:mb-0.5',
          '*:data-[slot=card-title]:whitespace-normal',
          '*:data-[slot=card-description]:basis-full *:data-[slot=card-description]:line-clamp-none',
          // Placed by part, not by order: the title takes the room after anything put before it, the description goes
          // last, and a CardAction joins the bar's flow at its end (in a tile it stands in the corner).
          '*:data-[slot=card-title]:me-auto *:data-[slot=card-description]:order-last *:data-[slot=card-action]:static',
          CARD_HEADER_MEDIA,
          className,
        )}
        {...props}
      />
    </CardGutter>
  );
}

/** The props `CardHeader` takes, by name. */
export type CardHeaderProps = ComponentProps<typeof CardHeader>;

/**
 * A CardAction over a description (no CardMedia) stays on the title's first line and keeps a control's room: its box
 * is the compact control's height at the header's top, and the title's first line stands centred in that same height
 * (padded down to it, at least that tall), so a button keeps the header's inset above it and the description's step
 * under it, and a long title still wraps beside it. On a touch screen a Button grows to the touch size, and the box and
 * the title with it.
 */
const CARD_HEADER_ACTION_LINE = [
  'has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:*:data-[slot=card-action]:self-start',
  'has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:*:data-[slot=card-action]:items-center',
  'has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:*:data-[slot=card-action]:h-control-sm',
  'has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:has-[>[data-slot=card-action]]:*:data-[slot=card-title]:min-h-control-sm',
  'has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:has-[>[data-slot=card-action]]:*:data-[slot=card-title]:pt-[calc((var(--spacing-control-sm)-1lh)/2)]',
  'touch:has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:has-[>[data-slot=card-action]>[data-slot=button]]:*:data-[slot=card-action]:h-control-touch',
  'touch:has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:has-[>[data-slot=card-action]>[data-slot=button]]:*:data-[slot=card-title]:min-h-control-touch',
  'touch:has-[>[data-slot=card-description]]:not-has-[>[data-slot=card-media]]:has-[>[data-slot=card-action]>[data-slot=button]]:*:data-[slot=card-title]:pt-[calc((var(--spacing-control-touch)-1lh)/2)]',
].join(' ');

/**
 * The header with a CardMedia: a grid of three columns (the media, the words, the action) on the bar's own gap, and
 * four rows — an even share of the room above, the title's line, the description's line, an even share below — so the
 * media, spanning them all, stays centred on the words however tall either is; every other child stands on the title's
 * line, the words' column taken by the title (or by the caller's column holding it) and the description.
 */
const CARD_HEADER_MEDIA = [
  'has-[>[data-slot=card-media]]:grid has-[>[data-slot=card-media]]:grid-cols-[auto_minmax(0,1fr)_auto]',
  'has-[>[data-slot=card-media]]:grid-rows-[1fr_auto_auto_1fr] has-[>[data-slot=card-media]]:gap-y-0',
  'has-[>[data-slot=card-media]]:*:row-start-2',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-media]:col-start-1',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-media]:row-[1/-1]',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-title]:col-start-2',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-description]:col-start-2',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-description]:row-start-3',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-description]:mt-1',
  'has-[>[data-slot=card-media]]:*:has-[[data-slot=card-title]]:col-start-2',
  'has-[>[data-slot=card-media]]:*:has-[[data-slot=card-title]]:row-[2/4]',
  // The CardAction on the title's FIRST line however many lines the title wraps to: a box one title line tall at the
  // line's top (the title's type, so `1lh` is its line), its buttons centred on it and reaching past it.
  'has-[>[data-slot=card-media]]:*:data-[slot=card-action]:self-start',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-action]:h-lh',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-action]:items-center',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-action]:text-base',
  'has-[>[data-slot=card-media]]:*:data-[slot=card-action]:leading-auto',
].join(' ');

/**
 * The header's picture at its start: a progress ring, an avatar or an icon tile, its own size kept (never shrinking),
 * centred on the title and description beside it. Put it first in a CardHeader.
 */
export function CardMedia({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-media"
      className={cn('flex shrink-0 items-center justify-center self-center', className)}
      {...props}
    />
  );
}

/** The props `CardMedia` takes, by name. */
export type CardMediaProps = ComponentProps<typeof CardMedia>;

/**
 * The body's inset and its hairline over a part under it: CardContent's look. A body of words (nothing in it but words
 * and inline phrasing: a link, strong, em, code, a time) sets them in its header description's type, 12 px at weight
 * 450 in grey on 18 px lines: the card's own words under its title are one step, never the page's size. Only such a
 * body: on a body holding the theme's parts (a Meter, MetaFacts, a Field, an Alert) the type would reach the parts that
 * inherit theirs.
 */
const CARD_BODY = [
  'relative min-w-0 p-4 max-narrow:px-2.5',
  'not-last:after:absolute not-last:after:inset-x-4 not-last:after:bottom-0 not-last:after:h-hairline',
  'not-last:after:bg-hairline-subtle max-narrow:not-last:after:inset-x-2.5',
  '[&:not(:has(>:not(a,b,strong,em,i,code,time,br)))]:text-sm',
  '[&:not(:has(>:not(a,b,strong,em,i,code,time,br)))]:leading-normal',
  '[&:not(:has(>:not(a,b,strong,em,i,code,time,br)))]:font-book',
  '[&:not(:has(>:not(a,b,strong,em,i,code,time,br)))]:text-muted-foreground',
].join(' ');

/**
 * The card's padded body: the outline card's own content (words, facts, a meter) under its CardHeader, on the card's
 * inset: 16 px in on every side, at or below 640 px 10 px in at its sides (the header's and the rows' inset), a block
 * with no layout of its own. Words put straight in it (a link, strong or code among them) take the header
 * description's type, 12 px at weight 450 in grey on 18 px lines; the theme's parts in it keep their own. Followed by another part (a CardList), it draws a hairline under it on the same inset, as
 * the rows do between them. Not the tile's column of words: that is CardText (a CardTitle put straight in a CardContent
 * stands 16 px further in than a tile's words).
 */
export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  // the body is padded already: a table in it keeps no gutter of its own
  return (
    <CardGutter value={undefined}>
      <div data-slot="card-content" className={cn(CARD_BODY, className)} {...props} />
    </CardGutter>
  );
}

/** The props `CardContent` takes, by name. */
export type CardContentProps = ComponentProps<typeof CardContent>;

/**
 * The title: 13 px medium in the page's text colour on its normal line height, cut with an ellipsis; while cut, its
 * whole words are its `title` on hover. `asChild` draws it on the caller's heading (the header's `h3`).
 */
export function CardTitle({
  className,
  asChild = false,
  onPointerEnter,
  ...props
}: ComponentProps<'span'> & {
  /** Draw the title on the caller's own heading (the header's `h3`), merging the title's props onto it. */
  asChild?: boolean;
}) {
  const Root = asChild ? Slot.Root : 'span';
  return (
    <Root
      data-slot="card-title"
      className={cn('block truncate text-base leading-auto font-medium', className)}
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `CardTitle` takes, by name. */
export type CardTitleProps = ComponentProps<typeof CardTitle>;

/**
 * A muted line or two under the card's title that says what the card holds: 12 px at weight 450 in grey on 18 px lines,
 * two at most.
 */
export function CardDescription({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="card-description"
      className={cn('line-clamp-2 text-sm leading-normal font-book text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `CardDescription` takes, by name. */
export type CardDescriptionProps = ComponentProps<typeof CardDescription>;

/**
 * A small grey line of words, not a footer bar: the tile's meta line under its description (a date, a count), or a
 * closing note at a card's end ("New here? Create an account"); never a row of actions. 8 px below the description
 * (its 4 px plus the column's), 12 px at weight 450 in grey on an 18 px line, its items 8 px apart and centred.
 */
export function CardFooter({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="card-footer"
      className={cn('mt-1 flex items-center gap-2 text-sm leading-normal font-book text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `CardFooter` takes, by name. */
export type CardFooterProps = ComponentProps<typeof CardFooter>;
