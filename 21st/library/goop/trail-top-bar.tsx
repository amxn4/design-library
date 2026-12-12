'use client';

// TopBar: the page's top bar, the banner that names the page and holds its page-level controls, in one or two 44 px
// rows: the title and a favourite toggle at the start of the first row and a quiet action at its end, the view pills
// and one trailing control on the second; a hairline under the first row. The bar draws only what is its own (the
// banner's background, its rows, the hairline, the title's type and the groups' gaps), and every control is the theme's
// own component, passed through a thin named part: the favourite the ToggleButton (`TopBarToggle`), the worded action
// the quiet pill Button (`TopBarButton`), an icon control the IconButton (`TopBarAction`: the white one at the row's
// end, the quiet one for the sidebar toggle a narrow bar leads with), the view pills the Tabs' own list at the bar's 6
// px gap (`TopBarTabs`). A one-row bar may name its page with the button that opens the page's menu: the theme's
// MenuButton inside the heading (`TopBarTitleMenu`).
// It is not a widget: no roving focus, no key of its own; Tab walks the controls, and the pills' arrow keys are the
// tabs'. The page panel around the bar (its rounded top corners, the darker background around it) and the screen
// reader's announcer belong to its container, never drawn here.
import { Slot } from 'radix-ui';
import { Children, type ComponentProps, isValidElement, type ReactNode } from 'react';
import { withCutTitle } from '@/lib/goop/trail/cut-title';
import { LAYOUT } from '@/lib/goop/trail/layout';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import type { IconName } from '@/lib/goop/trail/glyph';
import { cn, partType } from '@/lib/goop/trail/utils';
import { Button } from '@/components/ui/goop/trail/button';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';
import { MenuButton, MenuButtonLabel } from '@/components/ui/goop/trail/menu-button';
import { TabsList } from '@/components/ui/goop/trail/tabs';
import { ToggleButton, ToggleButtonIcon } from '@/components/ui/goop/trail/toggle-button';

/**
 * The banner: a column of rows on the bar's light grey background (its own dark value in dark), at least one row tall,
 * with a 50 ms opacity fade. Its width is its container's, and so is its flex shrink (in a container's row it fits
 * beside its neighbours). It picks its FIRST row (the first `TopBarRow` among its children, whatever stands before it)
 * for the first row's hairline and 44 px (below).
 */
const TOP_BAR = [
  'flex flex-col w-full min-w-0 min-h-11 bg-subtle select-none',
  'transition-[opacity] duration-micro ease-in-out',
  '[&>[data-slot=top-bar-row]:not([data-slot=top-bar-row]~*)]:min-h-11',
  '[&>[data-slot=top-bar-row]:not([data-slot=top-bar-row]~*)]:border-b-half',
  '[&>[data-slot=top-bar-row]:not([data-slot=top-bar-row]~*)]:border-b-accent-strong',
  // On a touch screen its controls are the touch size high (44 px, TOP_BAR_TOUCH below; the tabs' and the title menu's
  // own), the row's whole height: each group takes a pixel less above and below in the layout, so the row keeps its
  // 44 px and the hairline its place; the controls, centred, reach that pixel over the row's edges, drawing nothing there
  // at rest.
  'touch:[&>[data-slot=top-bar-row]>*]:-my-px',
].join(' ');

/**
 * A row: inset at its sides (below), its groups centred on 43.5 px and 6 px apart, the start group growing. The FIRST
 * row carries the hairline under it and stands 44 px with it (drawn by the bar, which picks its first row); a second
 * row has none (43.5 px); a one-row bar's row keeps it.
 */
const TOP_BAR_ROW = cn(
  'flex items-center justify-between min-h-control-xl gap-1.5',
  // The page gutter at the row's sides (the start edge every page in the frame shares), its start less the title's own
  // 10 px, so the title's words, a title menu's label and the page's heading under the bar start on one edge, and an
  // end control ends where the page's end edge is.
  LAYOUT.edge.sides,
  'ps-3.5',
);

/**
 * A row's groups: the start one growing and free to shrink (the title's ellipsis needs it), 4 px between its controls
 * (2 px when narrow); the end one at its controls' width, 4 px between them in the first row and 6 px in a later one.
 * On a touch screen the end group's controls stand 8 px apart: a control of the theme's own that keeps its box under a
 * tap area (an outlined ToggleButton, an IconButton) reaches 8 px past its 28 px box, so beside a bar control's 44 px
 * box that tap area then ends where the neighbour's box begins.
 */
const TOP_BAR_GROUP = {
  start: 'flex items-center grow min-w-0 gap-1 max-narrow:gap-0.5',
  end: [
    'flex items-center shrink-0 gap-1 [[data-slot=top-bar-row]~[data-slot=top-bar-row]>&]:gap-1.5',
    'touch:gap-2 touch:[[data-slot=top-bar-row]~[data-slot=top-bar-row]>&]:gap-2',
  ].join(' '),
} as const;

