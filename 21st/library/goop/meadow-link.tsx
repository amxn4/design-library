'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ComponentProps, cloneElement, createContext, isValidElement, type ReactNode, useContext } from 'react';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

const STANDALONE = [
  'inline-flex items-center min-w-0 max-w-full h-control-sm pe-2 truncate',
  'text-base leading-4 font-book no-underline select-none',
  // On a touch screen the link grows to the touch height, its words still centred.
  TOUCH_BOX,
].join(' ');

/**
 * The links that change their ink alone move it, and the underline's, on the theme's hover step (at once under reduced
 * motion, the base's).
 */
const INK_MOTION = 'transition-[color,text-decoration-color] motion-hover';

/** The links with a wash move it with their ink, on the same step. */
const WASH_MOTION = 'transition-[color,background-color] motion-hover';

/** A boxed link of one line: its words never wrap, no underline, no selection, the touch height on a touch screen. */
const BOXED = ['items-center whitespace-nowrap no-underline select-none', TOUCH_BOX].join(' ');

const RAISED =
  'shadow-[0px_0px_0px_1px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_1px_1px_-0.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_3px_3px_-1.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_6px_6px_-3px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_12px_12px_-6px_color-mix(in_srgb,var(--scrim)_16.3%,transparent),_0px_24px_24px_-12px_color-mix(in_srgb,var(--scrim)_16.3%,transparent)]';

/** The link's classes by variant and size, for a caller that draws its own anchor. */
export const linkVariants = cva(
  [
    'cursor-pointer',
    'motion-reduce:transition-none',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    // aria-disabled: no pointer, faded, still a tab stop (the click is stopped below).
    'aria-disabled:cursor-default aria-disabled:opacity-50',
  ].join(' '),
  {
    variants: {
      variant: {
        muted: `${STANDALONE} ${INK_MOTION} text-muted-foreground hover:not-aria-disabled:text-foreground`,
        plain: `${STANDALONE} ${INK_MOTION} text-foreground`,
        inline: [
          'text-foreground underline decoration-border-strong underline-offset-2',
          INK_MOTION,
          'hover:not-aria-disabled:decoration-current',
        ].join(' '),
        default: [
          'inline-flex shrink-0 justify-center max-w-full px-2.5 rounded-lg text-base leading-4 font-book',
          BOXED,
          WASH_MOTION,
          `bg-secondary text-secondary-foreground ${RAISED}`,
          'hover:not-aria-disabled:bg-accent active:not-aria-disabled:bg-accent',
          'aria-[current=page]:bg-accent-strong aria-[current=page]:text-accent-foreground aria-[current=page]:shadow-none',
        ].join(' '),
        ghost: [
          'inline-flex shrink-0 justify-center min-w-control-sm max-w-full px-2.5 rounded-lg text-base leading-4 font-medium',
          BOXED,
          WASH_MOTION,
          'text-muted-foreground',
          'hover:not-aria-disabled:bg-accent hover:not-aria-disabled:text-accent-foreground',
          'active:not-aria-disabled:bg-accent active:not-aria-disabled:text-accent-foreground',
          'data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
        ].join(' '),
        accent: ['inline-flex text-base leading-4 font-medium text-link', BOXED].join(' '),
        nav: [
          'group/link flex w-full min-w-0 ps-2 has-[>[data-slot=link-icon]]:ps-0 pe-2 rounded-md',
          'text-base leading-4 font-book text-muted-foreground',
          BOXED,
          'hover:not-aria-disabled:bg-muted active:not-aria-disabled:bg-muted',
          'aria-[current=page]:bg-muted aria-[current=page]:text-foreground',
          'focus-visible:-outline-offset-2',
        ].join(' '),
        // The other theme's hairline chip, as the badge's chip: 18 px high, 4 px corners, 5 px each side, a hairline
        // edge inside its box, 11/14 semibold words in the badge's ink; the accent wash and the dark words under the
        // pointer and pressed. A leading LinkIcon keeps its 4 px.
        outline: [
          'inline-flex shrink-0 justify-center h-4.5 min-w-4.5 px-1.25 rounded-sm ring-1 ring-inset ring-hairline',
          'text-xs leading-3.5 font-semibold tracking-tight text-badge-ink',
          BOXED,
          WASH_MOTION,
          'hover:not-aria-disabled:bg-accent hover:not-aria-disabled:text-accent-foreground',
          'active:not-aria-disabled:bg-accent active:not-aria-disabled:text-accent-foreground',
        ].join(' '),
        crumb: [
          'group/link flex min-w-0 max-w-full h-control-sm px-2 rounded-lg text-base leading-4 font-medium text-muted-foreground',
          BOXED,
          WASH_MOTION,
          'hover:not-aria-disabled:bg-accent hover:not-aria-disabled:text-accent-foreground',
          'data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
          'aria-[current=page]:text-foreground',
        ].join(' '),
        primary: ['text-link', INK_MOTION].join(' '),
        // The other theme's count link in a table cell: a 24 px box, 6 px corners (the nav row's wash), 8 px each side
        // pulled back by as much, its 12 px medium figures one width each in the muted grey; the accent wash and the
        // dark figures under the pointer and while the card it opens is shown.
        cell: [
          'inline-flex h-control-xs px-2 -ms-2 rounded-md text-sm leading-4 font-medium tabular-nums text-muted-foreground',
          BOXED,
          WASH_MOTION,
          'hover:not-aria-disabled:bg-accent hover:not-aria-disabled:text-accent-foreground',
          'data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
        ].join(' '),
        // The other theme's fact value link: the holder's type in the dark ink, a leading LinkIcon 4 px before the
        // words; the muted grey under the pointer and pressed (the grey link's colours the other way round).
        meta: [
          'inline-flex min-w-0 items-center text-foreground no-underline select-none',
          INK_MOTION,
          'hover:not-aria-disabled:text-muted-foreground active:not-aria-disabled:text-muted-foreground',
          TOUCH_BOX,
        ].join(' '),
      },
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { variant: ['default', 'ghost'], size: ['sm', 'md'], class: 'h-control-sm' },
      { variant: ['default', 'ghost'], size: 'lg', class: 'h-control-md' },
      { variant: 'nav', size: 'sm', class: 'h-control-xs' },
      { variant: 'nav', size: ['md', 'lg'], class: 'h-control-sm' },
      { variant: ['inline', 'primary'], size: 'lg', class: 'text-lg leading-5' },
    ],
    defaultVariants: { variant: 'muted', size: 'md' },
  },
);

