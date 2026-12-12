'use client';

// Tabs: the row of pill tabs a person switches a list's views with (one selected, the others resting, sometimes a
// trailing icon control) and the panels they show. Looks of the row:
//   default    the white view pills above a list: each tab IS the theme's Link as its view pill (link.tsx,
//              `variant="default"`, 28 px), and the selected tab its current-page look (the grey fill, the dark words
//              and the plain hairline ring), the link's own words keyed on the tab's `aria-selected` (a tab is
//              selected, never a page: it carries no `aria-current`);
//   ghost      the quiet row: no fill until selected, 12 px words in grey, 12 px beside them and 2 px around each tab,
//              drawn by this component itself;
//   segmented  the segmented control: a white pill with a hairline border around 24 px segments that touch, the
//              selected one filled and ringed. It is a tablist of `button[role=tab]` with `aria-selected` and a roving
//              tabindex (tabs switching a view, not a value picker), so it is a look of these tabs. The pill is as wide
//              as its segments;
//   outline    the white row of ringed pills: the quiet tab's box on the page's white, each tab ringed by a hairline
//              with two soft shadows, the selected one the light grey fill, the dark words and the darker hairline
//              alone; and the tabs GROW to share the row (its tablist fills it), where the quiet row's tabs sit at
//              their words' widths.
// The row (except the segmented pill) takes its container's width, its tabs centred in it on their gap (8 px between
// the view pills, 4 px where a trailing control sits, and the quiet row's 2 px with each tab's own 2 px). The trailing
// control is the theme's IconButton (`TabsAction`), after the tablist and outside it: a tablist holds tabs alone. The
// keyboard is Radix's tabs (role tablist and tab, `aria-selected`, the arrow keys moving focus and selection along the
// row with wrap, Home and End).
import { cva, type VariantProps } from 'class-variance-authority';
import { Tabs as TabsPrimitive } from 'radix-ui';
import {
  type AriaAttributes,
  Children,
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useCountAfterCut } from '@/lib/goop/trail/count-after-cut';
import { titleWhenCut } from '@/lib/goop/trail/cut-title';
import '@/lib/goop/trail/focus-modality';
import type { IconName } from '@/lib/goop/trail/glyph';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { segmentedSkin } from '@/lib/goop/trail/segmented-skin';
import { cn } from '@/lib/goop/trail/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';
import { Link } from '@/components/ui/goop/trail/link';

type TabsVariant = 'default' | 'ghost' | 'segmented' | 'outline';
type TabsSize = 'sm' | 'md';

/** The selected tab's value, so a sliding row can slide and keep its selected tab in view. */
const TabsValueContext = createContext<string | undefined>(undefined);
/** The row's look, handed to its tabs. */
const TabsVariantContext = createContext<TabsVariant>('default');
/** The row's size, handed to its tabs. */
const TabsSizeContext = createContext<TabsSize>('md');
/** Whether the tabs stand in a column (`orientation="vertical"`), handed to the row, its tabs and its panels. */
const TabsVerticalContext = createContext(false);

// The segmented look's pill, selected segment, words and slide: the theme's internal skin, shared with
// SegmentedControl (lib/segmented-skin.ts).
const { pill: SEGMENTED_PILL, selected: SEGMENTED_SELECTED, words: SEGMENT_WORDS, SlideMark } = segmentedSkin;
const useSlidingIndicator = segmentedSkin.useSlide;

/**
 * A row of tabs that switch between panels of content in one place, such as a record's overview and activity.
 * Tabs and the panels they show: `defaultValue` (or `value` with `onValueChange`) names the selected tab. Holds one
 * `TabsList` and a `TabsContent` per tab. Radix's tabs underneath: `orientation`, `dir`, `activationMode`, `asChild`.
 * `orientation="vertical"` stacks the tabs in a column beside their panel (a settings page's sections), Up and Down
 * moving along it.
 * @compose
 * Queue tabs with counts above a list: give each `TabsTrigger` its `count` and a `countLabel` for a screen reader
 * (`count={12} countLabel={(n) => \`${n} open\`}` reads "Orders, 12 open"); a zero is drawn.
 */