/** Where a group stands in its row: `start` or `end`. */
export type TopBarGroupAlign = keyof typeof TOP_BAR_GROUP;

/**
 * The page's name: 13 px medium in the dark text colour, on its own line and cut with an ellipsis; 10 px before it and
 * 4 px after it.
 */
const TOP_BAR_TITLE = 'm-0 min-w-0 truncate ps-2.5 pe-1 text-base leading-auto font-medium text-secondary-foreground';

/**
 * The heading around the title's button in the one-row look: 2 px before it and 8 px of room after it. The room sits on
 * the heading, not on the button's own margins: a button pulled by its own margins is wider than the heading its width
 * makes, and a button no wider than its box would then cut its words though the bar had room. It lets the button
 * shrink, so a title longer than the bar cuts with the label's ellipsis.
 */
const TOP_BAR_TITLE_MENU = 'm-0 flex min-w-0 ps-0.5 pe-2 leading-auto';

/** The view pills' row: 6 px between the pills, where the Tabs' own row uses 8. */
const TOP_BAR_TABS = 'gap-1.5';

/**
 * The sidebar toggle on hover and press: it keeps its transparent background and only its icon darkens, where the quiet
 * IconButton's own washes grey. The IconButton's wash, light and dark, is replaced by no fill on the same states (each
 * class names the IconButton's, so the class merge drops it); its icon keeps darkening as the IconButton's does.
 */
const TOP_BAR_ACTION_GHOST = [
  'hover:not-disabled:not-data-[state=open]:bg-transparent',
  'active:not-disabled:not-data-[state=open]:bg-transparent',
  'dark:hover:not-disabled:bg-transparent',
  'dark:active:not-disabled:bg-transparent',
].join(' ');

/**
 * A bar control on a touch screen (lib/touch-kit.ts) — TopBarAction's, TopBarToggle's, TopBarButton's: its own box
 * grows to the touch size, high and wide at least, its glyph or words centred, and it draws no tap area. The bar's
 * controls stand 2 to 4 px apart, so a tap area of the touch size on each would reach over its neighbour's box and take
 * its presses (the toggle group's rule); a band shaped to half the gap would be narrower than the touch size. It stands
 * over the row under it (`z-raised`): that row's tabs, scrolling sideways, reach 8 px up for their focus rings (an
 * empty band), which would otherwise take the taps on the foot of a control of the first row.
 */
const TOP_BAR_TOUCH = `${TOUCH_BOX} touch:min-w-control-touch touch:before:hidden touch:z-raised`;

/**
 * The bar across the top of a page in the app frame, with its title, tabs and actions.
 * The page's top bar: a `header` (the banner wherever nothing sections it; nested in a `main`, a `section` or an
 * `article`, pass `role="banner"`). Holds one or two `TopBarRow`s.
 */
export function TopBar({ className, ...props }: ComponentProps<'header'>) {
  return <header data-slot="top-bar" className={cn(TOP_BAR, className)} {...props} />;
}

/** The props `TopBar` takes, by name. */
export type TopBarProps = ComponentProps<typeof TopBar>;