/** The nav row's size, handed to its LinkIconSlot; none outside a row. */
type LinkSize = 'sm' | 'md' | 'lg';
const LinkSizeContext = createContext<LinkSize | undefined>(undefined);

/**
 * The words of a standing link or a pill, at their link's own weight: one line, cut with an ellipsis where the row is
 * too narrow.
 */
const LINK_LABEL = 'min-w-0 overflow-hidden text-ellipsis';

/**
 * The crumb's words: one line, free to shrink, cut with an ellipsis, never narrower than 24 px (a first letter and a
 * whole ellipsis), as the trail's crumb's.
 */
const CRUMB_LABEL = 'min-w-6 truncate';

/**
 * The crumb's leading mark (`mark`): the caller's icon in a 16 px box, 6 px before the words, in the icon grey, taking
 * the words' ink under the pointer, as the trail's crumb's mark.
 */
const CRUMB_MARK = [
  'flex size-icon-md shrink-0 items-center justify-center me-1.5 text-icon',
  'transition-colors motion-hover group-hover/link:text-current',
].join(' ');

function ArrowMark({ inCopy, right }: { inCopy: boolean; right: boolean }) {
  const place = inCopy ? 'relative top-0.5 inline-block align-baseline ms-0.5' : 'block';
  // each arrow by its literal name: the kit's ink table finds a drawn icon by the name written on its glyph
  return (
    <span
      data-slot="link-icon"
      aria-hidden="true"
      className={inCopy ? 'whitespace-nowrap' : 'flex shrink-0 items-center ms-1'}
    >
      {inCopy ? '⁠' : null}
      {right ? (
        <Glyph icon="arrow-right" box={{ w: 12, h: 12 }} className={place} />
      ) : (
        <Glyph icon="arrow-up-right" box={{ w: 12, h: 12 }} className={place} />
      )}
    </span>
  );
}

/** The looks that sit inside a line of copy. */
const IN_COPY: ReadonlySet<unknown> = new Set(['inline', 'primary']);
/**
 * The looks whose words sit in a label of their own, cut with an ellipsis: the standing links (the default is `muted`)
 * and the pills, which never run past their holder.
 */