export function Tabs({ value, defaultValue, onValueChange, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  const [own, setOwn] = useState(defaultValue);
  // `value`, `defaultValue` and `onValueChange` reach Radix as given; the row follows the selected tab, so a sliding row
  // can slide. A row that starts with a selection passes Radix the one it shows, so one render moves the selected tab
  // and the row together: left uncontrolled, Radix moves its tab first and reports it only in a later effect, a render
  // too late for the row to say it slides (its labels' crossfade would then run on the tab's own timing, under reduced
  // motion too). A row with neither stays Radix's own (a value passed later would switch Radix from uncontrolled to
  // controlled, with its console warning).
  const [handed] = useState(value !== undefined || defaultValue !== undefined);
  const change = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const shown = value ?? (handed ? own : undefined);
  const vertical = props.orientation === 'vertical';
  return (
    <TabsValueContext.Provider value={value ?? own}>
      <TabsVerticalContext.Provider value={vertical}>
        <TabsPrimitive.Root
          data-slot="tabs"
          {...(shown === undefined ? {} : { value: shown })}
          {...(defaultValue === undefined ? {} : { defaultValue })}
          onValueChange={change}
          {...props}
          // The tabs may be narrower than their row's words (in a grid's or a table's cell): the row clips at its end.
          // Vertical, the column of tabs stands at the start of its panel, 16 px from it.
          className={cn('min-w-0', vertical && 'flex items-start gap-4', props.className)}
        />
      </TabsVerticalContext.Provider>
    </TabsValueContext.Provider>
  );
}

/** The props `Tabs` takes, by name. */
export type TabsProps = ComponentProps<typeof Tabs>;

/**
 * The row: its container's width (`w-full`: a flex container would otherwise shrink it to its tabs), its tabs centred
 * on its height from its start; where they run out of room the view pills and the quiet row scroll inside it, their cut
 * end faded; the tablist inside it shares its gap. The quiet row keeps its 5 px corners (it paints no fill). The view
 * pills and the quiet row use the default cursor; the segmented pill inherits its container's. `group/tabs`: the row
 * says when its selected look is sliding (`data-sliding`), for its tabs' labels.
 */
export const tabsListVariants = cva('group/tabs flex items-center relative w-full min-w-0', {
  variants: {
    variant: {
      // 8 px between the pills; 4 px in every row that holds a trailing control (an IconButton of its own). While its
      // pills run past it (`data-scrolls`) the row scrolls them inside itself as the quiet row does, its scrollbar
      // hidden, so a narrow row never cuts a pill mid-word; a scroller clips both ways, so then it keeps 8 px above and
      // below its pills for their ring and shadows (the light shadow reaches 7 px down) and their phone tap areas,
      // given back by its margin. A row that fits its pills is clipped horizontally only, with no extra room, its box
      // its pills' height. While more pills lie past its end (`data-more`) the end fades by a 24 px mask, so on any
      // background (the top bar's grey, a page's white) the cut never slices a word hard
      default: [
        'gap-2 has-[>[data-slot=icon-button]]:gap-1 cursor-default',
        'max-w-full overflow-x-clip [scrollbar-width:none]',
        'data-[scrolls]:overflow-x-auto data-[scrolls]:py-2 data-[scrolls]:-my-2',
        'data-[more]:ltr:mask-r-from-[calc(100%-var(--spacing)*6)]',
        'data-[more]:rtl:mask-l-from-[calc(100%-var(--spacing)*6)]',
      ].join(' '),
      // The quiet row scrolls inside itself, its scrollbar hidden, never wider than its container (a caller's `w-fit`
      // too); its sliding indicator scrolls with its tabs (on a touch screen the tabs themselves are the touch size, so
      // no tap area stands past the scroller)
      ghost: ['gap-0.5 rounded-sm cursor-default', 'max-w-full overflow-x-auto [scrollbar-width:none]'].join(' '),
      // As wide as its segments, which touch; the hairline border on the page's white, the control shadow in light, the
      // raised grey and no shadow in dark.
      segmented: ['w-fit gap-0', SEGMENTED_PILL].join(' '),
      // The quiet row's gap, corners and cursor on the page's white (the same token in dark).
      outline: 'gap-0.5 rounded-sm cursor-default bg-background',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The row stood on end (`orientation="vertical"`): its tabs stacked, each as wide as the widest, the row as wide as
 * them and never squeezed by the panel beside it. It never scrolls sideways (nothing runs past it), so no fade.
 */
const VERTICAL_ROW = 'flex-col items-stretch w-fit shrink-0 overflow-visible';

/** The tablist in a column: its tabs stacked and stretched to one width. */
const VERTICAL_TABLIST = 'flex-col items-stretch';

/** A tab in a column: its words at its start edge, as a list of sections reads. */
const VERTICAL_TAB = 'justify-start text-start';

/** The props a screen reader reads as the tablist's: its `aria-*`, apart from the rest. */
function tablistAria(props: Record<string, unknown>) {
  const aria: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, given] of Object.entries(props)) (key.startsWith('aria-') ? aria : rest)[key] = given;
  return { aria: aria as AriaAttributes, rest };
}

/**
 * Whether a look's selected state slides. An indicator travels only where the selected look is ONE shape moving along a
 * shared row and the resting tabs draw nothing of their own (the quiet row's bare words, the segments inside their one
 * pill). Where every tab draws its own resting shape (its own fill, ring or shadows: the view pills, the outlined row),
 * a travelling pill passes over and beside those shapes and reads as a ghost of a second pill: there nothing travels,
 * and the selected look changes in place (the tab's own fill, border, shadows and words crossfade on its own
 * transition, at once under reduced motion). A new look of the row must say which it is.
 */
const SLIDES = { default: false, ghost: true, segmented: true, outline: false } as const satisfies Record<
  TabsVariant,
  boolean
>;
type SlidingVariant = { [V in TabsVariant]: (typeof SLIDES)[V] extends true ? V : never }[TabsVariant];
const slidesIn = (variant: TabsVariant): variant is SlidingVariant => SLIDES[variant];

/**
 * The indicator of a look that slides (`SLIDES`): the selected look, drawn on its own while it slides from the old tab
 * to the new one, and gone at rest, where each tab paints its own selected look (so the row at rest is unchanged). It
 * is the selected tab's fill, ring and shadows, under the tabs (which are transparent at rest).
 */
const indicatorClasses: Record<SlidingVariant, string> = {
  ghost: 'border-half border-transparent bg-clip-padding bg-tint-strong',
  segmented: SEGMENTED_SELECTED,
};

/**
 * The selected tab kept whole in a row that scrolls (the quiet row in a narrow box): where it stands past either end,
 * the row scrolls the least that shows it. Read from the boxes the page draws, so a row laid right to left scrolls the
 * same way. A row that holds all its tabs, or does not scroll, is left as it is.
 */
function showSelected(row: HTMLElement, behavior: ScrollBehavior) {
  if (row.scrollWidth <= row.clientWidth || typeof row.scrollBy !== 'function') return;
  const tab = row.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
  if (!tab) return;
  const edge = row.getBoundingClientRect();
  const start = edge.left + row.clientLeft;
  const end = start + row.clientWidth;
  const box = tab.getBoundingClientRect();
  const by = box.left < start ? box.left - start : box.right > end ? box.right - end : 0;
  if (by !== 0) row.scrollBy({ left: by, behavior });
}

/**
 * The row keeps its selected tab in view (`showSelected`) as the selection changes: at once on the first paint and
 * under reduced motion, with the browser's smooth scroll after; and at once whenever the row or its tabs are laid out
 * anew (a box that gets its width after the first paint, a font that widens the words, a narrower window). It says
 * while more tabs lie past an end it draws inside the window (`data-more`), for the cut end's fade, and while its tabs
 * run past it at all (`data-scrolls`), for the view pills' row, which scrolls only then.
 */
function useSelectedInView(rowRef: RefObject<HTMLDivElement | null>, selected: string | undefined, vertical: boolean) {
  const painted = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the row follows the selected tab's value alone
  useLayoutEffect(() => {
    const row = rowRef.current;
    const view = row?.ownerDocument.defaultView;
    const first = !painted.current;
    painted.current = true;
    if (!row || !view || vertical) return;
    const still = first || view.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    showSelected(row, still ? 'instant' : 'smooth');
  }, [selected]);
  useLayoutEffect(() => {
    const row = rowRef.current;
    const view = row?.ownerDocument.defaultView;
    // a column never scrolls sideways: no fade, no scroller
    if (!row || !view || vertical) return;
    // The row says while more tabs lie past its end (`data-more`, its fade): read on every scroll and new layout. A row
    // whose box ends at the window's own edge is cut there with no fade; one that ends inside the window (a narrower
    // column) fades
    const page = row.ownerDocument.documentElement;
    const more = () => {
      const past = row.scrollWidth - row.clientWidth;
      const edge = row.getBoundingClientRect();
      const inside = view.getComputedStyle(row).direction === 'rtl' ? edge.left > 1 : edge.right < page.clientWidth - 1;
      // Any cut fades: a whole pixel of overflow is enough.
      row.toggleAttribute('data-more', past >= 1 && Math.abs(row.scrollLeft) < past - 0.5 && inside);
      // And while its tabs run past it at all (`data-scrolls`), for the view pills' row, a scroller only then.
      row.toggleAttribute('data-scrolls', past >= 1);
    };
    more();
    row.addEventListener('scroll', more, { passive: true });
    view.addEventListener('resize', more);
    const Observer = view.ResizeObserver;
    const observer =
      Observer === undefined
        ? undefined
        : new Observer(() => {
            showSelected(row, 'instant');
            more();
          });
    observer?.observe(row);
    const tabs = row.querySelector('[data-slot="tabs-list-inner"]');
    if (tabs) observer?.observe(tabs);
    return () => {
      row.removeEventListener('scroll', more);
      view.removeEventListener('resize', more);
      observer?.disconnect();
    };
  }, [rowRef, vertical]);
}

/**
 * The quiet row's one hover pill (the owner, 24 Nov): the tabs' own hover wash, drawn once under the tabs and moved to
 * the tab under a mouse or a pen. The row says what it does in `data-hover-pill`: `fresh` (shown where it stands, fading
 * in), `on` (shown, gliding to the next tab, place and width) and `drop` (gone at once: its tab was just selected);
 * absent, it fades out where it is. It never stands on the selected tab (that tab keeps its own fill) nor on a disabled
 * one, and never crosses the selected tab (past it a new one fades in). The keyboard draws none: focus keeps its ring.
 * A touch draws none: a tab keeps its own press look. Everything runs on the hover timing, at once under reduced
 * motion. While it shows, every unselected tab's own wash is unseen (a held picture's forced hover too, so two tabs are
 * never lit); while it does not, each tab's own wash stands, so a forced hover cell draws as before.
 */
function useHoverPill(
  rowRef: RefObject<HTMLDivElement | null>,
  pillRef: RefObject<HTMLSpanElement | null>,
  on: boolean,
) {
  useLayoutEffect(() => {
    const row = rowRef.current;
    const pill = pillRef.current;
    if (!on || !row || !pill) return;
    let lit: HTMLElement | null = null;
    let frame = 0;
    const set = (state: 'fresh' | 'on' | 'drop' | null) => {
      if (state === null) row.removeAttribute('data-hover-pill');
      else row.setAttribute('data-hover-pill', state);
    };
    // the tab's box in the row's own space, to the fraction of a pixel, its scroll added
    const boxOf = (tab: HTMLElement) => {
      const at = row.getBoundingClientRect();
      const scale = row.offsetWidth > 0 && at.width > 0 ? at.width / row.offsetWidth : 1;
      const rect = tab.getBoundingClientRect();
      return {
        x: (rect.left - at.left) / scale - row.clientLeft + row.scrollLeft,
        y: (rect.top - at.top) / scale - row.clientTop + row.scrollTop,
        w: rect.width / scale,
        h: rect.height / scale,
      };
    };
    const place = (tab: HTMLElement) => {
      const box = boxOf(tab);
      pill.style.setProperty('--hover-x', `${box.x}px`);
      pill.style.setProperty('--hover-y', `${box.y}px`);
      pill.style.setProperty('--hover-w', `${box.w}px`);
      pill.style.setProperty('--hover-h', `${box.h}px`);
    };
    const selectedTab = () => row.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    const crosses = (from: HTMLElement, to: HTMLElement) => {
      const chosen = selectedTab();
      if (!chosen) return false;
      const a = boxOf(from).x;
      const b = boxOf(to).x;
      const c = boxOf(chosen).x;
      return (c > a && c < b) || (c < a && c > b);
    };
    const off = (state: 'drop' | null = null) => {
      cancelAnimationFrame(frame);
      lit = null;
      set(state);
    };
    const light = (tab: HTMLElement) => {
      if (tab.getAttribute('aria-selected') === 'true' || tab.matches(':disabled, [data-disabled]')) {
        if (lit) off();
        return;
      }
      if (tab === lit) return;
      cancelAnimationFrame(frame);
      const from = lit;
      lit = tab;
      if (row.getAttribute('data-hover-pill') === 'on' && from && !crosses(from, tab)) {
        place(tab);
        return;
      }
      // arriving: placed at once (nothing moves while `fresh`), faded in, and gliding from the next tab on
      set('fresh');
      place(tab);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (lit === tab) set('on');
        });
      });
    };
    const onOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
      const tab = event.target.closest<HTMLElement>('[role="tab"]');
      if (tab && row.contains(tab)) light(tab);
      // another control in the row (its trailing action): its own look alone; a gap between tabs keeps the lit one
      else if (event.target.closest('a, button, [role=button], input')) off();
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') off();
    };
    // the lit tab selected (a press, a key): the pill goes at once, the selected look takes the tab
    const watch = new MutationObserver(() => {
      if (lit?.getAttribute('aria-selected') === 'true') off('drop');
    });
    watch.observe(row, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    row.addEventListener('pointerover', onOver);
    row.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      row.removeEventListener('pointerover', onOver);
      row.removeEventListener('pointerleave', onLeave);
      row.removeAttribute('data-hover-pill');
    };
  }, [rowRef, pillRef, on]);
}

