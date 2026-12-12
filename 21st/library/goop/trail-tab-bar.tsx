'use client';

// The tab bar: a phone screen's bottom navigation — three to five destinations in one row across the screen's foot,
// each its pack icon over a short word, the current one marked. Derived (the run is a desktop app with no phone bar),
// written from the theme's own parts: the top bar's surface and hairline turned to the foot (the subtle fill, the
// hairline on its top edge), the sidebar's current-page fill in a pill behind the current destination's icon (its icon
// and word in the dark ink), the quiet tab's darker words under the pointer, the subtle button's light wash on a press,
// the notification bell's count disc at the icon's top end, and the theme's 1 px focus ring inside the destination's
// edge under the keyboard.
// It is a `nav` landmark (named "Main" unless the caller names it) holding a list; each destination is a link (`href`),
// the caller's router link (`asChild`) or, with neither, a button that runs its `onSelect`. The current one carries
// `aria-current="page"`. A press, a tap, Enter or Space selects one: the bar moves its mark and tells the caller
// (`onValueChange`), or the caller holds it (`value`). Each destination is its own Tab stop (a list of links, not a
// tablist: a bar's destinations are pages, never panels), at least 48 px high and the touch size wide, sharing the row
// equally. The bar pads its foot by the phone's bottom safe area, so the home indicator never covers a word.
import { Slot } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  useContext,
  useState,
} from 'react';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { cn } from '@/lib/goop/trail/utils';

/** What the bar hands its destinations: the current one and how to select another. */
interface TabBarState {
  value: string | undefined;
  select: (value: string) => void;
}

const TabBarContext = createContext<TabBarState | null>(null);

function useTabBar(): TabBarState {
  const state = useContext(TabBarContext);
  if (!state) throw new Error('TabBarItem must be inside a TabBar.');
  return state;
}

/** Where the bar stands: at the foot of what scrolls (the default), fixed to the window's foot, or in place. */
export type TabBarPosition = 'sticky' | 'fixed' | 'static';

/**
 * The bar: the screen's width, the subtle fill the top bar wears with a hairline on its top edge, raised over the
 * page it stands on, its foot padded by the phone's bottom safe area (`pb-safe-bottom`, the theme's one token for the
 * home bar; none where the screen has none).
 */
const TAB_BAR = 'flex w-full bg-subtle border-t-half border-accent-strong pb-safe-bottom select-none';

const POSITION: Record<TabBarPosition, string> = {
  sticky: 'sticky bottom-0 z-sticky',
  fixed: 'fixed inset-x-0 bottom-0 z-sticky',
  static: '',
};

/** The row: its destinations share it equally, 8 px in from the screen's sides. */
const TAB_BAR_LIST = 'flex w-full min-w-0 px-2';

/** A destination's place in the row: an equal share of it. */
const TAB_BAR_CELL = 'flex flex-1 basis-0 min-w-0';

/**
 * A destination: the icon over its word, centred in a box at least 48 px high and the touch size wide, 8 px over the
 * icon and under the word so the word stands clear of the bar's foot (the window's edge in the app frame). Its inks: the
 * grey at rest; under the pointer and on a press the darker words the quiet tab takes (its icon too), with no pill;
 * the dark ink on the current one. The theme's 1 px focus ring inside its 8 px corners under the keyboard. Its ink
 * moves on the hover timing.
 */
const TAB_BAR_ITEM = [
  'group/tab-bar-item relative flex grow flex-col items-center justify-center gap-0.5 min-h-12 min-w-control-touch py-2',
  'rounded-lg text-muted-foreground cursor-pointer select-none',
  'transition-[color] motion-hover',
  'hover:text-secondary-foreground active:text-secondary-foreground',
  'aria-[current=page]:text-foreground',
  'outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring',
].join(' ');

const TAB_BAR_ICON = [
  'relative flex items-center justify-center h-control-xs px-2.5 rounded-pill',
  'transition-[background-color] motion-hover',
  'group-active/tab-bar-item:bg-tint dark:group-active/tab-bar-item:bg-tint-strong',
  'group-aria-[current=page]/tab-bar-item:bg-accent-strong',
].join(' ');

/** The word: 11 px medium on its 12 px line, one line, cut with an ellipsis where the share is narrower. */
const TAB_BAR_LABEL = 'block max-w-full truncate px-1 text-xs font-medium';

/**
 * The count: the notification bell's disc — a 14 px disc for one figure, a 20 px pill for two (9+), the theme's accent
 * with its own ink, 11 px figures centred — its start 4 px past the icon's centre, its top on the pill's top edge.
 */
const TAB_BAR_COUNT = [
  'absolute top-0 start-1/2 ms-1 flex h-3.5 items-center justify-center rounded-full pointer-events-none',
  'bg-primary text-primary-foreground text-xs leading-auto font-medium tabular-nums whitespace-nowrap',
].join(' ');
const COUNT_ONE = 'w-3.5';
const COUNT_TWO = 'w-5';

/** The figures the disc shows: the count, or 9+ past 9. */
const countWords = (count: number) => (count > 9 ? '9+' : String(count));

/** What a TabBar takes beside a `nav`'s own props. */
export type TabBarProps = ComponentProps<'nav'> & {
  /** The current destination's `value`, held by you; give `onValueChange` with it. */
  value?: string;
  /** The destination current at first, when the bar holds it. */
  defaultValue?: string;
  /** Called with a destination's `value` when a press, a tap, Enter or Space selects another one. */
  onValueChange?: (value: string) => void;
  /**
   * `sticky` (the default) stands at the foot of what scrolls — the page, or a column it ends — and takes its own room;
   * `fixed` stands over the window's foot (leave the page that room); `static` stays where it is written.
   */
  position?: TabBarPosition;
};

