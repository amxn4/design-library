'use client';

import { Slot } from 'radix-ui';
import { Children, type ComponentProps, isValidElement, type PointerEvent, type ReactNode } from 'react';
import { titleWhenCut } from '@/lib/goop/meadow/cut-title';
import '@/lib/goop/meadow/focus-modality';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn, partType } from '@/lib/goop/meadow/utils';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList } from '@/components/ui/goop/meadow/breadcrumb';
import { Button } from '@/components/ui/goop/meadow/button';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';
import { MenuButton, MenuButtonLabel } from '@/components/ui/goop/meadow/menu-button';
import { TabsList } from '@/components/ui/goop/meadow/tabs';
import { ToggleButton, ToggleButtonIcon } from '@/components/ui/goop/meadow/toggle-button';

/**
 * The banner: a column of rows with no fill and no rule of its own, as wide as its container (and free to shrink in a
 * container's row). A part that scrolls under it and needs a line there (the week's sticky day header) draws its own.
 */
const TOP_BAR = 'flex flex-col w-full min-w-0 min-h-12 select-none';

/**
 * A row: 48 px, its 28 px controls 10 px from its top and foot, 8 px in at its sides, its two groups
 * 6 px apart, the start one growing. Where the end group's controls are wider than the row beside the title (a phone
 * holding the whole bar), the end group goes onto a line of its own under the title, 8 px under, still at the end edge,
 * and wraps its own controls there if it must: the bar never scrolls sideways. On a touch screen its controls are the
 * touch size high (44 px): the row then keeps 2 px over and under them, so it stays 48 px.
 */
const TOP_BAR_ROW = 'flex flex-wrap items-center justify-between min-h-12 gap-x-1.5 gap-y-2 px-2 py-2.5 touch:py-0.5';

const TOP_BAR_GROUP = {
  start: ['flex items-center grow basis-0 min-w-0', '[&>*:not(:last-child,[data-slot=top-bar-crumbs])]:me-1'].join(' '),
  end: 'flex flex-wrap items-center justify-end shrink-0 max-w-full ms-auto gap-1.5 touch:gap-2',
} as const;

/** Where a group stands in its row: `start` or `end`. */
export type TopBarGroupAlign = keyof typeof TOP_BAR_GROUP;

/**
 * The page's name as plain words: the crumbs' type (13 px at the medium weight on a 16 px line) in the text colour, on
 * one line cut with an ellipsis; 8 px before its words, so they start on the crumbs' edge, and 4 px after them.
 */
const TOP_BAR_TITLE = 'min-w-0 truncate ps-2 pe-1 text-base leading-4 font-medium text-foreground';

/**
 * The heading round the title's button: it lets the button shrink, so a title longer than the bar cuts with the
 * label's ellipsis.
 */
const TOP_BAR_TITLE_MENU = 'flex min-w-0';

/**
 * The title's button over the MenuButton's quiet pill: the current page's words in the text colour, 8 px before them
 * and none after, where the chevron's own 28 px box ends the button (as every crumb does); its washes are the pill's.
 */
const TOP_BAR_TITLE_BUTTON = 'shrink ps-2 pe-0 text-foreground';

/**
 * The trail of ancestors: as wide as its crumbs while the row has room, and none of it before the title gives way —
 * it takes only the room the title and the row's other parts leave (no basis of its own, growing to its crumbs' width
 * at most), so the ancestors end their words and then go while the current page keeps its name. It clips what it
 * cannot hold; a crumb's keyboard ring is drawn inside the crumb, so the clip never cuts it. Under 640 px (a phone)
 * the ancestors are not drawn at all: a crumb cut to its chevron or to one letter names no place. The crumbs themselves
 * are the Breadcrumb's (breadcrumb.tsx): its list and its crumb links, their look unchanged.
 */
const TOP_BAR_CRUMBS = [
  'flex w-auto min-w-0 max-w-fit basis-0 grow overflow-hidden max-sm:hidden',
  // the bar's crumbs give way to nothing (the trail's own floor keeps a whole ellipsis): the bar clips what it cannot hold
  '[&_[data-slot=breadcrumb-link-label]]:min-w-0',
].join(' ');

/**
 * A crumb's place in the row: every ancestor shrinks with the others, the last one too (the current page is the
 * title, outside the trail), so each ends its words with an ellipsis, then to nothing (the bar's trail clips it).
 */