/**
 * The hover pill's paint (`useHoverPill`): the quiet tab's own wash (its half-pixel transparent border, the tint
 * clipped inside it, the pill corners), placed by four custom properties, taking no pointer and no room (it moves by
 * `translate`, so nothing shifts). Under the tabs: it comes before the tablist in the row.
 */
const HOVER_PILL = [
  'absolute top-0 left-0 rounded-pill pointer-events-none',
  'border-half border-transparent bg-clip-padding bg-tint',
  '[--hover-x:0px] [--hover-y:0px] [--hover-w:0px] [--hover-h:0px]',
  'w-(--hover-w) h-(--hover-h) translate-x-(--hover-x) translate-y-(--hover-y)',
  'opacity-0 transition-[opacity] motion-hover',
  'group-data-[hover-pill=fresh]/tabs:opacity-100',
  'group-data-[hover-pill=on]/tabs:opacity-100 group-data-[hover-pill=on]/tabs:transition-[translate,width,height,opacity]',
  'group-data-[hover-pill=drop]/tabs:transition-none',
].join(' ');

/** What a TabsList takes beside a div's own props. */
export type TabsListProps = ComponentProps<'div'> &
  Pick<VariantProps<typeof tabsListVariants>, 'variant'> & {
    /** A control after the tabs, outside the tablist (a `TabsAction`); none by default. */
    action?: ReactNode;
    /**
     * The quiet and outlined rows' tab sides (the view pills and the segments keep theirs): `md` (the default) 12 px,
     * `sm` 4 px for a tight row such as five presets in a 268 px layer; the tabs keep their height and touch size.
     */
    size?: 'sm' | 'md';
  };

