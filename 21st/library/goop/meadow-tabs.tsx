'use client';

import { cva } from 'class-variance-authority';
import { Tabs as TabsPrimitive } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useLayoutEffect,
  useRef,
} from 'react';
import type { IconName } from '@/lib/goop/meadow/glyph';
import { setRef } from '@/lib/goop/meadow/set-ref';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';

/** The row's look: the underlined row (default), the quiet pills, the joined framed pills or the raised pills. */
type TabsVariant = 'default' | 'ghost' | 'segmented' | 'outline';
/** The row's size: the quiet and raised pills' sides, 10 px at md, 4 px at sm. */
type TabsSize = 'sm' | 'md';

/** The row's look and size, handed to its tabs. */
const TabsLook = createContext<{ variant: TabsVariant; size: TabsSize }>({ variant: 'default', size: 'md' });

/** The tabs and their panels, stacked. */
const TABS = 'flex flex-col';

export const tabsListVariants = cva('flex items-center text-base leading-4 select-none', {
  variants: {
    variant: {
      default: 'w-fit gap-6',
      ghost: 'w-fit gap-1',
      segmented: [
        'w-fit gap-0 rounded-lg bg-card ring-1 ring-accent-strong',
        'not-has-[>:enabled]:bg-card/50 not-has-[>:enabled]:ring-accent-strong/50',
        'dark:bg-transparent dark:ring-accent',
        'dark:not-has-[>:enabled]:bg-transparent dark:not-has-[>:enabled]:ring-accent/50',
      ].join(' '),
      outline: 'w-fit gap-1',
    },
    size: { sm: '', md: '' },
  },
  defaultVariants: { variant: 'default', size: 'md' },
});

/**
 * The row holding the tabs and a trailing `action`: the tabs, then the control one tab gap after them (24 px after the
 * underlined row's, 4 px after the pills), both centred on the row's height.
 */
const ROW = 'flex max-w-full items-center';

/**
 * The tablist where its tabs run past it (the hook below says so, `data-scrolls`): it scrolls them inside itself, its
 * scrollbar hidden, never wider than its container (in a row, the row holds it and it gives way to the action: `min-w-0`;
 * a row of pills standing alone is held to its container's width, `SCROLL_ROOM`). While more tabs lie
 * past its end (`data-more`) the end fades over 24 px (six of the theme's 4 px steps), by a mask, as ScrollArea's
 * edges fade: no colour of the page, so it fades into whatever surface the row sits on (`to-background` is only an
 * opaque mask colour). The end is logical: the right in a left-to-right row, the left in a right-to-left one. A row that
 * holds its tabs is left exactly as it was: no clip, no room, no fade.
 */
const SCROLLER = [
  'min-w-0 [scrollbar-width:none] data-[scrolls]:overflow-x-auto',
  'ltr:data-[more]:mask-l-from-transparent ltr:data-[more]:mask-l-to-background ltr:data-[more]:mask-l-to-6',
  'rtl:data-[more]:mask-r-from-transparent rtl:data-[more]:mask-r-to-background rtl:data-[more]:mask-r-to-6',
].join(' ');

/**
 * A scroller clips both ways, so while it scrolls each look keeps the room its own drawing needs past its tabs, given
 * back by a margin so nothing around it moves: the underlined row 1 px under its tabs for the selected tab's rule, which
 * sits on the row's line; the joined pills their 1 px frame drawn inside the box (a mask would hide a ring outside it);
 * the raised pills 1 px each side for their rings and 8 px above and below for their drops. The quiet pills need none.
 * A row of pills may stand alone (no row round it), so it is held to its container's width (`max-w-full`); the
 * underlined row always stands in its row, which holds it, so it takes no width cap of its own.
 */