const TOP_BAR_CRUMB_ITEM = 'min-w-0 not-last:w-auto not-last:grow-0 not-last:max-w-none';

const TOP_BAR_CHEVRON = [
  'flex size-7 shrink-0 ms-1 items-center justify-center rounded-md text-muted-foreground',
  'transition-[color,background-color] motion-hover',
].join(' ');
const TOP_BAR_CHEVRON_ON_TITLE = [
  'group-enabled/menu-button:hover:bg-accent-strong',
  'group-enabled/menu-button:group-hover/menu-button:text-foreground',
  'group-data-[state=open]/menu-button:bg-accent-strong group-data-[state=open]/menu-button:text-foreground',
].join(' ');

/**
 * A worded toggle's look over the icon toggle's 28 px square: as wide as its words, 10 px either side (8 px before a
 * leading icon), the icon 6 px off them, the bar's 13/16 words at the medium weight in the quiet grey; the pressed fill
 * and ink, the ring and the hover wash stay the toggle's.
 */
const TOP_BAR_TOGGLE_WORDED = [
  'w-auto px-2.5 has-[>[data-slot=toggle-button-icon]]:ps-2 gap-1.5',
  'text-base leading-4 font-medium text-muted-foreground whitespace-nowrap',
].join(' ');

/**
 * A bar control on a touch screen (lib/touch-kit.ts) — TopBarAction's and TopBarToggle's: its own box grows to the
 * touch size, high and wide at least, its glyph or words centred, and it draws no tap area of its own (its neighbours
 * stand closer than a tap area's reach). The Button and the MenuButton grow by themselves.
 */
const TOP_BAR_TOUCH = `${TOUCH_BOX} touch:min-w-control-touch touch:before:hidden`;

/** The chevron after the current page's name, pointing down to its menu; decorative (the button's words name it). */
function TitleChevron() {
  return (
    <span
      data-slot="top-bar-title-menu-chevron"
      aria-hidden="true"
      className={cn(TOP_BAR_CHEVRON, TOP_BAR_CHEVRON_ON_TITLE)}
    >
      <ThemeGlyph icon="chevron-down" box={{ w: 14, h: 14 }} className="shrink-0" />
    </span>
  );
}

/**
 * The bar across the top of a page, with its breadcrumbs and title at its start and its page-level controls at its end.
 * The page's top bar: a `header` (the banner wherever nothing sections it; nested in a `main`, a `section` or an
 * `article`, pass `role="banner"`). Holds one or two `TopBarRow`s.
 * @compose
 * One bar per page, spanning its panel: `TopBarCrumbs` and a `TopBarTitle` (or a `TopBarTitleMenu`) in the start
 * group, the controls in the end group (`TopBarAction`s, a `ToggleGroup` with `variant="outline"` and `fit` as the
 * segmented control, one `TopBarButton variant="primary"` for the main action, last). On a phone keep the title, the
 * main action and at most two icon controls; leave the segmented control to a menu.
 */
export function TopBar({ className, ...props }: ComponentProps<'header'>) {
  return <header data-slot="top-bar" className={cn(TOP_BAR, className)} {...props} />;
}

/** The props `TopBar` takes, by name. */
export type TopBarProps = ComponentProps<typeof TopBar>;