/**
 * The row of tabs: `variant="default"` the white view pills, `variant="ghost"` the quiet row, `variant="segmented"` the
 * segmented control (a pill of touching segments, as wide as they are), `variant="outline"` the white row of ringed
 * pills that grow to share its width. The segmented look is for tabs above panels; to pick a value or a mode with no
 * panels of its own, use SegmentedControl. Holds `TabsTrigger`s;
 * `action` is a control after them, outside the tablist (a `TabsAction`). Name the tablist with `aria-label`. The
 * tablist's own props — `ref`, `id` and every `aria-*` — reach the tablist inside the row; `className` and the rest
 * reach the row. In vertical tabs (`Tabs orientation="vertical"`) the row is a column, its selected look changing in
 * place. `size="sm"` tightens the quiet and outlined tabs' sides to 4 px for a narrow row (never a tab's own `px-*`).
 */
export function TabsList({ className, variant, size = 'md', action, children, ref, id, ...props }: TabsListProps) {
  const resolved = variant ?? 'default';
  const vertical = useContext(TabsVerticalContext);
  // A column changes its selected look in place: nothing slides along it.
  const sliding = !vertical && slidesIn(resolved);
  const { aria, rest } = tablistAria(props);
  const rowRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const selected = useContext(TabsValueContext);
  useSlidingIndicator(rowRef, indicatorRef, selected);
  useSelectedInView(rowRef, selected, vertical);
  // The quiet row's hover pill: a row of bare words, so one shape can travel; a column changes in place.
  const hovering = resolved === 'ghost' && !vertical;
  const hoverPillRef = useRef<HTMLSpanElement>(null);
  useHoverPill(rowRef, hoverPillRef, hovering);
  return (
    <TabsVariantContext.Provider value={resolved}>
      {/* the caller's attributes first: a `Tabs asChild` round the row hands it the root's own, never its slot */}
      <div
        {...rest}
        ref={rowRef}
        data-slot="tabs-list"
        data-variant={resolved}
        data-size={size}
        className={cn(tabsListVariants({ variant: resolved }), vertical && VERTICAL_ROW, className)}
      >
        {sliding ? <SlideMark rowRef={rowRef} selected={selected} /> : null}
        {/* The selected look while it slides, in a look that slides (`SLIDES`): placed and moved by */
        /* `useSlidingIndicator`, hidden at rest. */}
        {sliding && slidesIn(resolved) ? (
          <span
            ref={indicatorRef}
            aria-hidden="true"
            data-slot="tabs-indicator"
            className={cn(
              'absolute hidden data-[sliding]:block rounded-pill pointer-events-none',
              indicatorClasses[resolved],
            )}
          />
        ) : null}
        {hovering ? <span ref={hoverPillRef} aria-hidden="true" data-slot="tabs-hover" className={HOVER_PILL} /> : null}
        {/* The outlined row's tablist fills the row, so its tabs grow to share it; the others hug their tabs. */}
        <TabsPrimitive.List
          ref={ref}
          id={id}
          {...aria}
          data-slot="tabs-list-inner"
          className={cn(
            'flex items-center gap-[inherit]',
            resolved === 'outline' && 'grow min-w-0',
            vertical && VERTICAL_TABLIST,
          )}
        >
          <TabsSizeContext.Provider value={size}>{children}</TabsSizeContext.Provider>
        </TabsPrimitive.List>
        {/* The quiet row's end, while more tabs lie past it (`data-more`): a short fade of the page's ground */
        /*             over the cut, so the cut never slices a word hard; it holds to the row's end edge as the row */
        /*             scrolls, takes */
        /*             no room (its 24 px given back with the row's 2 px gap) and lets every click through */}
        {resolved === 'ghost' && !vertical ? (
          <span
            aria-hidden="true"
            data-slot="tabs-edge"
            className="hidden group-data-[more]/tabs:block sticky end-0 shrink-0 self-stretch w-6 -ms-6.5 pointer-events-none bg-linear-to-l from-background"
          />
        ) : null}
        {action}
      </div>
    </TabsVariantContext.Provider>
  );
}