const SCROLL_ROOM: Record<TabsVariant, string> = {
  default: 'data-[scrolls]:pb-px data-[scrolls]:-mb-px',
  ghost: 'max-w-full',
  segmented: [
    'max-w-full data-[scrolls]:p-px data-[scrolls]:-my-px data-[scrolls]:ring-0',
    'data-[scrolls]:inset-ring data-[scrolls]:inset-ring-accent-strong dark:data-[scrolls]:inset-ring-accent',
    'data-[scrolls]:not-has-[>:enabled]:inset-ring-accent-strong/50',
    'dark:data-[scrolls]:not-has-[>:enabled]:inset-ring-accent/50',
  ].join(' '),
  outline: 'max-w-full data-[scrolls]:px-px data-[scrolls]:py-2 data-[scrolls]:-my-2',
};

/** The width of the end's fade (`mask-*-to-6`), which the selected tab is kept clear of. */
const FADE = 24;

/**
 * The selected tab kept whole in a row that scrolls: where it stands past the start, or into the end's fade, the row
 * scrolls the least that shows it clear (the browser stops at the row's last tab, where no fade is left). Read from the
 * boxes the page draws, so a right-to-left row scrolls the same way. A row that holds all its tabs is left as it is.
 */
function showSelected(list: HTMLElement, behavior: ScrollBehavior) {
  if (list.scrollWidth - list.clientWidth < 1 || typeof list.scrollBy !== 'function') return;
  const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
  if (!tab) return;
  const rtl = list.ownerDocument.defaultView?.getComputedStyle(list).direction === 'rtl';
  const edge = list.getBoundingClientRect();
  const left = edge.left + list.clientLeft + (rtl ? FADE : 0);
  const right = edge.left + list.clientLeft + list.clientWidth - (rtl ? 0 : FADE);
  const box = tab.getBoundingClientRect();
  const by = box.left < left ? box.left - left : box.right > right ? box.right - right : 0;
  if (by !== 0) list.scrollBy({ left: by, behavior });
}

/**
 * The tablist says while its tabs run past it (`data-scrolls`) and while more lie past its end (`data-more`), read on
 * every scroll and every new layout (a box that gets its width after the first paint, a font that widens the words, a
 * narrower window); and keeps its selected tab in view (`showSelected`): at once on the first paint, on a new layout and
 * under reduced motion, smoothly when the selection moves.
 */
function useOverflow(listRef: RefObject<HTMLDivElement | null>, mount: unknown) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: `mount` names the tablist element drawn anew (with or without a row)
  useLayoutEffect(() => {
    const list = listRef.current;
    const view = list?.ownerDocument.defaultView;
    if (!list || !view) return;
    const read = () => {
      const past = list.scrollWidth - list.clientWidth;
      list.toggleAttribute('data-scrolls', past >= 1);
      list.toggleAttribute('data-more', past >= 1 && Math.abs(list.scrollLeft) < past - 0.5);
    };
    const laidOut = () => {
      read();
      // the room a scrolling row keeps changes its box: read it again
      read();
      showSelected(list, 'instant');
    };
    laidOut();
    const Observer = view.ResizeObserver;
    const sizes = Observer === undefined ? undefined : new Observer(laidOut);
    sizes?.observe(list);
    for (const tab of list.children) sizes?.observe(tab);
    const still = () => view.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    // the selection moved (a click, the keys, the caller's value): its tab comes into view; a tab added is watched too
    const chosen = new view.MutationObserver((changes) => {
      if (changes.some((change) => change.attributeName === 'aria-selected'))
        showSelected(list, still() ? 'instant' : 'smooth');
      for (const change of changes)
        for (const node of change.addedNodes) if (node instanceof view.Element) sizes?.observe(node);
    });
    chosen.observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-selected'], childList: true });
    list.addEventListener('scroll', read, { passive: true });
    view.addEventListener('resize', laidOut);
    return () => {
      chosen.disconnect();
      sizes?.disconnect();
      list.removeEventListener('scroll', read);
      view.removeEventListener('resize', laidOut);
    };
  }, [listRef, mount]);
}

