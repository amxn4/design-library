'use client';

import { Slot } from 'radix-ui';
import {
  type ComponentProps,
  cloneElement,
  isValidElement,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useRef,
} from 'react';
import { titleWhenCut } from '@/lib/goop/meadow/cut-title';
import '@/lib/goop/meadow/focus-modality';
import { ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/goop/meadow/dropdown-menu';

const BREADCRUMB = 'flex w-full min-w-0 items-center text-base leading-4';

/**
 * The trail itself: one row that never wraps, taking the landmark's width, the places side by side from its start with
 * no gap (each crumb ends in its chevron).
 */
const LIST = 'flex grow min-w-0 items-center';

/**
 * One place. An ancestor starts from its crumb's least (64 px: 8 px, a first letter and a whole ellipsis, 4 px and the
 * chevron's 28 px box; more where it holds a mark) and grows towards its whole words with what the trail has left, so
 * where room is short the ancestors end their words with an ellipsis first, never below that least, and no crumb runs
 * over the next. The last place, the current page, keeps its whole words while the ancestors can still give way, and
 * ends its words only once every ancestor stands at its least (it may then shrink below its words: without that it
 * stood 9 px past a 320 px column with four places, the Try it sweep, 1 Dec).
 */
const ITEM = 'flex items-center not-last:w-16 not-last:grow not-last:max-w-max last:min-w-0 last:max-w-full';

const CRUMB = [
  'group/crumb flex min-w-0 max-w-full items-center h-control-sm ps-2 rounded-lg',
  'text-base leading-4 font-medium text-muted-foreground no-underline cursor-pointer select-none',
  'transition-[color,background-color] motion-overlay',
  'hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
  'aria-[current=page]:text-foreground!',
  'outline-none focus-keyboard:ring-2 focus-keyboard:ring-inset focus-keyboard:ring-ring-quiet',
  TOUCH_BOX,
].join(' ');

const PLAIN = [
  'group/crumb flex min-w-0 max-w-full items-center gap-1.5 h-4.5 rounded-sm',
  'text-base leading-4 font-book text-muted-foreground no-underline cursor-pointer select-none',
  'transition-colors motion-overlay hover:text-foreground data-[state=open]:text-foreground',
  'aria-[current=page]:text-foreground!',
  'outline-none focus-keyboard:ring-2 focus-keyboard:ring-ring-quiet',
  TOUCH_BOX,
].join(' ');

const PLAIN_MARK = [
  'flex size-4.5 shrink-0 mx-px items-center justify-center rounded-sm',
  'bg-muted-foreground/10 text-icon dark:bg-accent',
].join(' ');

/**
 * A crumb's words: one line, free to shrink, cut with an ellipsis — never narrower than 24 px, a 13 px word's widest
 * first letter and its ellipsis, so a crumb given way to its least still ends in a letter and a whole ellipsis before
 * its chevron, never in a cut one (the browser keeps the first letter however narrow the box).
 */
const CRUMB_WORDS = 'min-w-6 truncate';

const CRUMB_MARK = [
  'flex size-icon-md shrink-0 items-center justify-center me-1.5 text-icon',
  'transition-colors motion-overlay group-hover/crumb:text-current',
].join(' ');

const CHEVRON = [
  'flex size-7 shrink-0 ms-1 items-center justify-center rounded-md text-muted-foreground rtl:-scale-x-100',
  'transition-[color,background-color] motion-overlay',
].join(' ');
const CHEVRON_ON_CRUMB = [
  'hover:bg-accent-strong group-hover/crumb:text-foreground',
  'group-data-[state=open]/crumb:bg-accent-strong group-data-[state=open]/crumb:text-foreground',
].join(' ');

const CHEVRON_GLYPH = [
  'shrink-0 transition-[rotate] motion-overlay group-aria-[current=page]/crumb:rotate-90',
  'group-aria-[haspopup]/crumb:group-hover/crumb:rotate-90 group-data-[state=open]/crumb:rotate-90',
].join(' ');

/**
 * A separator standing alone: the chevron's box as its own place, drawn only where the place before it does not end
 * in its own chevron already (after the plain collapsed middle, or after a caller's own element).
 */
const SEPARATOR = [
  'flex size-7 shrink-0 items-center justify-center text-muted-foreground',
  '[:has([data-slot=breadcrumb-link-separator])+&]:hidden',
].join(' ');

const PAGE = 'block min-w-0 truncate py-1.5 ps-2 pe-1 text-base leading-4 font-medium text-foreground select-none';

/** The plain collapsed middle: the pack's three dots in the crumbs' quiet grey, on the crumbs' 28 px line. */
const ELLIPSIS = 'flex h-control-sm shrink-0 items-center ps-2 pe-1 text-muted-foreground select-none';

/** The chevron at a crumb's end, in its box; decorative. */
function CrumbChevron() {
  return (
    <span data-slot="breadcrumb-link-separator" aria-hidden="true" className={cn(CHEVRON, CHEVRON_ON_CRUMB)}>
      <ThemeGlyph icon="chevron-right" box={{ w: 14, h: 14 }} className={CHEVRON_GLYPH} />
    </span>
  );
}

/** The three dots, 14 px as the chevrons, and their name for a reader. */
function Dots({ label }: { label: string }) {
  return (
    <>
      <ThemeGlyph icon="ellipsis" box={{ w: 14, h: 14 }} aria-hidden="true" className="shrink-0" />
      <span className="sr-only">{label}</span>
    </>
  );
}

/**
 * The row of links from the top of the app down to the current page, so a person can step back up a level.
 * The trail's landmark, as wide as its caller. It can shrink in a caller's row. Named "Breadcrumb" unless the
 * caller names it (its `aria-label` wins: the words are the caller's to translate, and two trails on one page each take
 * a name of their own).
 */
export function Breadcrumb({ className, 'aria-label': name = 'Breadcrumb', ...props }: ComponentProps<'nav'>) {
  return <nav data-slot="breadcrumb" aria-label={name} className={cn(BREADCRUMB, className)} {...props} />;
}

/** The props `Breadcrumb` takes, by name. */
export type BreadcrumbProps = ComponentProps<typeof Breadcrumb>;

/**
 * The trail itself, one row that never wraps: a trail too long for its caller ends its ancestors' words in an
 * ellipsis. The places touch: each crumb ends in its own chevron's box.
 */
export function BreadcrumbList({ className, ...props }: ComponentProps<'ol'>) {
  return <ol data-slot="breadcrumb-list" className={cn(LIST, className)} {...props} />;
}

/** The props `BreadcrumbList` takes, by name. */
export type BreadcrumbListProps = ComponentProps<typeof BreadcrumbList>;

/**
 * One place on the trail: an ancestor's link, the current page, or the collapsed middle. The ancestors give way first:
 * each shrinks so its words can end, down to its chevron. The last place, the current page, does not shrink: it keeps
 * its whole words while the ancestors can still give way, and ends its words only when it alone is wider than the trail.
 */
export function BreadcrumbItem({ className, ...props }: ComponentProps<'li'>) {
  return <li data-slot="breadcrumb-item" className={cn(ITEM, className)} {...props} />;
}

/** The props `BreadcrumbItem` takes, by name. */
export type BreadcrumbItemProps = ComponentProps<typeof BreadcrumbItem>;

/**
 * A link to one ancestor page, inside a BreadcrumbItem; its children are that page's name.
 *
 * The 28 px crumb: the page's name in the quiet grey, the pack's chevron in its own 28 px box after it, the grey wash
 * and darker words under the pointer, the quiet ring on a keyboard focus. An `a` with `href`, or with `asChild` the
 * caller's own link element (a router's), the crumb's look, its words and its chevron drawn round that element's
 * words. Its words end with an ellipsis where the trail is narrow, whole in a `title` under the pointer while cut.
 * `variant="plain"` drops the chevron and the wash and stands the `mark` in a small tile: the crumb over a page that
 * names where it is filed.
 * @compose
 * A crumb that opens a menu of the places beside it (a view, month or week picker): a `DropdownMenuTrigger asChild`
 * round `<BreadcrumbLink asChild><button type="button">Calendar</button></BreadcrumbLink>` — its chevron turns down
 * under the pointer and while the menu is open. On the current place add `aria-current="page"` to the BreadcrumbLink:
 * its words in the text colour, its chevron pointing down. A current page that opens nothing is a BreadcrumbPage.
 */
export function BreadcrumbLink({
  className,
  children,
  asChild = false,
  mark,
  variant = 'crumb',
  onPointerEnter,
  ...props
}: ComponentProps<'a'> & {
  /** Draw the crumb on your own link element (a router's link), its words inside it. */
  asChild?: boolean;
  /**
   * A leading pack icon, drawn before the words: in the crumb's own 16 px icon box, or on the plain crumb in its small
   * tile (give it a 12 px box there).
   */
  mark?: ReactNode;
  /** `crumb` (default): the trail's place, ending in its chevron. `plain`: no chevron and no wash, the mark in a tile. */
  variant?: 'crumb' | 'plain';
}) {
  const plain = variant === 'plain';
  const own: ReactNode =
    asChild && isValidElement(children)
      ? (children as ReactElement<{ children?: ReactNode }>).props.children
      : children;
  const inner = (
    <>
      {mark === undefined || mark === null ? null : (
        <span data-slot="breadcrumb-link-icon" aria-hidden="true" className={plain ? PLAIN_MARK : CRUMB_MARK}>
          {mark}
        </span>
      )}
      <span data-slot="breadcrumb-link-label" className={CRUMB_WORDS}>
        {own}
      </span>
      {plain ? null : <CrumbChevron />}
    </>
  );
  const look = {
    className: cn(plain ? PLAIN : CRUMB, className),
    onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => {
      const words = event.currentTarget.querySelector('[data-slot="breadcrumb-link-label"]');
      if (words !== null) titleWhenCut(event, words);
      onPointerEnter?.(event);
    },
    ...props,
  };
  if (asChild && isValidElement(children))
    return (
      <Slot.Root data-slot="breadcrumb-link" {...look}>
        {cloneElement(children as ReactElement<{ children?: ReactNode }>, {}, inner)}
      </Slot.Root>
    );
  return (
    <a data-slot="breadcrumb-link" {...look}>
      {inner}
    </a>
  );
}

/** The props `BreadcrumbLink` takes, by name. */
export type BreadcrumbLinkProps = ComponentProps<typeof BreadcrumbLink>;

/**
 * The current page's name, in the last BreadcrumbItem; plain words, not a link.
 *
 * Its words in the crumbs' type and weight, in the text colour, on the crumbs' 28 px line. Words, not a link: no
 * pointer look, no tab stop. Cut with an ellipsis where the trail is short of room; while cut, its whole words are its
 * `title` under the pointer.
 */
export function BreadcrumbPage({ className, onPointerEnter, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn(PAGE, className)}
      onPointerEnter={(event: PointerEvent<HTMLSpanElement>) => {
        titleWhenCut(event);
        onPointerEnter?.(event);
      }}
      {...props}
    />
  );
}