/**
 * While the selected look slides (in a look that slides, `SLIDES`), every tab's label crossfades on the slide's own
 * duration and ease (overriding the instant hover and press steps), and nothing else of a tab fades: the indicator
 * carries the fill, so the old tab drops it and the new one holds its own back (`data-indicator`) at once.
 */
const slidingTabClasses = [
  'group-data-[sliding]/tabs:transition-[color] group-data-[sliding]/tabs:duration-base group-data-[sliding]/tabs:ease-enter',
  'group-data-[sliding]/tabs:hover:duration-base group-data-[sliding]/tabs:hover:ease-enter',
  'group-data-[sliding]/tabs:active:duration-base group-data-[sliding]/tabs:active:ease-enter',
].join(' ');

/**
 * The pill tab's box, type and motion, shared by the quiet tab and the outlined one: 28 px, 12 px sides, 2 px around
 * it, the hairline border, the 12 px medium words in grey, growing in its row.
 */
const pillTabClasses = [
  'flex items-center justify-center grow shrink-0 relative h-control-sm px-3 py-1 m-0.5 gap-1.5 rounded-pill',
  'border-half bg-clip-padding select-none whitespace-nowrap',
  'text-center align-top text-sm leading-auto font-medium text-muted-foreground',
  'transition-[border,background-color,color,opacity] motion-enter',
  'hover:motion-press active:motion-press',
  // a hit area 2 px past the tab, over its own margin
  'before:absolute before:-inset-0.5',
  'disabled:opacity-disabled-soft',
  // on a touch screen a tab row's item grows to the touch size (lib/touch-kit.ts), high and wide at least (a short
  // word, "All", is narrower), its words centred
  TOUCH_BOX,
  'touch:min-w-control-touch',
].join(' ');

/**
 * The quiet tab: no fill at rest, the grey words, the hover wash and darker words (never over the selected fill), the
 * grey fill and the dark words when selected, and a fade when disabled. Its keyboard ring is the view pill's, on the
 * keyboard-focus hook.
 */