const UNDERLINED_ROW = [
  'w-full border-b border-border',
  'in-data-[slot=top-bar]:w-fit in-data-[slot=top-bar]:border-b-0',
  '[&:has(+[data-slot=date-picker-separator])]:border-b-0',
].join(' ');

const ROW_LOOK: Record<TabsVariant, string> = {
  default: cn('gap-6', UNDERLINED_ROW),
  ghost: 'w-fit gap-1',
  segmented: 'w-fit gap-1',
  outline: 'w-fit gap-1',
};

const TABS_TRIGGER = [
  // Never squeezed: where the row has too little room it scrolls (`SCROLLER`).
  'group/tabs-trigger relative flex shrink-0 items-center gap-2 text-start select-none text-muted-foreground',
  'outline-none focus:outline-0',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  'in-data-[scrolls]:focus-visible:-outline-offset-2',
  'disabled:cursor-default disabled:opacity-50',
  // On a touch screen the tab grows to the touch size by itself, high and wide at least (a short word, "Tasks", is
  // narrower), its words centred; the row keeps its spacing.
  TOUCH_BOX,
  'touch:min-w-control-touch touch:justify-center',
].join(' ');

const UNDERLINED_TAB = 'py-3 hover:not-disabled:text-foreground aria-selected:text-foreground';

const PILL_TAB = [
  'h-control-sm min-w-control-sm justify-center rounded-lg font-medium whitespace-nowrap',
  'transition-[background-color,color,transform] motion-press',
  'active:not-disabled:transform-[scale(0.98)] motion-reduce:active:not-disabled:transform-none',
].join(' ');
const PILL_SIDES: Record<TabsSize, string> = { md: 'px-2.5', sm: 'px-1' };

/**
 * The quiet pill's wash (the ghost Button's and the filter pill's): under the pointer and on a press an unselected tab
 * takes the light grey wash and the dark ink; the selected one the selected grey fill and the dark ink, kept under the
 * pointer.
 */
const QUIET_PILL = [
  'hover:not-disabled:not-aria-selected:bg-accent hover:not-disabled:not-aria-selected:text-accent-foreground',
  'active:not-disabled:not-aria-selected:bg-accent active:not-disabled:not-aria-selected:text-accent-foreground',
  'aria-selected:bg-accent-strong aria-selected:text-accent-foreground',
].join(' ');

/**
 * A joined pill: square where it meets a neighbour and round at the row's ends only, a 1 px line in the frame's colour
 * toward the pill before it; the keyboard's focus lifts it over its neighbour, so its ring shows whole.
 */
const JOINED_TAB =
  'rounded-none first:rounded-s-lg last:rounded-e-lg not-first:border-s border-accent-strong dark:border-accent focus-visible:z-10';

const RAISED =
  'shadow-[0px_0px_0px_1px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_1px_1px_-0.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_3px_3px_-1.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_6px_6px_-3px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_12px_12px_-6px_color-mix(in_srgb,var(--scrim)_16.3%,transparent),_0px_24px_24px_-12px_color-mix(in_srgb,var(--scrim)_16.3%,transparent)]';

/**
 * A raised pill, as wide as its words and its sides, as the share chips stand: the chip's white card fill (the secondary
 * grey in dark) under its ink, its ring and drop; under the pointer it lifts a pixel on the 150 ms curve. Selected: the
 * selected grey and its dark ink, no drop and no lift.
 */
const RAISED_TAB = [
  'bg-secondary text-secondary-foreground',
  RAISED,
  'transition-[background-color,color,box-shadow,transform] motion-overlay',
  'hover:not-disabled:not-aria-selected:transform-[translateY(-1px)] motion-reduce:hover:not-disabled:transform-none',
  'aria-selected:bg-accent-strong aria-selected:text-accent-foreground aria-selected:shadow-none',
].join(' ');