/** The props `BreadcrumbPage` takes, by name. */
export type BreadcrumbPageProps = ComponentProps<typeof BreadcrumbPage>;

/**
 * The mark between two places: the pack's 14 px chevron in a 28 px box, in the quiet grey, pointing the reading way (it
 * mirrors right to left). Hidden from a reader, who hears the places alone. A crumb link and the dots that open a menu
 * end in their own chevron, so a separator after one of them is not drawn. `children` replaces the chevron with the
 * caller's own pack icon.
 */
export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn(SEPARATOR, className)}
      {...props}
    >
      {children ?? <ThemeGlyph icon="chevron-right" box={{ w: 14, h: 14 }} className="shrink-0 rtl:-scale-x-100" />}
    </li>
  );
}

/** The props `BreadcrumbSeparator` takes, by name. */
export type BreadcrumbSeparatorProps = ComponentProps<typeof BreadcrumbSeparator>;

/**
 * Three dots in a BreadcrumbItem for the ancestors a long trail leaves out; label is read aloud.
 *
 * The collapsed middle: the pack's three dots in the crumbs' quiet grey, and its label for a reader alone. Words, not a
 * control: nothing opens behind it. For dots that open a menu of the hidden steps, use BreadcrumbEllipsisMenu.
 */
export function BreadcrumbEllipsis({
  className,
  label = 'More',
  ...props
}: ComponentProps<'span'> & {
  /** What the dots stand for, said to a reader (the dots alone are shown). */
  label?: string;
}) {
  return (
    <span data-slot="breadcrumb-ellipsis" className={cn(ELLIPSIS, className)} {...props}>
      <Dots label={label} />
    </span>
  );
}