const ghostTabClasses = [
  pillTabClasses,
  // Its words' width, up to the cap; no border of its own.
  'max-w-pane-xs border-transparent',
  // The wash is the view pill's light grey in light, with its own dark wash in dark.
  'hover:not-aria-selected:bg-tint hover:not-aria-selected:text-secondary-foreground',
  'active:not-aria-selected:bg-tint active:not-aria-selected:text-secondary-foreground',
  // While the row's one hover pill shows (`useHoverPill`), no unselected tab paints its own wash.
  'group-data-[hover-pill=fresh]/tabs:not-aria-selected:bg-transparent!',
  'group-data-[hover-pill=on]/tabs:not-aria-selected:bg-transparent!',
  'aria-selected:bg-tint-strong aria-selected:text-foreground',
  // Its fill held back while the indicator slides onto it.
  'aria-selected:data-[indicator]:bg-transparent',
  // The keyboard ring, as on the view pill (the 1 px accent ring inside its edge), on the keyboard-focus hook.
  'focus-keyboard:outline-solid focus-keyboard:outline-1 focus-keyboard:-outline-offset-1 focus-keyboard:outline-ring',
].join(' ');

/**
 * The segment: 24 px, 8 px sides, the 12 px words in grey and no fill at rest, darker words on hover; selected, the
 * light grey fill, the dark words, a hairline ring and the control shadow (in dark the raised fill, its ring and its
 * shadow); the 1 px accent outline on keyboard focus. No transition.
 */
const segmentedTabClasses = [
  // Relative: above the indicator, which slides under the segments.
  'relative grow shrink-0 h-control-xs min-w-control-xs max-w-pane-xs px-2 rounded-pill whitespace-nowrap',
  'text-center text-sm leading-normal',
  SEGMENT_WORDS,
  // The selected fill (muted-strong), ring and shadows together: the ring is opaque, and it lies on the list's own
  // half-pixel border, where a transparent ring would stack on it.
  'aria-selected:bg-muted-strong aria-selected:text-secondary-foreground',
  'aria-selected:shadow-xs aria-selected:ring-half aria-selected:ring-border',
  'dark:aria-selected:bg-line',
  // Its fill, ring and shadows held back while the indicator slides onto it, in each mode.
  'aria-selected:data-[indicator]:bg-transparent aria-selected:data-[indicator]:shadow-none aria-selected:data-[indicator]:ring-0',
  'dark:aria-selected:data-[indicator]:bg-transparent dark:aria-selected:data-[indicator]:shadow-none',
  'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
  // Disabled: the other tabs' fade.
  'disabled:opacity-disabled-soft',
  // On a touch screen a segment grows to the touch size, high and wide at least (lib/touch-kit.ts), its words centred
  // as a button centres them; the pill round the segments grows with them.
  TOUCH_BOX,
  'touch:min-w-control-touch',
].join(' ');

/**
 * The outlined tab: the pill tab's box with no cap on its width (it grows to share the row), the white fill and the
 * grey words at rest, ringed by a hairline over two soft shadows; on hover and press the light grey wash, the darker
 * words and a darker hairline; selected, the light grey fill, the dark words and the darker hairline alone; the 1 px
 * accent outline inside its edge on keyboard focus. The ring is the tab's own hairline border, over the row's
 * background, in the token that is black in light and white in dark.
 */
const outlineTabClasses = [
  pillTabClasses,
  'bg-control border-hairline shadow-xs',
  // A tab is never wider than its row: a label past it ends in the ellipsis (the tabs keep their natural widths and
  // never shrink, so labels are not cut early).
  'max-w-full',
  // Hover and press alike, never over the selected tab: in light the pale surface (the tint over the control would
  // match the selected grey, so a hovered tab would look selected); in dark the tint over the control.
  'hover:not-aria-selected:bg-subtle hover:not-aria-selected:text-secondary-foreground',
  'dark:hover:not-aria-selected:tinted-control dark:active:not-aria-selected:tinted-control',
  'hover:not-aria-selected:border-hairline-strong',
  'active:not-aria-selected:bg-subtle active:not-aria-selected:text-secondary-foreground',
  'active:not-aria-selected:border-hairline-strong',
  // The fill: the black token at 5 % over the row's white background; in dark the raised fill below.
  'aria-selected:bg-tint-strong aria-selected:text-foreground',
  'aria-selected:border-hairline-strong aria-selected:shadow-none',
  // Selected in place, with no indicator (`SLIDES`): its shadows fade with its fill and border, on the enter timing
  // (`IN_PLACE`).
  'transition-[border,background-color,box-shadow,color,opacity]',
  'focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring',
].join(' ');

/**
 * A look that changes in place (`SLIDES`) crossfades its tabs on the theme's enter timing (its base duration and enter
 * curve; the base duration is the theme's 0.01 ms under reduced motion, so at once); the view pill's ring on its
 * `::after` too (`IN_PLACE_RING`, the view pill alone: an `after:` class gives a tab with no `::after` an empty one, a
 * flex item that would shift the outlined tab's words). Named here because a `transition-[…]` utility's own default
 * duration and curve (150 ms on cubic-bezier(0.4, 0, 0.2, 1), running under reduced motion too) would otherwise win
 * over the pill's `motion-enter`, whereas a duration and an ease utility set the variables it reads.
 */
const IN_PLACE = 'duration-base ease-enter';
const IN_PLACE_RING = 'after:duration-base after:ease-enter';

/**
 * The pill tab's small size (`size="sm"` on the row): 4 px sides in place of 12, its height, words and touch size kept,
 * so five short tabs fit a 268 px layer. The quiet and outlined tabs alone: they share the pill tab's box.
 */