/** A tab's look by the row's look and size. */
function tabLook(variant: TabsVariant, size: TabsSize): string {
  if (variant === 'default') return UNDERLINED_TAB;
  if (variant === 'segmented') return cn(PILL_TAB, PILL_SIDES.md, QUIET_PILL, JOINED_TAB);
  if (variant === 'outline') return cn(PILL_TAB, PILL_SIDES[size], RAISED_TAB);
  return cn(PILL_TAB, PILL_SIDES[size], QUIET_PILL);
}

const TABS_LABEL = 'flex items-center gap-1.5';

const TABS_INDICATOR = 'absolute inset-x-0 -bottom-px hidden h-px bg-foreground group-aria-selected/tabs-trigger:block';
const PILL_INDICATOR = 'hidden';

/** A tab's count: the button's count look (`ButtonEnd`), small grey figures that keep their grey when the tab is selected. */
const TABS_COUNT = 'text-xs leading-3.5 tracking-tight tabular-nums text-muted-foreground';

/** A panel: it takes the keyboard ring when it is focused from its tab. */
const TABS_CONTENT = [
  'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
].join(' ');

/**
 * A row of tabs over the panels they show, one panel at a time.
 * `<Tabs defaultValue="overview">` round one `TabsList` of `TabsTrigger`s and a `TabsContent` per tab, each named by
 * the same `value`. Controlled with `value` and `onValueChange`, or not with `defaultValue`. The row is one tab stop:
 * Left and Right move to the previous and the next tab (round at either end) and show its panel, Home and End to the
 * first and the last, passing over a disabled one; `activationMode="manual"` moves the focus alone, and Enter or Space
 * shows the focused tab's panel.
 */
export function Tabs({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.Root>, 'asChild' | 'orientation'> & {
  /** The selected tab's value, held by the caller; with `onValueChange`. */
  value?: string;
  /** The tab selected at first, when the tabs hold it. */
  defaultValue?: string;
  /** Called with the value of the tab just selected. */
  onValueChange?: (value: string) => void;
}) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn(TABS, className)} {...props} />;
}

/** The props `Tabs` takes, by name. */
export type TabsProps = ComponentProps<typeof Tabs>;

/**
 * The row of tabs, a `tablist`; name it with `aria-label` where no heading names it. `variant` default (the underlined
 * row), ghost (quiet pills), segmented (pills joined in one framed row) or outline (raised pills, each as wide as its
 * words); `size="sm"` tightens the quiet and raised pills' sides to 4 px for a narrow row (the underlined row and the
 * joined pills keep theirs); `action` is a control after the tabs, outside the tablist (a `TabsAction`).
 *
 * The underlined row's tablist is as wide as its tabs; it stands in a row (`tabs-row`) that runs across the whole width
 * it is given on a 1 px hairline, and the selected tab's rule sits on it (in a top bar, and over a date control's
 * separator, the row draws no line). With an `action`, the tabs and the control stand in that row: `className`
 * reaches the row; without one, the tablist. Every other prop reaches the tablist.
 *
 * More tabs than room: the tabs scroll inside the tablist, its scrollbar hidden, its end faded while more lie past it,
 * and the selected tab scrolled into view as it changes (at once under reduced motion); the action stays in place.
 */