/** The props `BreadcrumbEllipsis` takes, by name. */
export type BreadcrumbEllipsisProps = ComponentProps<typeof BreadcrumbEllipsis>;

/** A held picture's handlers stop the menu primitive's own (focus, dismissal); written outside the render. */
const hold = (event: Event) => event.preventDefault();

/**
 * The collapsed middle that opens: in a BreadcrumbItem, the dots as a button that opens a menu of the steps the trail
 * leaves out, each a BreadcrumbEllipsisMenuItem, in the trail's order; label is read aloud.
 *
 * A crumb with the dots for its words: the crumb's wash under the pointer and its keyboard ring, its own chevron's box
 * after the dots, and the crumb's wash with the stronger one on the chevron's box while the menu is open. The menu is
 * the theme's DropdownMenu, under the dots at their start. A click, Enter, Space or the down arrow opens it; the arrows
 * move through the steps and Enter picks one; Escape closes it and gives the focus back to the dots. `className`
 * reaches the button.
 */
export function BreadcrumbEllipsisMenu({
  label = 'More',
  children,
  open,
  defaultOpen,
  onOpenChange,
  modal,
  container,
  className,
  ...rest
}: Omit<ComponentProps<'button'>, 'children' | 'type'> & {
  /** What the dots stand for, said to a reader (the dots alone are shown). Default "More". */
  label?: string;
  /** The hidden steps, each a BreadcrumbEllipsisMenuItem, in the trail's order. */
  children: ReactNode;
  /** The menu's open state, when you hold it; with `onOpenChange`. */
  open?: boolean;
  /** Whether the menu starts open, when it holds its own state. */
  defaultOpen?: boolean;
  /** Called with the menu's next open state. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether the open menu holds the page (the default, as DropdownMenu): the page outside it takes no pointer and the
   * focus stays in the menu. `false` leaves the page live while it is open.
   */
  modal?: boolean;
  /** Where the menu is portalled (default the page's body), as DropdownMenuContent's `container`. */
  container?: HTMLElement | null;
}) {
  // a menu held open for a still picture (`data-still`, the theme's specimens): handed to the menu's content
  const { 'data-still': still = false, ...props } = rest as typeof rest & { 'data-still'?: boolean };
  return (
    <DropdownMenu
      {...(open === undefined ? {} : { open })}
      {...(defaultOpen === undefined ? {} : { defaultOpen })}
      {...(onOpenChange ? { onOpenChange } : {})}
      {...(modal === undefined ? {} : { modal })}
    >
      <DropdownMenuTrigger {...{ asChild: true }}>
        <button
          type="button"
          data-slot="breadcrumb-ellipsis-menu"
          className={cn(CRUMB, 'shrink-0', className)}
          {...props}
        >
          <Dots label={label} />
          <CrumbChevron />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        container={container}
        data-still={still || undefined}
        // a held picture keeps the hold of the menu: no focus, no flip or shift, no dismissal
        {...(still
          ? {
              avoidCollisions: false,
              onOpenAutoFocus: hold,
              onCloseAutoFocus: hold,
              onFocusOutside: hold,
              onPointerDownOutside: hold,
              onEscapeKeyDown: hold,
            }
          : {})}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The props `BreadcrumbEllipsisMenu` takes, by name. */
export type BreadcrumbEllipsisMenuProps = ComponentProps<typeof BreadcrumbEllipsisMenu>;

/** The link's words stretched over its whole row, so a press anywhere on the row is a press on the link. */
const STEP_LINK = 'text-inherit no-underline outline-none after:absolute after:inset-0';

/**
 * One hidden step in a BreadcrumbEllipsisMenu: the theme's menu row, its children that step's name.
 *
 * With `href` the row holds a real link to the step, as the crumbs are: picking it (a click, or Enter on it) goes there
 * and closes the menu, a click with Cmd, Ctrl or the middle button opens it in a new tab, and a reader hears its
 * address. `asChild` puts the row's link on your router's own link instead (`<Link to="/notes">Notes</Link>`, `href`
 * left out). `onSelect` runs first: a router's own step can go there (leave `href` out), and `event.preventDefault()`
 * in it stays on the page. `icon` draws a pack icon before the name, as on any menu row.
 */
export function BreadcrumbEllipsisMenuItem({
  href,
  asChild = false,
  onSelect,
  onClick,
  children,
  ...props
}: Omit<ComponentProps<typeof DropdownMenuItem>, 'variant' | 'asChild'> & {
  /** The step's address: the row holds a link to it. */
  href?: string;
  /** Put the row's link on your own link element (a router's), its words inside it. */
  asChild?: boolean;
}) {
  // the click a pick comes from (it runs before the pick): a pick the caller's `onSelect` prevents keeps its link still
  const click = useRef<MouseEvent<HTMLDivElement> | null>(null);
  // the row's link, followed when a pick does not come from a press on the link itself (Enter, a press on the row)
  const anchor = useRef<HTMLAnchorElement | null>(null);
  // set while the row hands its pick to its link, so the link's own click is not picked a second time
  const handing = useRef(false);
  const linkProps = {
    ref: anchor,
    tabIndex: -1,
    'data-slot': 'breadcrumb-ellipsis-menu-link',
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (!handing.current) return;
      handing.current = false;
      event.stopPropagation();
    },
  };
  let words: ReactNode = children;
  if (asChild && isValidElement(children)) {
    const own = children as ReactElement<{ className?: string }>;
    words = cloneElement(own, { ...linkProps, className: cn(STEP_LINK, own.props.className) });
  } else if (href !== undefined) {
    words = (
      <a href={href} className={STEP_LINK} {...linkProps}>
        {children}
      </a>
    );
  }
  return (
    <DropdownMenuItem
      {...props}
      onClick={(event) => {
        click.current = event;
        onClick?.(event);
      }}
      onSelect={(event) => {
        onSelect?.(event);
        const from = click.current;
        click.current = null;
        if (event.defaultPrevented) {
          from?.preventDefault();
          return;
        }
        const link = anchor.current;
        if (link !== null && !(from !== null && link.contains(from.target as Node))) {
          handing.current = true;
          link.click();
          handing.current = false;
        }
      }}
    >
      {words}
    </DropdownMenuItem>
  );
}

/** The props `BreadcrumbEllipsisMenuItem` takes, by name. */
export type BreadcrumbEllipsisMenuItemProps = ComponentProps<typeof BreadcrumbEllipsisMenuItem>;