const LABELLED: ReadonlySet<unknown> = new Set([undefined, null, 'muted', 'plain', 'default', 'ghost']);

/**
 * A text link to another page or place; for an action that stays on the page use Button.
 *
 * `variant="muted"` (the default) for a grey link standing on its own (a list of pages, a "see all"), `"plain"` for the
 * same in the dark ink, `"inline"` for a link inside a line of copy (it takes the copy's type). Its words are its
 * children; a standing link sets them in a label of its own that ends in an ellipsis when cut. `external` opens it in a
 * new tab with `rel="noreferrer noopener"` and draws the pack's arrow after the words (any `target="_blank"` gains the
 * same rel words beside the caller's own); `arrow="right"` draws the pack's straight arrow instead, and `arrow` alone
 * draws its arrow on a link that stays in the tab. With `asChild` the look goes on its one child (a router's own
 * anchor), the label and the arrow round that child's words. A link is never `disabled` (an anchor ignores it):
 * `aria-disabled` locks it — faded, still a tab stop so a keyboard user reaches it, following nowhere on Enter or a
 * click.
 *
 * The other theme's looks draw Meadow's nearest: `default` a raised white 28 px pill (mark the current one
 * `aria-current="page"`), `ghost` a quiet one, either at `size="lg"` 32 px; `accent` the blue link with a trailing
 * `LinkIcon edge="end"`; `nav` a sidebar row holding a `LinkIconSlot` with your icon and a `LinkLabel` with the words
 * (`size="sm"` the 24 px row); `outline` the 18 px hairline chip; `crumb` a crumb of the top trail, `mark` its leading
 * icon; `primary` the blue link in a line of copy; `cell` a table cell's count link; `meta` a fact's value link with a
 * leading `LinkIcon`.
 * @compose
 * A standing link is as wide as its words; in a column that cuts it, give it the column (`className="w-full"`) and its
 * words end in an ellipsis. On a touch screen a standing link is at least 44 px high by itself, no prop.
 */
