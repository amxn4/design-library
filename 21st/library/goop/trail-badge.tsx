'use client';

// Badge: a status pill. A 24 px pill on a surface fill with a hairline ring, a leading icon and its words
// (`variant="default"`); the see-through pill with a 1 px light border that a tile card shows as its action
// (`variant="outline"`); or a status (`success`, `warning`, `destructive`, `info`): the default pill with a dot, or the
// caller's icon, in the status's hue.
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ComponentProps, Fragment } from 'react';
import { withCutTitle } from '@/lib/goop/trail/cut-title';
import { DIGIT_BOX, DIGIT_IN, DIGIT_OUT, useDigits } from '@/lib/goop/trail/digits';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { boxInk } from '@/lib/goop/trail/icon-box';
import type { Hue } from '@/lib/goop/trail/status-tone';
import { cn } from '@/lib/goop/trail/utils';

/** The four status pills' hues: a status pill wears the hue a StatusMark of the same status wears. */
type PillHue = Extract<Hue, 'green' | 'yellow' | 'red' | 'blue'>;

/**
 * Each status pill's mark, by its hue: the dot's fill and the caller's icon's stroke, one named colour in light and dark
 * (in dark the `-fill` hues are the bright inks). Red is `hue-red` itself, the others their `-fill` cut: on the light
 * pill each reads 3.7:1 or more, where the plain green, yellow and blue read under 3:1. Tailwind builds only class names
 * written whole, so each row is spelt here.
 */
const PILL_MARK: Readonly<Record<PillHue, string>> = {
  green: 'before:bg-hue-green-fill *:data-[slot=badge-icon]:stroke-hue-green-fill',
  yellow: 'before:bg-hue-yellow-fill *:data-[slot=badge-icon]:stroke-hue-yellow-fill',
  red: 'before:bg-hue-red *:data-[slot=badge-icon]:stroke-hue-red',
  blue: 'before:bg-hue-blue-fill *:data-[slot=badge-icon]:stroke-hue-blue-fill',
};

/** The default pill: the surface fill with its ring and lift (light), the muted fill with its ring (dark). */
const DEFAULT_PILL = [
  'bg-accent shadow-lift',
  'dark:text-foreground',
  // In dark, the muted fill: the theme's darkest surface.
  'dark:bg-muted',
  // The dark shadow: a 1 px ring in accent-strong over the dark shadow-xs lift, both from tokens.
  'dark:shadow-xs dark:ring dark:ring-accent-strong',
].join(' ');

/**
 * The status dot: a 6 px round mark before the words, in the icon's place and with its margins (`BADGE_ICON`), so the
 * words of a dotted pill and an icon pill start at one inset. A pill that holds a `BadgeIcon` hides it: the icon, in
 * the same hue, is the mark.
 */
const STATUS_DOT = [
  "before:content-[''] before:size-1.5 before:shrink-0 before:rounded-full before:ms-0.5 before:me-1.5",
  'has-data-[slot=badge-icon]:before:hidden',
].join(' ');

/**
 * A status pill: the default pill as it is (its fill, edge and words), and one mark in the status's hue — the dot, or
 * the caller's icon in its place. The words carry the status; the mark's colour tells it at a glance.
 */
const statusPill = (hue: PillHue) => [DEFAULT_PILL, STATUS_DOT, PILL_MARK[hue]].join(' ');

/**
 * The pill's classes by variant: the shape all share, every pill 24 px tall, then `default` (the pill on the surface
 * fill with its ring), `outline` (no fill, a 1 px ring in the border grey, 8 px of padding at its sides) and the four
 * status pills, each the default pill with a mark in its status's hue. Every edge is drawn outside the 24 px box, so every pill reads 26 px. All hug their words wherever they are placed (`w-fit`): in a flex column
 * or a grid cell a pill would otherwise stretch to the column's width (a change chip in a stat tile, for example).
 */