/** One row of the bar: a start `TopBarGroup` and an end one. No row draws a rule under it. */
export function TopBarRow({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="top-bar-row" className={cn(TOP_BAR_ROW, className)} {...props} />;
}

/** The props `TopBarRow` takes, by name. */
export type TopBarRowProps = ComponentProps<typeof TopBarRow>;

/** A group of a row: `align="start"` (the default) grows and holds the title; `align="end"` its controls. */
export function TopBarGroup({
  className,
  align = 'start',
  ...props
}: ComponentProps<'div'> & {
  /** `start` (the default): the growing group at the row's start; `end`: the group of controls at its end. */
  align?: TopBarGroupAlign;
}) {
  return (
    <div data-slot="top-bar-group" data-align={align} className={cn(TOP_BAR_GROUP[align], className)} {...props} />
  );
}

/** The props `TopBarGroup` takes, by name. */
export type TopBarGroupProps = ComponentProps<typeof TopBarGroup>;

/**
 * The trail of places above the page, before its title: a `nav` (named "Breadcrumb" unless you name it) holding
 * `TopBarCrumb`s in a list. The ancestors give way first where the bar is narrow.
 */
export function TopBarCrumbs({
  className,
  children,
  'aria-label': name = 'Breadcrumb',
  ...props
}: ComponentProps<'nav'>) {
  return (
    <Breadcrumb data-slot="top-bar-crumbs" aria-label={name} className={cn(TOP_BAR_CRUMBS, className)} {...props}>
      <BreadcrumbList data-slot="top-bar-crumbs-list">{children}</BreadcrumbList>
    </Breadcrumb>
  );
}

/** The props `TopBarCrumbs` takes, by name. */
export type TopBarCrumbsProps = ComponentProps<typeof TopBarCrumbs>;

/**
 * One ancestor page in `TopBarCrumbs`: a link holding the page's name, the pack's chevron after it.
 *
 * An `a` with `href`, or with `asChild` the caller's own link element (a router's), the crumb's look, its words' span
 * and its chevron drawn round that element's words. Its words end with an ellipsis where the bar is narrow, whole in a
 * `title` under the pointer while cut.
 */
export function TopBarCrumb({
  className,
  children,
  asChild = false,
  ...props
}: ComponentProps<'a'> & {
  /** Draw the crumb on your own link element (a router's link), its words inside it. */
  asChild?: boolean;
}) {
  return (
    <BreadcrumbItem data-slot="top-bar-crumb" className={TOP_BAR_CRUMB_ITEM}>
      <BreadcrumbLink data-slot="top-bar-crumb-link" {...{ asChild: asChild }} className={className} {...props}>
        {children}
      </BreadcrumbLink>
    </BreadcrumbItem>
  );
}

/** The props `TopBarCrumb` takes, by name. */
export type TopBarCrumbProps = ComponentProps<typeof TopBarCrumb>;

/**
 * The page's name: an `h2`, or with `asChild` the heading the caller gives (another level). On one line, ending in an
 * ellipsis where the bar is too narrow, its whole words in a title while they are cut.
 */
export function TopBarTitle({
  className,
  asChild = false,
  onPointerEnter,
  ...props
}: ComponentProps<'h2'> & { /** The title on your own heading (another level), not an `h2`. */ asChild?: boolean }) {
  const Title = asChild ? Slot.Root : 'h2';
  return (
    <Title
      data-slot="top-bar-title"
      className={cn(TOP_BAR_TITLE, className)}
      onPointerEnter={(event: PointerEvent<HTMLHeadingElement>) => {
        titleWhenCut(event);
        onPointerEnter?.(event);
      }}
      {...props}
    />
  );
}

/** The props `TopBarTitle` takes, by name. */
export type TopBarTitleProps = ComponentProps<typeof TopBarTitle>;

/**
 * The page's name as a button that opens its menu, inside a heading.
 *
 * The theme's 28 px MenuButton drawn as the trail's last crumb: the page's name in the text colour, the pack's chevron
 * pointing down in its 28 px box after it, inside a heading (an `h2`, or `headingLevel`). Every other prop and the ref
 * reach the button: put a menu library's trigger around it (`asChild` there).
 */
export function TopBarTitleMenu({
  headingLevel = 2,
  children,
  className,
  ...props
}: Omit<ComponentProps<typeof MenuButton>, 'shape' | 'size' | 'asChild'> & {
  /** The heading's level: 2 (the default) as `TopBarTitle`'s. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <Heading data-slot="top-bar-title-menu" className={TOP_BAR_TITLE_MENU}>
      <MenuButton shape="pill" size="md" className={cn(TOP_BAR_TITLE_BUTTON, className)} {...props}>
        <MenuButtonLabel>{children}</MenuButtonLabel>
        <TitleChevron />
      </MenuButton>
    </Heading>
  );
}

/** The props `TopBarTitleMenu` takes, by name. */
export type TopBarTitleMenuProps = ComponentProps<typeof TopBarTitleMenu>;

/** Whether a toggle's children hold more than its glyph: words, or any element that is not a `ToggleButtonIcon`. */
const worded = (children: ReactNode) =>
  Children.toArray(children).some((child) => !(isValidElement(child) && partType(child) === ToggleButtonIcon));

/**
 * A 28 px toggle in the bar, an icon alone named with aria-label, or an icon with words.
 *
 * The theme's ToggleButton holding a `ToggleButtonIcon`, named with `aria-label`. Given words (with or without a
 * leading `ToggleButtonIcon`), it is as wide as them, 10 px either side, in the bar's 13 px words; the pressed fill and
 * ink and the ring stay the toggle's. On a touch screen it grows to 44 px by itself.
 */
export function TopBarToggle({ className, children, ...props }: Omit<ComponentProps<typeof ToggleButton>, 'variant'>) {
  return (
    <ToggleButton className={cn(TOP_BAR_TOUCH, worded(children) && TOP_BAR_TOGGLE_WORDED, className)} {...props}>
      {children}
    </ToggleButton>
  );
}

/** The props `TopBarToggle` takes, by name. */
export type TopBarToggleProps = ComponentProps<typeof TopBarToggle>;

/**
 * The bar's worded action, the theme's 28 px Button: quiet by default, as Trail's is.
 *
 * `variant` ghost (the default: grey words, the wash under the pointer, Trail's meaning for a bare `<TopBarButton>`) or
 * primary for the solid main action (the accent fill, one per bar, last in the end group). On a touch screen it grows
 * to 44 px by itself.
 */
export function TopBarButton({
  variant = 'ghost',
  ...props
}: Omit<ComponentProps<typeof Button>, 'variant' | 'size'> & {
  /** `ghost` (the default) a quiet action, `primary` the solid main action. */
  variant?: 'primary' | 'ghost';
}) {
  return <Button variant={variant} size="md" {...props} />;
}

/** The props `TopBarButton` takes, by name. */
export type TopBarButtonProps = ComponentProps<typeof TopBarButton>;

/** What a TopBarAction takes beside an icon button's own props: a pack icon by name, or its own children. */
export type TopBarActionProps = Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size' | 'children'> & {
  /**
   * `ghost` (the default): the quiet button, no fill until the pointer's wash; `outline` (the other theme's value) the
   * theme's outline icon button, the card fill inside a 1 px grey edge, for a standing control.
   */
  variant?: 'ghost' | 'outline';
} & (
    | {
        /** A pack icon name, drawn by the button itself. */
        icon: IconName;
        children?: never;
      }
    | {
        icon?: never;
        /**
         * The button's own `IconButtonIcon` (or, with `asChild`, the one element it becomes), in place of `icon`; one of
         * the two is required.
         */
        children: ReactNode;
      }
  );

/**
 * An icon-only control in the bar (back, forward, a panel's toggle); name it with aria-label.
 *
 * The theme's quiet 28 px IconButton: `icon` names the pack's icon it draws (`<TopBarAction icon="chevron-left"
 * aria-label="Previous week" />`), or it holds an `IconButtonIcon` of the caller's; `aria-label` names it, shown as its
 * tooltip. `variant="outline"` draws the theme's outline icon button. On a touch screen it grows to 44 px by itself.
 */
export function TopBarAction({ variant = 'ghost', icon, className, children, ...props }: TopBarActionProps) {
  return (
    <IconButton variant={variant} size="md" className={cn(TOP_BAR_TOUCH, className)} {...props}>
      {icon === undefined ? children : <IconButtonIcon icon={icon} />}
    </IconButton>
  );
}

/**
 * The row of views: 8 px in from the row's side, so the first tab's words and its rule start on the title's edge (the
 * title's and the crumbs' own 8 px before their words). The tabs are the tabs unit's, 40 px high, so a row holding them
 * stands 60 px.
 */
const TOP_BAR_TABS = 'ps-2';

/**
 * The bar's row of views, a tab list inside the caller's Tabs holding TabsTriggers; name it with aria-label.
 *
 * The Tabs' own list, its tabs as the tabs unit draws them, its first tab's words on the title's edge; inside the
 * caller's `Tabs`, holding `TabsTrigger`s.
 */
export function TopBarTabs({ className, ...props }: ComponentProps<typeof TabsList>) {
  return <TabsList className={cn(TOP_BAR_TABS, className)} {...props} />;
}

/** The props `TopBarTabs` takes, by name. */
export type TopBarTabsProps = ComponentProps<typeof TopBarTabs>;