/** One row of the bar: a start `TopBarGroup` and an end one. The first row has the hairline under it. */
export function TopBarRow({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="top-bar-row" className={cn(TOP_BAR_ROW, className)} {...props} />;
}

/** The props `TopBarRow` takes, by name. */
export type TopBarRowProps = ComponentProps<typeof TopBarRow>;

/** A group of a row: `align="start"` (the default) grows and holds the title or the pills; `align="end"` its controls. */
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
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `TopBarTitle` takes, by name. */
export type TopBarTitleProps = ComponentProps<typeof TopBarTitle>;

/**
 * The page's name as a button that opens its menu, inside a heading.
 *
 * The theme's 28 px pill MenuButton (`size="md"`) holding the words in its `MenuButtonLabel`, inside a heading (an
 * `h2`, or `headingLevel`). Every other prop and the ref reach the button: put a menu library's trigger around it (`asChild`
 * there).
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
      <MenuButton shape="pill" size="md" className={cn('shrink', className)} {...props}>
        <MenuButtonLabel>{children}</MenuButtonLabel>
      </MenuButton>
    </Heading>
  );
}

/** The props `TopBarTitleMenu` takes, by name. */
export type TopBarTitleMenuProps = ComponentProps<typeof TopBarTitleMenu>;

/**
 * A WORDED toggle in the bar (a dark-mode switch, a "Starred" filter). It takes the bar's worded control's inline
 * padding (`TopBarButton`, the 28 px quiet pill: 10 px, 8 px before a leading icon) and its icon's 6 px to the words,
 * so the words never sit on the icon toggle's 2 px inset; unpressed, it reads as that quiet action: its muted words,
 * and on hover and press its wash and darker words. The height, the type, the pressed accent fill with its on-colour
 * and the ring stay the icon toggle's.
 */
const TOP_BAR_TOGGLE_WORDED = [
  'px-2.5 has-[>[data-slot=toggle-button-icon]]:ps-2 gap-1.5',
  'text-muted-foreground',
  'hover:not-disabled:not-aria-pressed:bg-tint hover:not-disabled:not-aria-pressed:text-secondary-foreground',
  'active:not-disabled:not-aria-pressed:bg-tint active:not-disabled:not-aria-pressed:text-secondary-foreground',
].join(' ');

/** Whether a toggle's children hold more than its glyph: words, or any element that is not a `ToggleButtonIcon`. */
const worded = (children: ReactNode) =>
  Children.toArray(children).some((child) => !(isValidElement(child) && partType(child) === ToggleButtonIcon));

/**
 * A 28 px toggle in the bar, an icon alone named with aria-label, or an icon with words.
 *
 * The favourite: the theme's 28 px icon ToggleButton holding a `ToggleButtonIcon`, named with `aria-label`. Given words
 * (with or without a leading `ToggleButtonIcon`), it is the bar's worded toggle: the same 28 px pill, the quiet pill's
 * inline padding around the words, the pressed accent fill and the keyboard ring. It has an invisible 44 px tap area on
 * a phone, so the bar keeps its height.
 */
export function TopBarToggle({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof ToggleButton>, 'variant' | 'size'>) {
  return (
    <ToggleButton
      size="md"
      className={cn(TOP_BAR_TOUCH, worded(children) && TOP_BAR_TOGGLE_WORDED, className)}
      {...props}
    >
      {children}
    </ToggleButton>
  );
}

/** The props `TopBarToggle` takes, by name. */
export type TopBarToggleProps = ComponentProps<typeof TopBarToggle>;

/**
 * The bar's quiet worded action, a 28 px ghost pill button holding a ButtonIcon and words.
 *
 * The theme's 28 px ghost pill Button; holds a `ButtonIcon` and words. It has an invisible 44 px tap area on a phone,
 * so the bar keeps its height.
 */
export function TopBarButton({
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, 'variant' | 'shape' | 'size'>) {
  return <Button variant="ghost" shape="pill" size="md" className={cn(TOP_BAR_TOUCH, className)} {...props} />;
}

/** The props `TopBarButton` takes, by name. */
export type TopBarButtonProps = ComponentProps<typeof TopBarButton>;

/** What a TopBarAction takes beside an icon button's own props: a pack icon by name, or its own children. */
export type TopBarActionProps = Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size' | 'children'> & {
  /** `outline` (the default) the white ringed button at the row's end, `ghost` the quiet one with no fill. */
  variant?: 'outline' | 'ghost';
} & (
    | {
        /** A pack icon name (an outline icon, or a filled one), drawn by the button itself. */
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
 * An icon-only control in the bar, ringed (the default) or quiet; name it with aria-label.
 *
 * The theme's 28 px IconButton, white and ringed (`variant="outline"`, the row's end) or quiet (`variant="ghost"`, the
 * sidebar toggle a narrow bar leads with: no fill on hover or press, only its icon darkening); `icon` names the pack's
 * icon it draws (`<TopBarAction icon="plus" aria-label="New" />`, as TabsAction and ToolbarAction), or it holds an
 * `IconButtonIcon` of the caller's; `aria-label` names it. It has an invisible 44 px tap area on a phone, so the bar
 * keeps its height.
 */
export function TopBarAction({ variant = 'outline', icon, className, children, ...props }: TopBarActionProps) {
  return (
    <IconButton
      variant={variant}
      shape="pill"
      size="md"
      className={cn(TOP_BAR_TOUCH, variant === 'ghost' && TOP_BAR_ACTION_GHOST, className)}
      {...props}
    >
      {icon === undefined ? children : <IconButtonIcon icon={icon} />}
    </IconButton>
  );
}

/**
 * The bar's view pills, a tab list inside the caller's Tabs holding TabsTriggers; name it with aria-label.
 *
 * The Tabs' own list as view pills, 6 px apart; inside the caller's `Tabs`, holding `TabsTrigger`s. Name it with
 * `aria-label`.
 */
export function TopBarTabs({ className, ...props }: Omit<ComponentProps<typeof TabsList>, 'variant'>) {
  return <TabsList variant="default" className={cn(TOP_BAR_TABS, className)} {...props} />;
}

/** The props `TopBarTabs` takes, by name. */
export type TopBarTabsProps = ComponentProps<typeof TopBarTabs>;