export const badgeVariants = cva(
  'inline-flex items-center h-6 w-fit max-w-full overflow-hidden px-2 rounded-pill whitespace-nowrap',
  {
    variants: {
      variant: {
        default: DEFAULT_PILL,
        outline: 'ring ring-hairline-subtle',
        success: statusPill('green'),
        warning: statusPill('yellow'),
        destructive: statusPill('red'),
        info: statusPill('blue'),
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

const VARIANTS: readonly BadgeVariant[] = ['default', 'outline', 'success', 'warning', 'destructive', 'info'];

/** The leading glyph's 16 px box, and the ink a round or full icon fills: the whole box. */
const BADGE_ICON_BOX = { w: 16, h: 16 } as const;
const BADGE_ICON_INK = { x: 0, y: 0, w: 16, h: 16 } as const;

/** The leading glyph's classes: it keeps its box beside the words. */
const BADGE_ICON = 'shrink-0 overflow-hidden ms-0.5 me-1.5';

/** The words' classes: the pill's type and ink sit on them. */
const BADGE_LABEL = [
  'text-sm leading-auto font-book text-accent-foreground text-start',
  'in-data-[variant=outline]:text-secondary-foreground',
].join(' ');

/**
 * A small pill with a word, an icon or a count, for a status, a tag or a label beside a title or in a row.
 * A small status pill: a leading `BadgeIcon` and a `BadgeLabel` naming the status; `variant="outline"` the edged one,
 * and `success`, `warning`, `destructive` or `info` a status: the default pill with a 6 px dot in the status's hue before
 * its words, or the `BadgeIcon` in that hue in the dot's place (the words still say it).
 * @compose
 * In a Table, give a column of badges the track `auto`, never a guessed px width (a narrower track cuts a pill's words).
 * In a grid of your own, an `auto` track is exactly the pill's width: give its cells `pe-6`.
 */
export function Badge({
  className,
  variant,
  asChild = false,
  onPointerEnter,
  ...props
}: ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    /** Render the badge's look on the one child element instead of a `span` (a link, a button). */
    asChild?: boolean;
  }) {
  const Root = asChild ? Slot.Root : 'span';
  // A variant name the badge does not draw (for example `secondary`) draws the default pill.
  const value = VARIANTS.find((name) => name === variant) ?? 'default';
  return (
    <Root
      data-slot="badge"
      data-variant={value}
      className={cn(badgeVariants({ variant: value }), className)}
      // A badge its caller narrows cuts its words: they can be read whole, as its title, unless the caller gives one
      // (on the badge or on its `asChild` element).
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `Badge` takes, by name. */
export type BadgeProps = ComponentProps<typeof Badge>;

/**
 * The badge's leading icon: the pack's icon by name in the badge's 16 px box (a round or full icon fills it; a small
 * one, such as an arrow, keeps the pack's own size), decorative unless given an `aria-label`. A neutral pill takes the
 * pack icon that names its state (`history` for work waiting to sync); in a `success`, `warning`, `destructive` or
 * `info` pill give it the alert's icon of the kind (`circle-check`, `alert-triangle`, `alert-octagon`, `info-circle`),
 * which tells the four apart by shape, drawn in the status's hue in place of the dot.
 */
export function BadgeIcon({
  icon,
  className,
  ...props
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
}) {
  return (
    <Glyph
      data-slot="badge-icon"
      icon={icon}
      box={BADGE_ICON_BOX}
      // a round or full icon fills the box; a small one (an arrow, a check) keeps the pack's own size (lib/icon-box.ts)
      ink={boxInk(icon, BADGE_ICON_INK, BADGE_ICON_BOX)}
      className={cn(BADGE_ICON, className)}
      {...props}
    />
  );
}

/** The props `BadgeIcon` takes, by name. */
export type BadgeIconProps = ComponentProps<typeof BadgeIcon>;

/**
 * The status words in a Badge, after an optional BadgeIcon and before an optional BadgeValue.
 *
 * The badge's words: the status it names. One line; where a caller's box is narrower than the pill (which is never
 * wider than its box) the words end in an ellipsis, named while cut. In a table, a column of badges on an `auto` track
 * is as wide as its widest pill, so no words are cut; a fixed track narrower than a pill cuts it, by the caller's choice.
 */
export function BadgeLabel({ className, onPointerEnter, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="badge-label"
      className={cn(BADGE_LABEL, 'min-w-0 truncate', className)}
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `BadgeLabel` takes, by name. */
export type BadgeLabelProps = ComponentProps<typeof BadgeLabel>;

/**
 * The count's classes: the words' type and ink, its digits of one width, 4 px after the words; a box (`inline-block`)
 * so it can scale. Drawn anew on each change, it scales up from 0.8 over the slow step on the enter ease, settling at
 * its size without passing it, at rest in 250 ms.
 */
const BADGE_VALUE = cn(BADGE_LABEL, 'inline-block tabular-nums not-first:ms-1');
const BADGE_POP = 'starting:scale-80 transition-transform duration-slow ease-enter';

/**
 * The badge's count (`<BadgeValue>{unread}</BadgeValue>`, after its words or alone). When the number it is handed
 * changes it pops — a small scale up that settles at its size — and only its changed digits crossfade, in place.
 */
export function BadgeValue({ className, children, ...props }: ComponentProps<'span'>) {
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
  const { changes, digits, settle } = useDigits(text);
  return (
    <span
      key={changes}
      data-slot="badge-value"
      className={cn(BADGE_VALUE, changes > 0 && BADGE_POP, className)}
      {...props}
    >
      {changes === 0 || text === undefined
        ? children
        : digits.map((digit) =>
            digit.changed ? (
              <span key={digit.key} data-slot="badge-value-item" className={DIGIT_BOX}>
                {digit.was !== undefined && (
                  <span aria-hidden="true" className={DIGIT_OUT} onTransitionEnd={settle}>
                    {digit.was}
                  </span>
                )}
                <span className={DIGIT_IN}>{digit.char}</span>
              </span>
            ) : (
              <Fragment key={digit.key}>{digit.char}</Fragment>
            ),
          )}
    </span>
  );
}

/** The props `BadgeValue` takes, by name. */
export type BadgeValueProps = ComponentProps<typeof BadgeValue>;