const SMALL_PILL_TAB = 'px-1';

const ownTabClasses = {
  ghost: ghostTabClasses,
  segmented: segmentedTabClasses,
  outline: outlineTabClasses,
} as const;

/**
 * A tab's label is one line. Its words sit in a box of their own, so where the tab meets its cap (the 200 px of the
 * pills and segments, the row itself for the outlined tabs) they end in an ellipsis inside the tab, never past it; the
 * whole words stay in the page and, while cut, in the box's `title` on hover. A caller's own element (an icon) stays
 * the tab's own item, its gap kept.
 */
const TAB_LABEL = 'block min-w-0 truncate';

function labelled(children: ReactNode): ReactNode {
  // a tab drawn on the caller's one element (`asChild`) keeps that element as it is
  if (!Children.toArray(children).some((child) => typeof child === 'string' || typeof child === 'number'))
    return children;
  return Children.map(children, (child) =>
    typeof child === 'string' || typeof child === 'number' ? (
      <span data-slot="tabs-trigger-label" className={TAB_LABEL} onPointerEnter={titleWhenCut}>
        {child}
      </span>
    ) : (
      child
    ),
  );
}

/**
 * The view pill's selected look: the link's current-page words (link.tsx, the default variant), each keyed on the
 * tab's `aria-selected` in place of `aria-current="page"`, so a screen reader hears a selected tab, not a page. Written
 * out, as the class compiler reads only words it sees; a test holds them to the link's, word for word.
 */
const VIEW_PILL_SELECTED = [
  'aria-selected:tinted-strong-background aria-selected:text-accent-foreground',
  'aria-selected:after:shadow-none aria-selected:after:ring-hairline',
  'aria-selected:after:ring-half',
  'dark:aria-selected:text-accent-foreground dark:aria-selected:after:shadow-none',
].join(' ');

/**
 * A tab's count: the sidebar count's quiet number (SidebarMenuBadge: 11 px at weight 450, tabular digits, the grey ink),
 * after the words — after their ellipsis too where they are cut (`useCountAfterCut`) — and never cut. It keeps its grey
 * on the selected tab, under the pointer and on a press.
 */
const TAB_COUNT = 'shrink-0 text-xs leading-auto font-book tabular-nums text-muted-foreground';

/**
 * Where a tab holds a count, its words and count stand 6 px apart (the quiet and outlined tabs' own gap): the view pill
 * and the segment, which lay out one label alone, become a centred row for it.
 */
const COUNTED_TAB = { default: 'gap-1.5', segmented: 'flex items-center justify-center gap-1.5' } as const;

/** A counted tab's label, which its count follows (`useCountAfterCut`, lib/count-after-cut.ts): the count's previous sibling. */
function tabLabel(_tab: HTMLElement, count: HTMLElement): HTMLElement | null {
  const label = count.previousElementSibling;
  return label instanceof HTMLElement && label.getAttribute('data-slot') === 'tabs-trigger-label' ? label : null;
}

/** The count drawn after a tab's words; a screen reader hears it once, after the name (", 12 open"). */
function TabCount({ count, countLabel }: { count: number; countLabel: (count: number) => string }) {
  const figure = useRef<HTMLSpanElement | null>(null);
  useCountAfterCut(figure, tabLabel);
  return (
    <span ref={figure} data-slot="tabs-trigger-count" className={TAB_COUNT}>
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{`, ${countLabel(count)}`}</span>
    </span>
  );
}

/** What a TabsTrigger takes beside Radix's trigger. */
export type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Trigger> & {
  /**
   * How many the tab's view holds ("Orders 12"), drawn after its words as a quiet number; 0 is drawn (an empty queue
   * says so), and a tab with no `count` draws none. Not drawn on a tab drawn on your own element (`asChild`).
   */
  count?: number;
  /** The words a screen reader hears for the count after the tab's name (`(n) => \`${n} open\``); the number by default. */
  countLabel?: (count: number) => string;
};

/**
 * One tab in the TabsList; its value names the TabsContent it shows.
 *
 * One tab: its words, its `value` (the panel it shows), `disabled`, and a `count` after its words. In the view pills it
 * is the theme's Link at its view pill, the selected one at its current-page look; in the quiet row, the segmented
 * control and the outlined row this component's own tab. Every tab has an invisible 44 px tap area on a phone, so the
 * row keeps its height.
 */