export function TabsList({
  className,
  variant = 'default',
  size = 'md',
  action,
  ref,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.List>, 'asChild'> & {
  /** The row's look: the underlined row (the default), quiet pills, joined framed pills or raised pills. */
  variant?: 'default' | 'ghost' | 'segmented' | 'outline';
  /** The quiet and raised pills' sides: `md` (the default) 10 px, `sm` 4 px; the tabs keep their height. */
  size?: 'sm' | 'md';
  /** A control after the tabs, outside the tablist (a `TabsAction`); none by default. */
  action?: ReactNode;
}) {
  const acts = action !== undefined && action !== null && action !== false;
  // The underlined row always stands in its row, the one that draws its line.
  const rowed = acts || variant === 'default';
  const own = useRef<HTMLDivElement | null>(null);
  // a row gained or lost round the tablist draws it anew: the hook follows the new one
  useOverflow(own, rowed);
  const list = (
    <TabsPrimitive.List
      ref={(node: HTMLDivElement | null) => {
        own.current = node;
        return setRef(ref, node);
      }}
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={cn(tabsListVariants({ variant, size }), SCROLLER, SCROLL_ROOM[variant], !acts && className)}
      {...props}
    />
  );
  return (
    <TabsLook.Provider value={{ variant, size }}>
      {rowed ? (
        <div data-slot="tabs-row" className={cn(ROW, ROW_LOOK[variant], acts && className)}>
          {list}
          {action}
        </div>
      ) : (
        list
      )}
    </TabsLook.Provider>
  );
}

/** The props `TabsList` takes, by name. */
export type TabsListProps = ComponentProps<typeof TabsList>;

/**
 * One tab in the TabsList; its value names the TabsContent it shows.
 *
 * Its words (the children), then a `count` where it has one. `disabled` fades it and passes the keyboard over it.
 * Everything else (handlers, `id`, `ref`) reaches the tab's button.
 */
export function TabsTrigger({
  className,
  children,
  count,
  countLabel = String,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.Trigger>, 'asChild'> & {
  /** The tab's name among its siblings: the `value` of the TabsContent it shows. */
  value: string;
  /** The tab cannot be selected, and the keyboard passes over it. */
  disabled?: boolean;
  /**
   * How many the tab's view holds ("Tasks 6"), drawn after its words as small grey figures; 0 is drawn (an empty view
   * says so), and a tab with no `count` draws none.
   */
  count?: number;
  /** The words a screen reader hears for the count after the tab's name (`(n) => \`${n} open\``); the number by default. */
  countLabel?: (count: number) => string;
}) {
  const { variant, size } = useContext(TabsLook);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(TABS_TRIGGER, tabLook(variant, size), className)}
      {...props}
    >
      <span data-slot="tabs-label" className={TABS_LABEL}>
        {children}
        {count === undefined ? null : (
          <span data-slot="tabs-badge" className={TABS_COUNT}>
            <span aria-hidden="true">{count}</span>
            <span className="sr-only">{`, ${countLabel(count)}`}</span>
          </span>
        )}
      </span>
      <span
        data-slot="tabs-indicator"
        aria-hidden="true"
        className={variant === 'default' ? TABS_INDICATOR : PILL_INDICATOR}
      />
    </TabsPrimitive.Trigger>
  );
}

/** The props `TabsTrigger` takes, by name. */
export type TabsTriggerProps = ComponentProps<typeof TabsTrigger>;

/**
 * A trailing control of the row (a new view, a view's options), passed as the TabsList's `action`: the theme's quiet
 * 28 px IconButton holding one pack icon, named by its `aria-label` (its name shows as a tooltip, as the IconButton's).
 */
export function TabsAction({
  icon,
  className,
  ...props
}: Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size' | 'children'> & {
  /** A pack icon name. */
  icon: IconName;
}) {
  return (
    <IconButton variant="ghost" size="md" className={className} {...props}>
      <IconButtonIcon icon={icon} />
    </IconButton>
  );
}

/** The props `TabsAction` takes, by name. */
export type TabsActionProps = ComponentProps<typeof TabsAction>;

/**
 * The panel a tab shows, a `tabpanel` named by its tab; shown while its tab is selected, out of the page otherwise
 * (`forceMount` keeps it in the page, hidden, for content that must keep its state).
 */
export function TabsContent({ className, ...props }: Omit<ComponentProps<typeof TabsPrimitive.Content>, 'asChild'>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn(TABS_CONTENT, className)} {...props} />;
}

/** The props `TabsContent` takes, by name. */
export type TabsContentProps = ComponentProps<typeof TabsContent>;