/**
 * A phone screen's bottom navigation: three to five destinations, each an icon over a short word, the current one
 * marked. Holds `TabBarItem`s. `defaultValue` (or `value` with `onValueChange`) names the current one by its `value`;
 * the landmark is named "Main" unless you give `aria-label`. Sticky at the foot of the scroll by default
 * (`position="fixed"` to stand over the window's foot); it pads its foot by the phone's safe area. Show it on phones
 * only with your own class (`className="narrow:hidden"`).
 */
export function TabBar({
  value,
  defaultValue,
  onValueChange,
  position = 'sticky',
  className,
  children,
  'aria-label': label = 'Main',
  ...props
}: TabBarProps) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const select = (next: string) => {
    if (next === current) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  return (
    <TabBarContext.Provider value={{ value: current, select }}>
      <nav data-slot="tab-bar" aria-label={label} className={cn(TAB_BAR, POSITION[position], className)} {...props}>
        <ul data-slot="tab-bar-list" className={TAB_BAR_LIST}>
          {children}
        </ul>
      </nav>
    </TabBarContext.Provider>
  );
}

/** What a TabBarItem takes beside a link's own props. */
export type TabBarItemProps = Omit<ComponentProps<'a'>, 'onClick' | 'onSelect'> & {
  /** The destination's name for the bar's `value`. */
  value: string;
  /** The pack icon over the word, by its name. */
  icon: IconName;
  /** The short word under the icon (with `asChild`, your element, its children the word). */
  children: ReactNode;
  /** Where it goes; left out (and no `asChild`), the destination is a button that runs `onSelect`. */
  href?: string;
  /** Runs on every press, Enter or Space, the current destination's too (scroll its page to the top, open a search). */
  onSelect?: () => void;
  /** Your press handler, before the bar's; `event.preventDefault()` keeps the current destination. */
  onClick?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
  /** How many are new there, drawn as a disc at the icon's top end (9+ past 9); none at 0 or left out. */
  count?: number;
  /** The words a screen reader hears for the count after the name (`(n) => \`${n} unread\``); the number by default. */
  countLabel?: (count: number) => string;
  /**
   * Draw the destination on your one element (a router's link), its children the word; give that element its own
   * attributes (the bar adds its look, its press, its keys and the current mark).
   */
  asChild?: boolean;
};

/**
 * One destination of a TabBar: its `icon` (the pack's name) over its word (the children), a link with `href`, your
 * router's link with `asChild` (`<TabBarItem value="inbox" icon="inbox" asChild><RouterLink to="/inbox">Inbox
 * </RouterLink></TabBarItem>`), or a button that runs `onSelect`. `count` draws the disc at the icon's top end.
 */
export function TabBarItem({
  value,
  icon,
  children,
  href,
  onSelect,
  onClick,
  onKeyDown,
  count,
  countLabel = String,
  asChild = false,
  className,
  ...props
}: TabBarItemProps) {
  const bar = useTabBar();
  const isCurrent = bar.value === value;
  const counted = count !== undefined && count > 0;
  const press = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    bar.select(value);
    onSelect?.();
  };
  // Space presses a link as it presses a button (a button takes Space itself)
  const key = (event: KeyboardEvent<HTMLAnchorElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== ' ' || event.currentTarget.tagName !== 'A') return;
    event.preventDefault();
    event.currentTarget.click();
  };
  const content = (words: ReactNode) => (
    <>
      <span data-slot="tab-bar-item-icon" className={TAB_BAR_ICON}>
        <Glyph icon={icon} box={{ w: 20, h: 20 }} />
        {counted ? (
          <span
            data-slot="tab-bar-item-badge"
            aria-hidden="true"
            className={cn(TAB_BAR_COUNT, count > 9 ? COUNT_TWO : COUNT_ONE)}
          >
            {countWords(count)}
          </span>
        ) : null}
      </span>
      <span data-slot="tab-bar-item-label" className={TAB_BAR_LABEL}>
        {words}
      </span>
      {counted ? <span className="sr-only">{`, ${countLabel(count)}`}</span> : null}
    </>
  );
  const control = cn(TAB_BAR_ITEM, className);
  const current = isCurrent ? 'page' : undefined;
  const item = asChild ? (
    // your element keeps its own attributes: the bar adds its look, its press, its keys and the current mark
    <Slot.Root
      data-slot="tab-bar-item-control"
      className={control}
      onClick={press}
      onKeyDown={key}
      aria-current={current}
    >
      <Slot.Slottable child={children}>{(inner) => content(inner)}</Slot.Slottable>
    </Slot.Root>
  ) : href === undefined ? (
    // the caller's key handler reaches the button too (the link's handler type, one event shape)
    <button
      type="button"
      {...(props as ComponentProps<'button'>)}
      data-slot="tab-bar-item-control"
      className={control}
      onClick={press}
      onKeyDown={key as unknown as KeyboardEventHandler<HTMLButtonElement>}
      aria-current={current}
    >
      {content(children)}
    </button>
  ) : (
    <a
      href={href}
      {...props}
      data-slot="tab-bar-item-control"
      className={control}
      onClick={press}
      onKeyDown={key}
      aria-current={current}
    >
      {content(children)}
    </a>
  );
  return (
    <li data-slot="tab-bar-item" className={TAB_BAR_CELL}>
      {item}
    </li>
  );
}