export function TabsTrigger({ className, value, children, count, countLabel = String, ...props }: TabsTriggerProps) {
  const variant = useContext(TabsVariantContext);
  const size = useContext(TabsSizeContext);
  const vertical = useContext(TabsVerticalContext);
  const counted = count !== undefined && !props.asChild;
  const words = counted ? (
    <>
      {labelled(children)}
      <TabCount count={count} countLabel={countLabel} />
    </>
  ) : (
    labelled(children)
  );
  const countedClasses = counted && (variant === 'default' || variant === 'segmented') ? COUNTED_TAB[variant] : null;
  if (variant !== 'default')
    return (
      <TabsPrimitive.Trigger
        data-slot="tabs-trigger"
        value={value}
        className={cn(
          ownTabClasses[variant],
          size === 'sm' && (variant === 'ghost' || variant === 'outline') && SMALL_PILL_TAB,
          slidesIn(variant) && !vertical ? slidingTabClasses : IN_PLACE,
          countedClasses,
          vertical && VERTICAL_TAB,
          className,
        )}
        {...props}
      >
        {words}
      </TabsPrimitive.Trigger>
    );
  // The view pill's disabled fade (0.6), which the link has no look for. Each view pill is its own pill, so nothing
  // slides (`SLIDES`): the selected fill, ring and words crossfade in place on the link's own transition, on the
  // enter timing (`IN_PLACE`).
  return (
    <Link
      variant="default"
      size="md"
      {...{ asChild: true }}
      className={cn(
        VIEW_PILL_SELECTED,
        'disabled:opacity-disabled-soft',
        IN_PLACE,
        IN_PLACE_RING,
        // on a touch screen the view pill grows to the touch size, high and wide at least, as every tab row's item does
        // (lib/touch-kit.ts)
        TOUCH_BOX,
        'touch:min-w-control-touch',
        countedClasses,
        vertical && VERTICAL_TAB,
        className,
      )}
    >
      <TabsPrimitive.Trigger data-slot="tabs-trigger" value={value} {...props}>
        {words}
      </TabsPrimitive.Trigger>
    </Link>
  );
}

/**
 * The trailing control's icon colours: a pale grey that recedes at rest (subtle-foreground, its own dark value in dark) and the
 * dark text colour on hover, press and while open (accent-foreground, white in dark), where the quiet IconButton's own
 * icon is the mid grey. Written in each mode, so the button's dark colour gives way. An outline drawing paints with its
 * strokes, so the colour is their stroke; a filled drawing paints with its fill, so the same colours are its fill (an
 * outline drawing keeps its fill at none, a filled one its stroke: each takes only its own), in each mode too.
 */
const TABS_ACTION_ICON = [
  'stroke-subtle-foreground dark:stroke-subtle-foreground fill-subtle-foreground dark:fill-subtle-foreground',
  'group-hover/icon-button:group-not-disabled/icon-button:stroke-accent-foreground group-active/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
  'group-hover/icon-button:group-not-disabled/icon-button:fill-accent-foreground group-active/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
  'group-data-[state=open]/icon-button:stroke-accent-foreground group-data-[state=open]/icon-button:fill-accent-foreground',
].join(' ');

/**
 * An optional ink box in the 14 px box (`data-ink` on the control), for fine-tuning an icon's size. An attribute JSX
 * accepts but no exported type names, so your editor never offers it; read here and kept off the page.
 */
type Measured = { 'data-ink'?: ComponentProps<typeof IconButtonIcon>['ink'] };

/** A trailing control of the row (a new view, a view's options): the theme's quiet 28 px IconButton, named. */
export function TabsAction({
  icon,
  className,
  ...rest
}: Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size' | 'children'> & {
  /** A pack icon name (an outline or a filled one). */
  icon: IconName;
}) {
  const { 'data-ink': ink, ...props } = rest as typeof rest & Measured;
  // Its own disabled fade (0.6), where the 28 px quiet button uses the theme's 0.5.
  return (
    <IconButton
      variant="ghost"
      shape="pill"
      size="md"
      // As wide as its icon's box wherever it is placed (a flex column would stretch it)
      className={cn('w-fit disabled:opacity-disabled-soft', className)}
      {...props}
    >
      <IconButtonIcon icon={icon} {...(ink !== undefined ? { ink } : {})} className={TABS_ACTION_ICON} />
    </IconButton>
  );
}

/** The props `TabsAction` takes, by name. */
export type TabsActionProps = ComponentProps<typeof TabsAction>;

/**
 * The panel a tab shows: shown while its tab is selected, a Tab stop after it. Its content is the caller's. 16 px under
 * its row; in vertical tabs beside the column, taking the rest of the width.
 */
export function TabsContent({ className, children, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  const vertical = useContext(TabsVerticalContext);
  const selected = useContext(TabsValueContext) === props.value;
  // The panel selected at mount holds an enter animation back on the first paint, as Radix's own guard does, but by an
  // attribute its class reads (`data-first-paint`, one frame) and not by the inline `animation-duration: 0s` Radix
  // writes on it: until it is first left, that panel is Radix's panel as its child (`held`), whose own style is the
  // caller's alone and so outweighs Radix's. Left once, it is Radix's plain panel (its guard long over), so a hidden
  // panel is still drawn, empty, for its tab to name. A caller's `asChild` keeps Radix's own.
  const [atMount] = useState(selected);
  const [left, setLeft] = useState(false);
  if (!selected && !left) setLeft(true);
  const [firstPaint, setFirstPaint] = useState(selected);
  useEffect(() => {
    if (!firstPaint) return;
    const frame = requestAnimationFrame(() => setFirstPaint(false));
    return () => cancelAnimationFrame(frame);
  }, [firstPaint]);
  const held = atMount && !left && !props.asChild;
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      data-first-paint={firstPaint ? '' : undefined}
      className={cn(vertical ? 'grow min-w-0' : 'mt-4', 'data-[first-paint]:animate-none', className)}
      {...props}
      {...(held ? { asChild: true } : {})}
    >
      {held ? <div style={{ animationDuration: props.style?.animationDuration }}>{children}</div> : children}
    </TabsPrimitive.Content>
  );
}

/** The props `TabsContent` takes, by name. */
export type TabsContentProps = ComponentProps<typeof TabsContent>;