export function Link({
  className,
  variant,
  size,
  asChild = false,
  external = false,
  arrow,
  mark,
  children,
  ...given
}: ComponentProps<'a'> &
  VariantProps<typeof linkVariants> & {
    /** Render the link's look on the one child element instead of an `a` (a router's own anchor). */
    asChild?: boolean;
    /** The link leaves the app: it opens in a new tab, with rel="noreferrer noopener", and shows the pack's arrow. */
    external?: boolean;
    /** The arrow after the words: `up-right` (an external link's) or `right` (a link to a page of the app). */
    arrow?: 'up-right' | 'right';
    /** The crumb's leading icon, yours, in a 16 px box before the words (`variant="crumb"`). */
    mark?: ReactNode;
  }) {
  const classes = cn(linkVariants({ variant, size }), className);
  const props = anchorProps(given, external);
  const inCopy = IN_COPY.has(variant);
  const arrowed = external || arrow !== undefined;
  const inside = (words: ReactNode) => (
    <>
      {variant === 'crumb' && mark ? (
        <span data-slot="link-icon" aria-hidden="true" className={CRUMB_MARK}>
          {mark}
        </span>
      ) : null}
      {variant === 'crumb' ? (
        <span data-slot="link-label" className={CRUMB_LABEL}>
          {words}
        </span>
      ) : LABELLED.has(variant) ? (
        <span data-slot="link-label" className={LINK_LABEL}>
          {words}
        </span>
      ) : (
        words
      )}
      {arrowed ? <ArrowMark inCopy={inCopy} right={arrow === 'right'} /> : null}
    </>
  );
  let link: ReactNode;
  if (asChild && isValidElement<{ children?: ReactNode }>(children))
    link = (
      <Slot.Root data-slot="link" className={classes} {...props}>
        {cloneElement(children, undefined, inside(children.props.children))}
      </Slot.Root>
    );
  else if (asChild)
    link = (
      <Slot.Root data-slot="link" className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  else
    link = (
      <a data-slot="link" className={classes} {...props}>
        {inside(children)}
      </a>
    );
  return variant === 'nav' ? (
    <LinkSizeContext.Provider value={size ?? undefined}>{link}</LinkSizeContext.Provider>
  ) : (
    link
  );
}

/** The props `Link` takes, by name. */
export type LinkProps = ComponentProps<typeof Link>;

/**
 * An icon inside a Link, before its words, or after them with edge set to end.
 *
 * The pack's icon by its own name in the words' ink, on the words' line: `edge="start"` (the default) a 14 px glyph
 * 4 px before the words; `edge="end"` a 12 px glyph 4 px after them, the external arrow's box and room. In a line of
 * copy it sits in the line, centred on the words. Decorative: the words name the link.
 */
export function LinkIcon({
  className,
  icon,
  edge = 'start',
  box = edge === 'end' ? { w: 12, h: 12 } : { w: 14, h: 14 },
  ink,
  ...props
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /** Before the words (a page's own icon) or after them (an arrow). */
  edge?: 'start' | 'end';
  /** The glyph's box in CSS px, `{ w, h }`: 14 by 14 (12 by 12 at the end) unless the caller sizes it. */
  box?: { w: number; h: number };
  /** The glyph's ink box inside its box, for fine placement. A tuning knob, @internal. */
  ink?: ComponentProps<typeof Glyph>['ink'];
}) {
  return (
    <Glyph
      data-slot="link-icon"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      box={box}
      {...(ink !== undefined ? { ink } : {})}
      // An inline box in the middle of the words' line (the base stylesheet makes an svg a block, which would take a
      // line of its own in the link's words).
      className={cn('inline-block shrink-0 align-middle', edge === 'end' ? 'ms-1' : 'me-1', className)}
      {...props}
    />
  );
}

/** The props `LinkIcon` takes, by name. */
export type LinkIconProps = ComponentProps<typeof LinkIcon>;

/**
 * The nav row's words (`variant="nav"`): one line taking the room left, cut with an ellipsis 8 px clear of the row's end,
 * as the sidebar's note row's words. Never inside a link of copy: it is a box of its own.
 */
export function LinkLabel({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="link-label" className={cn('block min-w-0 grow truncate', className)} {...props} />;
}

/** The props `LinkLabel` takes, by name. */
export type LinkLabelProps = ComponentProps<typeof LinkLabel>;

/**
 * The nav row's icon slot's box by the row's size: the 16 px glyph centred in the row's 28 px slot (6 px each side), the
 * compact row's 14 px glyph in its 24 px slot (5 px each side), in the icon grey.
 */
const ICON_SLOT = {
  sm: 'size-icon-sm mx-1.25 shrink-0 text-icon',
  md: 'size-icon-md mx-1.5 shrink-0 text-icon',
} as const;

/**
 * The nav row's icon slot: hands its box and the icon grey to your one icon element (an svg, a theme glyph). Its box is
 * the row's size's (16 px, 14 px in the 24 px row), read off the row it sits in.
 */
export function LinkIconSlot({ className, ...props }: ComponentProps<typeof Slot.Root>) {
  const rowSize = useContext(LinkSizeContext);
  return (
    <Slot.Root data-slot="link-icon" className={cn(ICON_SLOT[rowSize === 'sm' ? 'sm' : 'md'], className)} {...props} />
  );
}

/** The props `LinkIconSlot` takes, by name. */
export type LinkIconSlotProps = ComponentProps<typeof LinkIconSlot>;

/**
 * What reaches the anchor. An external link opens in a new tab; any link opening in a new tab carries `noreferrer` and
 * `noopener` beside the caller's own rel words, so the page it opens can neither read where it came from nor reach
 * back. A link is never `disabled` (an `<a>` ignores it; an untyped caller's is dropped here) and `aria-disabled` stops
 * its click — a key's Enter fires one — before it navigates, keeping it a tab stop.
 */
function anchorProps(given: ComponentProps<'a'>, external: boolean): ComponentProps<'a'> {
  const { disabled: _never, ...props } = given as ComponentProps<'a'> & { disabled?: unknown };
  const target = props.target ?? (external ? '_blank' : undefined);
  if (target === '_blank') {
    const words = new Set((props.rel ?? '').split(/\s+/).filter(Boolean));
    words.add('noreferrer');
    words.add('noopener');
    Object.assign(props, { target, rel: [...words].join(' ') });
  }
  const inert = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  if (!inert) return props;
  const { onClick } = props;
  return {
    ...props,
    onClick: (event) => {
      event.preventDefault();
      onClick?.(event);
    },
  };
}
