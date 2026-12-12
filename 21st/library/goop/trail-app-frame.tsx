'use client';

// AppFrame, a template: the frame every app page starts from, composed from the theme's components. It fills the window
// and paints the canvas; a RAIL at its start holds the caller's Sidebar (itself the `nav`) at the Sidebar's own width
// and the frame's whole height; beside it the PANEL (the page's one `main`) holds the caller's TopBar (pass it
// `role="banner"`) in `header`, above a body that is the frame's one scroller from `wide` up (the document never scrolls
// there). Two looks on the `variant` axis: `default`, the panel inset 8 px from the top, the end and the foot with a
// hairline border all round and the theme's largest corner; `divider`, the panel flush and square with one hairline on
// its start edge. A strip across the foot (`footer`, an `AppFrameFooter`) is OFF unless asked for; with it the panel
// and the rail stand 36 px above the foot and the strip's controls sit on the canvas under them.
// Below the theme's `wide` breakpoint (1,024 px, `breakpoint.wide`) the rail leaves the row and the panel fills the window, with no inset, corner or
// border, in either look; a mounted strip STAYS at every width (its controls are never hidden), the panel ending 36 px
// above the foot as above it. There the document scrolls by default (`scroll="page"`): the frame grows with its
// content, the header holder sticks at the window's top and a mounted strip at its foot, so the browser's own back,
// find and address bar work, and a long value with no break in it (a key, a link) breaks inside its box rather than
// being cut; `scroll="panel"` keeps the panel's body the scroller, for a page with a part pinned under
// its content (a conversation's composer, a list beside its record). The frame OWNS the navigation there.
// `AppFrameTrigger` is the box, shown only below `wide`, of the control that opens it (put the top bar's quiet
// `TopBarAction` in it, at the start of the bar's first group; left empty, the box draws that control itself, with the
// pack's sidebar icon, named "Show navigation"), and that
// control is the trigger of the theme's Sheet: a press opens the rail's own content in it, at the start edge, at the
// content's own width and on the rail's own surface, over the page dimmed behind, focus moved in. Escape, a press on
// the scrim, a link activated inside it, its close control (the sheet's round quiet close button, hidden until keyboard
// focus lands on it, named "Close navigation") and the window growing to `wide` close it, focus back on the trigger. It
// is named for a screen reader (`navigationLabel`, "Navigation") and draws no word. The frame holds the open state
// (`defaultNavigationOpen`), or a caller does (`navigationOpen` / `onNavigationOpenChange`); `data-still` holds it open
// as a static picture and `container` says where it is drawn, as with every layer of the theme. From `wide` up no sheet
// is drawn and the rail holds its content in the row. The breakpoint is read from the window the frame is in (a frame
// of its own may be narrower than the page); a window that answers no width query (in a test) leaves the width unknown,
// and the frame then follows its trigger and its caller as below `wide` (a press can only reach the trigger where it is
// shown).
// Two containers: an `AppFrameSecondPanel` after the panel is a second body container beside it, in the panel's own
// look (inset, border, corner, fill; the frame's 8 px between them), a labelled region with its own header and its own
// scrolling body; the panel, given `size="list"`, is then the narrower list's container at the theme's list width
// (`LAYOUT.panels`, from the layout profile) and the second takes the rest; beside a `fill` panel the second is the
// side pane at the theme's side column width (`LAYOUT.columns.width`, 300 px) and the panel takes the rest. Below the
// breakpoint the profile names, the window holds one container: the second leaves the row, its content reached through
// `AppFrameSecondPanelTrigger` (the box, shown only below `wide`, of the control at the end of the panel's top bar that
// opens it in the theme's Sheet at the end edge, as the rail's trigger opens the navigation at the start), or,
// `inPlace`, it takes the panel's place.
// The frame draws only itself and the navigation's layer: no data, route or words of its own, no skip link (the panel
// takes `id` and `tabIndex` like any element), no width but the window's. Every part takes `className`, last.
// The frame is a `SidebarProvider` (unless it is inside one), so the Sidebar in its rail can be reached from its panel:
// `AppFrameTrigger rail` draws, from `wide` up, the sidebar's rail toggle in the trigger's place (the top bar's quiet
// `TopBarAction` with the pack's sidebar icon), and a `SidebarRailToggle` or `useSidebar()` anywhere in the frame
// switches the rail too. Off by default.
// On a phone (below the theme's `narrow` breakpoint, 641 px, `breakpoint.narrow`) the frame holds a bottom navigation
// when given one (`phoneNav`, a node: the theme's TabBar of the app's few places, as a phone's own apps hold theirs):
// it draws it after the panel, so the keyboard reaches the page first, across the window's foot as the page scrolls
// (in its own row: nothing of the page is ever under it), a mounted strip standing over it there. The menu button stays
// beside it (the sheet still holds what the rail holds beside the places: the account, a search, a team's rows). Given
// none, the frame is the one above, its menu button and sheet alone. From `narrow` up the slot is not shown.
import { cva, type VariantProps } from 'class-variance-authority';
import {
  type ComponentProps,
  cloneElement,
  type MouseEvent as ReactMouseEvent,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  useSheetDragArea,
} from '@/components/ui/goop/trail/sheet';
import { SidebarProvider, SidebarRailToggle } from '@/components/ui/goop/trail/sidebar';
import { TopBarAction } from '@/components/ui/goop/trail/top-bar';
import { type AppFrameArrangement, LAYOUT } from '@/lib/goop/trail/layout';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The frame: the window's width and height on the canvas, clipping so the document never scrolls; a stacking context,
 * so the header holder's raised layer stays inside the frame; the rail and the panel in a row.
 */
export const appFrameVariants = cva('relative isolate flex w-full h-dvh overflow-hidden bg-muted', {
  variants: { variant: { default: '', divider: '' } },
  defaultVariants: { variant: 'default' },
});

type AppFrameVariant = NonNullable<VariantProps<typeof appFrameVariants>['variant']>;

/** What scrolls below `wide`: the document (`page`), or the panel's body inside a frame of the window's height (`panel`). */
export type AppFrameScroll = 'page' | 'panel';

/** With a bottom navigation, the frame is a column on a phone whatever scrolls: the panel, then the foot (a strip, the bar). */
const APP_FRAME_TAB_BAR_COLUMN = 'max-narrow:flex-col';

/**
 * The foot on a phone: a strip (when mounted) over the bar, one row sticking at the window's foot as the page scrolls
 * under it, raised as the header holder is. From `narrow` up it draws no box (the strip is the frame's as before, the
 * bar hidden).
 */
const APP_FRAME_TAB_BAR_FOOT =
  'contents max-narrow:sticky max-narrow:bottom-0 max-narrow:z-header max-narrow:flex max-narrow:flex-col max-narrow:shrink-0';

/** The bottom navigation's box: in place in the foot, shown below `narrow` alone. */
const APP_FRAME_TAB_BAR = 'narrow:hidden';

/** A strip over the bar on a phone: in the foot's column (never over the bar), taking every press. */
const APP_FRAME_FOOTER_OVER_BAR = 'max-narrow:relative max-narrow:pointer-events-auto';

/** A container over the foot on a phone keeps no strip's room: the strip has its own row in the foot. */
const APP_FRAME_PANEL_OVER_BAR = 'max-narrow:mb-0';

/**
 * Below `wide`, with `scroll` `page` (the default), the frame is at least the window's small height (`svh`, so nothing
 * resizes as a phone's address bar hides) and as tall as its content, and the document scrolls: the browser's own page
 * scroll, back and find. The rail is out there, so the frame is a column: the panel, then a mounted strip.
 */
const APP_FRAME_PAGE_SCROLL = 'max-wide:flex-col max-wide:h-auto max-wide:min-h-svh max-wide:overflow-visible';

/**
 * A second body container in the frame, as it tells the frame: whether it is drawn in the panel's place below the fold;
 * whether its content is open in its sheet below `wide`, the sheet's id, and how its trigger opens it.
 */
type Second = { inPlace: boolean; open: boolean; id: string; change: (open: boolean) => void };

/**
 * What the frame hands its panels: the look, what scrolls below `wide`, whether a strip is mounted across the foot, the
 * second container (null: none drawn), which the panel reads for its own width and fold and the second sets as it
 * draws, and the panel's `size`, which the second reads for its own width. For the second's sheet below `wide`: whether
 * the window is narrow, where a layer is drawn, and the control that opened it (the focus goes back there).
 */
const AppFrameContext = createContext<{
  variant: AppFrameVariant;
  scroll: AppFrameScroll;
  footer: boolean;
  tabBar: boolean;
  second: Second | null;
  setSecond: (second: Second | null) => void;
  first: 'fill' | 'list';
  setFirst: (size: 'fill' | 'list') => void;
  belowLg: boolean | null;
  container: HTMLElement | null | undefined;
  opener: RefObject<HTMLElement | null>;
}>({
  variant: 'default',
  scroll: 'page',
  footer: false,
  tabBar: false,
  second: null,
  setSecond: () => {},
  first: 'fill',
  setFirst: () => {},
  belowLg: false,
  container: undefined,
  opener: { current: null },
});

/**
 * A seam for a frame composed round this one: what it changes in every `AppFramePanel` inside it, one a page template
 * draws itself included (a context reaches it where props cannot). `className` goes on the panel, before the caller's;
 * `moveHeader`, once given, draws the panel's header its own way in the place of the panel's holder. Null, as in this
 * frame alone (each `AppFrame` starts with none): nothing changes. A page never provides it.
 */
export const AppFramePanelSeam = createContext<{
  className?: string;
  moveHeader?: (header: ReactNode) => ReactNode;
} | null>(null);

/**
 * What the frame hands its rail and its trigger: whether the navigation is drawn open (below `wide` alone), its name,
 * where it is drawn, and how a link inside it closes it. Null outside a frame: a rail there keeps its content in the
 * row, and a trigger draws its control alone (there is no sheet to open).
 */
const AppFrameNavigation = createContext<{
  drawn: boolean;
  label: string;
  closeLabel: string;
  container: HTMLElement | null | undefined;
  close: () => void;
} | null>(null);

/**
 * The window from `wide` up, on the same bound the frame's `max-wide:` classes compile to: the theme's
 * `--breakpoint-wide` (its `breakpoint.wide` token + 1 px), read off the window's root, 1,024 px where none is declared.
 */
const wideQuery = (view: Window): string => {
  const key = view.getComputedStyle?.(view.document.documentElement).getPropertyValue('--breakpoint-wide').trim();
  return `(width >= ${key || '1024px'})`;
};

/**
 * Whether the window the frame is in is below `wide`, read from that window's own `matchMedia` (a frame of its own can be
 * narrower than the page) and followed as it changes. Before a window is read (a server render, the first one) it
 * counts as wide: the rail in the row, nothing of the navigation drawn, as the closed frame is anyway. A window that
 * answers no width query (jsdom's, in a test) is `null`, unknown: the trigger is then the only evidence of its width,
 * so the frame follows it and its caller.
 */
function useNarrow(view: Window | null): boolean | null {
  const [narrow, setNarrow] = useState<boolean | null>(false);
  useLayoutEffect(() => {
    if (!view) return;
    const query = typeof view.matchMedia === 'function' ? view.matchMedia(wideQuery(view)) : null;
    if (!query) {
      setNarrow(null);
      return;
    }
    const read = () => setNarrow(!query.matches);
    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, [view]);
  return narrow;
}

/** A trigger's given control, named by the trigger's `aria-label` where it has no name of its own. */
function namedControl(control: ReactElement, named: string | undefined): ReactElement {
  if (named === undefined || !isValidElement<{ 'aria-label'?: string }>(control)) return control;
  if (control.props['aria-label'] !== undefined) return control;
  return cloneElement(control, { 'aria-label': named });
}

/** The caller's ref and the frame's own on one element (React 19 hands `ref` as a prop). */
function bothRefs<T>(caller: Ref<T> | undefined, own: (node: T | null) => void): (node: T | null) => void {
  return (node) => {
    own(node);
    if (typeof caller === 'function') caller(node);
    else if (caller) caller.current = node;
  };
}

/**
 * A frozen preview (`data-still` on the frame), for static documentation pictures: the open navigation held as a
 * picture, not modal, no focus taken, never closed, not even by the window reaching `wide`. An attribute JSX accepts but
 * no exported type names, so your editor never offers it; read here, passed to the Sheet and kept off the page.
 */
type Held = { 'data-still'?: boolean };

/** The page's frame: `<AppFrame><AppFrameRail>…</AppFrameRail><AppFramePanel header={…}>…</AppFramePanel></AppFrame>`. */
export function AppFrame({
  arrangement,
  variant,
  scroll,
  footer,
  navigationOpen,
  defaultNavigationOpen = false,
  onNavigationOpenChange,
  navigationLabel = 'Navigation',
  navigationCloseLabel = 'Close navigation',
  phoneNav,
  container,
  className,
  children,
  ref,
  ...rest
}: ComponentProps<'div'> &
  VariantProps<typeof appFrameVariants> & {
    /** The contract's arrangement (the catalogue's ids): Trail draws `sidebar` alone, every other id as it. Left out, `sidebar`. */
    arrangement?: AppFrameArrangement;
    /**
     * What scrolls below `wide`: `page` (the default) the document, the header sticking at the top; or `panel` the
     * panel's body in a frame of the window's height, for a part pinned under the content (a conversation's composer).
     * From `wide` up the panel's body scrolls in either.
     */
    scroll?: AppFrameScroll | undefined;
    /** The strip across the foot, an `AppFrameFooter`; none if left out. */
    footer?: ReactNode;
    /** Whether the navigation is open below `wide`, when the caller holds it. */
    navigationOpen?: boolean;
    /** Whether the navigation starts open, when the frame holds it. */
    defaultNavigationOpen?: boolean;
    /**
     * Called as the navigation opens or closes. By its trigger, its close control, Escape, the scrim, a link in it, or
     * the window reaching `wide`.
     */
    onNavigationOpenChange?: (open: boolean) => void;
    /** The open navigation's spoken name. */
    navigationLabel?: string;
    /** Its close control's spoken name. */
    navigationCloseLabel?: string;
    /** Where the open navigation is drawn; the end of `<body>` when left out. */
    container?: HTMLElement | null;
    /**
     * A phone's bottom navigation, across the foot below `narrow`: the theme's TabBar of the app's places (five or
     * fewer; more keep the menu button's sheet alone). Left out, none is drawn.
     */
    phoneNav?: ReactNode;
  }) {
  const { 'data-still': navigationStill = false, ...props } = rest as typeof rest & Held;
  const look = variant ?? 'default';
  const scrolls = scroll ?? 'page';
  const strip = footer !== undefined && footer !== null && footer !== false;
  const bar = phoneNav !== undefined && phoneNav !== null && phoneNav !== false;
  const [view, setView] = useState<Window | null>(null);
  const own = useCallback((node: HTMLDivElement | null) => {
    if (node) setView(node.ownerDocument.defaultView);
  }, []);
  const root = useMemo(() => bothRefs(ref, own), [ref, own]);
  const narrow = useNarrow(view);
  const [held, setHeld] = useState(defaultNavigationOpen);
  const open = navigationOpen ?? held;
  const setOpen = useCallback(
    (next: boolean) => {
      if (navigationOpen === undefined) setHeld(next);
      onNavigationOpenChange?.(next);
    },
    [navigationOpen, onNavigationOpenChange],
  );
  // The window growing to `wide` closes an open navigation (the rail takes its content back), once, as it crosses.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    if (wasNarrow.current === true && narrow === false && open && !navigationStill) setOpen(false);
    wasNarrow.current = narrow;
  }, [narrow, open, navigationStill, setOpen]);
  // The trigger opens it below `wide` alone (from `wide` up the trigger is not shown, and nothing is drawn); where the width
  // is unknown, a press is the witness that it is shown.
  const change = useCallback(
    (next: boolean) => {
      if (next && narrow === false) return;
      setOpen(next);
    },
    [narrow, setOpen],
  );
  const drawn = open && narrow !== false;
  const close = useCallback(() => setOpen(false), [setOpen]);
  const [second, setSecond] = useState<Second | null>(null);
  const [first, setFirst] = useState<'fill' | 'list'>('fill');
  const opener = useRef<HTMLElement | null>(null);
  const panels = useMemo(
    () => ({
      variant: look,
      scroll: scrolls,
      footer: strip,
      tabBar: bar,
      second,
      setSecond,
      first,
      setFirst,
      belowLg: narrow,
      container,
      opener,
    }),
    [look, scrolls, strip, bar, second, first, narrow, container],
  );
  return (
    <AppFrameContext.Provider value={panels}>
      <AppFrameNavigation.Provider
        value={{ drawn, label: navigationLabel, closeLabel: navigationCloseLabel, container, close }}
      >
        <Sheet open={drawn} onOpenChange={change} data-still={navigationStill}>
          <SidebarProvider>
            <div
              data-slot="app-frame"
              data-arrangement="sidebar"
              data-asked={arrangement}
              data-variant={look}
              className={cn(
                appFrameVariants({ variant: look }),
                scrolls === 'page' && APP_FRAME_PAGE_SCROLL,
                bar && APP_FRAME_TAB_BAR_COLUMN,
                className,
              )}
              ref={root}
              {...props}
            >
              <AppFramePanelSeam.Provider value={null}>{children}</AppFramePanelSeam.Provider>
              {bar ? (
                <div data-slot="app-frame-phone-foot" className={APP_FRAME_TAB_BAR_FOOT}>
                  {strip ? footer : null}
                  <div data-slot="app-frame-phone-nav" className={APP_FRAME_TAB_BAR}>
                    {phoneNav}
                  </div>
                </div>
              ) : strip ? (
                footer
              ) : null}
            </div>
          </SidebarProvider>
        </Sheet>
      </AppFrameNavigation.Provider>
    </AppFrameContext.Provider>
  );
}

/** The props `AppFrame` takes, by name. */
export type AppFrameProps = ComponentProps<typeof AppFrame>;

/** The rail: as wide as the Sidebar it holds, as tall as the frame (a column the Sidebar fills); out below `wide`. */
const APP_FRAME_RAIL = 'flex flex-col shrink-0 max-wide:hidden';

/**
 * With a strip mounted, the rail ends the strip's 36 px above the foot, as the panel does: the Sidebar's own foot (its
 * account row) stands over the strip, never under the strip's start controls.
 */
const APP_FRAME_RAIL_FOOT = 'mb-9';

/**
 * The open navigation: the theme's Sheet at the start edge, as wide as the content it holds (the Sidebar's own width,
 * never the sheet's 400 px step), on the rail's own surface — the frame's canvas fill, which the Sidebar paints over
 * with nothing of its own — never the sheet's white; its name hidden. At every width it opens at (below `wide`) it is
 * the rail itself: the window's full height, flush with its start edge, square and with no hairline ring, never the
 * card a side sheet floats as from the narrow breakpoint up (8 px off the window's top, start and foot, rounded).
 */
const APP_FRAME_NAVIGATION = 'w-auto max-w-full inset-y-0 start-0 rounded-none ring-0 bg-muted';

/**
 * The open navigation's close control, the round quiet close button the sheet's header draws: visually hidden until
 * the keyboard's focus lands on it, as a skip link is, then shown at the panel's top end corner, over the Sidebar's
 * raised header row (its z-30).
 */
const APP_FRAME_NAVIGATION_CLOSE = 'absolute top-3 end-3 z-dialog not-focus-visible:sr-only';

/** A press that lands on a link (an `a` with an `href`) inside the open navigation, which closes it as it is followed. */
const onLink = (target: EventTarget | null): boolean => {
  const link = typeof (target as Element | null)?.closest === 'function' ? (target as Element).closest('a') : null;
  return link?.hasAttribute('href') === true;
};

/**
 * The navigation's column: holds the caller's Sidebar, which is the `nav` landmark (this part is a plain box). Below
 * `wide`, while the navigation is open, the same content is drawn in the frame's sheet instead, and the column is empty.
 */
export function AppFrameRail({ className, children, ...props }: ComponentProps<'div'>) {
  const navigation = useContext(AppFrameNavigation);
  const { footer } = useContext(AppFrameContext);
  const drawn = navigation?.drawn === true;
  const close = navigation?.close;
  // The panel's own listener (the sheet takes no click handler): a link followed inside it closes the navigation, once
  // the click is over. Closed at once, the link would leave the page before the handlers above it in the tree ran (a
  // router's own link, which stops the browser's navigation and routes in place, would never run).
  const panel = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !close) return;
      const view = node.ownerDocument.defaultView;
      const follow = (event: Event) => {
        if (onLink(event.target)) view?.setTimeout(close);
      };
      node.addEventListener('click', follow);
      return () => node.removeEventListener('click', follow);
    },
    [close],
  );
  return (
    <>
      <div
        data-slot="app-frame-rail"
        className={cn(APP_FRAME_RAIL, footer && APP_FRAME_RAIL_FOOT, className)}
        {...props}
      >
        {drawn ? null : children}
      </div>
      {drawn && navigation ? (
        <SheetContent side="start" container={navigation.container} className={APP_FRAME_NAVIGATION} ref={panel}>
          <SheetTitle className="sr-only">{navigation.label}</SheetTitle>
          <SheetClose {...{ asChild: true }}>
            <IconButton
              variant="ghost"
              shape="pill"
              size="md"
              aria-label={navigation.closeLabel}
              className={APP_FRAME_NAVIGATION_CLOSE}
            >
              <IconButtonIcon icon="x" />
            </IconButton>
          </SheetClose>
          {children}
        </SheetContent>
      ) : null}
    </>
  );
}

/** The props `AppFrameRail` takes, by name. */
export type AppFrameRailProps = ComponentProps<typeof AppFrameRail>;

/**
 * The panel by look: its own lighter fill, a column of the header and the body; `default` inset and edged all round
 * with the largest corner, `divider` one hairline at its start (the edge's dark twin the top bar's). Below `wide`, in
 * both looks, the whole window: no inset, no corner, no edge (each side's margin its own word, so a mounted strip's
 * foot replaces the bottom one).
 */
/**
 * The panel's look by variant, which a second container wears too (the pair's borders, corners and inset). In the
 * `default` look the border is drawn by a layer over the panel (`after:`), not by its top border: the panel has no top
 * border, so its header starts 8 px down, as the `divider` look's starts at 0, and the two frames' top bars and
 * headings stand exactly 8 px apart (whole pixels). The panel clips at its padding box, so where the layer is drawn
 * (from `wide` up) the panel has no border of its own and the layer covers its whole box: the line is its outer edge,
 * the shadow directly outside it. Its header and body keep a clear border of the line's width at the start, the end
 * and the foot under the line (`APP_FRAME_PANEL_SEAT`), so the content stands where the drawn border leaves it in both
 * looks; below `wide` the layer is gone and a second container's start border is drawn as itself. Inset, it lifts off
 * the canvas by the theme's smallest elevation (a soft drop under a sheet); flush below `wide`, it does not.
 */
const APP_FRAME_PANEL_LOOK = {
  default: cn(
    'relative mt-2 me-2 mb-2 rounded-xl border-half border-transparent max-wide:border-accent-strong',
    'not-max-wide:border-0',
    'after:pointer-events-none after:absolute after:inset-0 after:z-header after:rounded-xl',
    'after:border-half after:border-accent-strong max-wide:after:hidden',
    'shadow-xs max-wide:shadow-none',
  ),
  divider: 'border-s-half border-accent-strong',
} as const;

/**
 * The clear seat under the `default` look's drawn border, from `wide` up: the header's and the body's own clear border
 * of the line's width at the start and the end, and the body's at the foot (the top's line lies over the header, as
 * the 8 px rule wants). The `divider` look's border is the panel's own and needs none.
 */
const APP_FRAME_PANEL_SEAT = {
  default: {
    header: 'not-max-wide:border-x-half not-max-wide:border-transparent',
    body: 'not-max-wide:border-x-half not-max-wide:border-b-half not-max-wide:border-transparent',
  },
  divider: { header: '', body: '' },
} as const;

const appFramePanelVariants = cva(
  'flex flex-col grow min-w-0 overflow-hidden bg-subtle max-wide:mt-0 max-wide:me-0 max-wide:mb-0 max-wide:rounded-none max-wide:border-0',
  {
    variants: { variant: APP_FRAME_PANEL_LOOK },
    defaultVariants: { variant: 'default' },
  },
);

/** The room a mounted strip keeps under the panel, in either look and at every width: the strip's 36 px. */
const APP_FRAME_PANEL_FOOT = 'mb-9 max-wide:mb-9';

/** Below `wide` with the page scrolling, the strip is in the frame's column under the panel and keeps its own room. */
const APP_FRAME_PANEL_FOOT_PAGE = 'max-wide:mb-0';

/** The header's holder: outside the scrolling body, a flex item raised over it (the layer's 96) inside the frame. */
const APP_FRAME_PANEL_HEADER = 'z-header';

/**
 * The body: what the header leaves, the frame's one scroller (below `wide`, with the page scrolling, none: see below).
 * Below `wide`, whatever scrolls, a long value with no break in it (a key, a link) breaks anywhere inside its box rather
 * than being cut by a part that clips sideways (the panel, a list's region); a table and a code block scroll their own
 * rows and lines.
 */
const APP_FRAME_PANEL_BODY = 'flex flex-col grow min-h-0 overflow-y-auto max-wide:wrap-anywhere';

/**
 * Below `wide` with the page scrolling: each container clips what overflows it sideways without becoming a scroller; its
 * header holder sticks at the window's top on the panel's fill, so the content passes under it; its body scrolls
 * nothing of its own (the document does), so a `sticky` part inside it sticks to the window.
 */
const APP_FRAME_PAGE = {
  panel: 'max-wide:overflow-clip',
  header: 'max-wide:sticky max-wide:top-0 max-wide:bg-subtle',
  body: 'max-wide:overflow-visible',
} as const;

/**
 * The list's container beside a second (`size="list"`): never growing or shrinking, at the theme's list width
 * (`LAYOUT.panels.list`, a size token stepping up on a wide window); below the fold, where the frame holds one
 * container, the window's width (`LAYOUT.panels.alone`). Alone in the frame it is the panel it always was.
 */
const APP_FRAME_PANEL_LIST = cn('grow-0 shrink-0', LAYOUT.panels.list, LAYOUT.panels.alone);

/** The page's `main`: `header` (the page's TopBar, optional — none, no holder) over the page in `children`. */
export function AppFramePanel({
  className,
  header,
  size = 'fill',
  children,
  ...props
}: ComponentProps<'main'> & {
  /** Its header, never scrolled with the body: a TopBar, `role="banner"`. */
  header?: ReactNode;
  /**
   * Beside an `AppFrameSecondPanel`: `fill` shares the row, `list` takes a list's narrower width. With no
   * second container, either takes the whole row.
   */
  size?: 'fill' | 'list';
}) {
  const { variant, scroll, footer, tabBar, second, setFirst } = useContext(AppFrameContext);
  const seam = useContext(AppFramePanelSeam);
  const page = scroll === 'page';
  // The frame learns the panel's size, so a second container beside a `fill` panel takes the side pane's width.
  useLayoutEffect(() => {
    setFirst(size);
    return () => setFirst('fill');
  }, [size, setFirst]);
  return (
    <main
      data-slot="app-frame-panel"
      data-variant={variant}
      className={cn(
        appFramePanelVariants({ variant }),
        page && APP_FRAME_PAGE.panel,
        second && size === 'list' && APP_FRAME_PANEL_LIST,
        // below the fold, the second drawn in its place: this one leaves
        second?.inPlace && LAYOUT.panels.fold,
        footer && APP_FRAME_PANEL_FOOT,
        footer && page && APP_FRAME_PANEL_FOOT_PAGE,
        footer && tabBar && APP_FRAME_PANEL_OVER_BAR,
        seam?.className,
        className,
      )}
      {...props}
    >
      {header == null ? null : seam?.moveHeader ? (
        seam.moveHeader(header)
      ) : (
        <div
          data-slot="app-frame-panel-header"
          className={cn(APP_FRAME_PANEL_HEADER, APP_FRAME_PANEL_SEAT[variant].header, page && APP_FRAME_PAGE.header)}
        >
          {header}
        </div>
      )}
      <div
        data-slot="app-frame-panel-body"
        className={cn(APP_FRAME_PANEL_BODY, APP_FRAME_PANEL_SEAT[variant].body, page && APP_FRAME_PAGE.body)}
      >
        {children}
      </div>
    </main>
  );
}

/** The props `AppFramePanel` takes, by name. */
export type AppFramePanelProps = ComponentProps<typeof AppFramePanel>;

/**
 * The second container: the panel's own fill, column and look (the same inset, edge and corner, so the pair matches,
 * the frame's 8 px between them in the default look and the hairline in the divider look). Below the frame's
 * breakpoint it keeps its start hairline, the edge between two flush containers, and leaves the others as the panel
 * does; below the fold (`LAYOUT.panels.fold`) it leaves the row, unless it is drawn in the first's place (`inPlace`),
 * then alone at the window's width with no edge.
 */
const APP_FRAME_SECOND_PANEL =
  'flex flex-col min-w-0 overflow-hidden bg-subtle max-wide:mt-0 max-wide:me-0 max-wide:mb-0 max-wide:rounded-none max-wide:border-y-0 max-wide:border-e-0';

/**
 * Its width by the panel's `size`: beside a `list` panel it grows into what the list leaves (the record's room);
 * beside a `fill` panel it is the side pane, never growing or shrinking, at the theme's side column width
 * (`LAYOUT.columns.width`, 300 px, the profile's `aside.width`), the panel taking the rest of the row. Drawn in the
 * first's place below the fold, the window's width (`LAYOUT.panels.alone`).
 */
const APP_FRAME_SECOND_WIDTH = {
  list: 'grow',
  fill: cn('grow-0 shrink-0', LAYOUT.columns.width, LAYOUT.panels.alone),
} as const;

/** The second drawn in the first's place below the fold: no edge of its own there. */
const APP_FRAME_SECOND_PANEL_IN_PLACE = 'max-wide:border-s-0';

/**
 * Its content below `wide`, open: the theme's Sheet at the end edge, at the side pane's own width (300 px, never the
 * sheet's 400 px step, so the page shows dimmed beside it on a phone) and on the container's own fill, never the
 * sheet's white; its header over its body, which scrolls.
 */
const APP_FRAME_SECOND_SHEET = cn(LAYOUT.columns.width, 'bg-subtle');

/**
 * The open sheet's close control: the round quiet close button, visually hidden until the keyboard's focus lands on it
 * (as the navigation's is), then shown at the top end corner, on the header's row (its 44 px centre), over it.
 */
const APP_FRAME_SECOND_CLOSE = 'absolute top-2 end-2 z-dialog not-focus-visible:sr-only';

/** The second's header inside its sheet: the row a finger drags the sheet away by. */
function SecondSheetHeader({ children }: { children: ReactNode }) {
  const drag = useSheetDragArea();
  return (
    <div
      data-slot="app-frame-second-panel-header"
      {...drag}
      className={cn(APP_FRAME_PANEL_HEADER, 'shrink-0', drag.className)}
    >
      {children}
    </div>
  );
}

/**
 * A second body container beside the panel, for a page of two such as a list and its open record. Others: a month and
 * a chosen date, settings and a live preview, a conversation and its customer's details. A labelled region (name it:
 * `aria-label` or `aria-labelledby`), after the panel in the document, so the keyboard reaches the first container's
 * controls before its own; its own `header` (the theme's TopBar) over its own body, which scrolls by itself. Beside a
 * `size="list"` panel it takes the rest of the row; beside a `fill` panel (the default) it is the side pane, 300 px, and
 * the panel takes the rest. Below `wide`, where the window holds one container, it is not drawn in the row: its content
 * opens in the theme's Sheet at the end edge, from the control in an `AppFrameSecondPanelTrigger` (put it at the end of
 * the panel's top bar), named by its `aria-label`; Escape, a press on the scrim, its close control (hidden until the
 * keyboard's focus lands on it, named `closeLabel`) and the window growing to `wide` close it, the focus back on the
 * trigger. It holds the open state (`defaultOpen`), or a caller does (`open` / `onOpenChange`). Or a caller that holds
 * what it shows draws it `inPlace`, the panel leaving with a way back in its header (ListDetail `opens="panel"` opens
 * its record in a Sheet of its own).
 */
export function AppFrameSecondPanel({
  className,
  header,
  inPlace = false,
  open,
  defaultOpen = false,
  onOpenChange,
  closeLabel = 'Close',
  children,
  ...rest
}: ComponentProps<'section'> & {
  /** Its header, never scrolled with the body: a TopBar. */
  header?: ReactNode;
  /** Below the fold, takes the first container's place. */
  inPlace?: boolean;
  /** Whether its content is open in its sheet below `wide`, when the caller holds it. */
  open?: boolean;
  /** Whether its content starts open in its sheet below `wide`, when the container holds it. */
  defaultOpen?: boolean;
  /** Called as its sheet opens or closes: by its trigger, its close control, Escape, the scrim, or the window reaching `wide`. */
  onOpenChange?: (open: boolean) => void;
  /** Its sheet's close control's spoken name. */
  closeLabel?: string;
}) {
  const { 'data-still': still = false, ...props } = rest as typeof rest & Held;
  const {
    variant,
    scroll,
    footer,
    tabBar,
    first,
    belowLg: narrow,
    container,
    opener,
    setSecond,
  } = useContext(AppFrameContext);
  const page = scroll === 'page';
  const [held, setHeld] = useState(defaultOpen);
  const shown = open ?? held;
  const setShown = useCallback(
    (next: boolean) => {
      if (open === undefined) setHeld(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  // The window growing to `wide` closes it (the row takes its content back), once, as it crosses.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    if (wasNarrow.current === true && narrow === false && shown && !still) setShown(false);
    wasNarrow.current = narrow;
  }, [narrow, shown, still, setShown]);
  // Its trigger opens it below `wide` alone; where the width is unknown, a press is the witness that it is shown. Read
  // through a ref, so the frame is told only when what it shows changes.
  const change = useRef((next: boolean) => setShown(next));
  change.current = (next: boolean) => {
    if (next && narrow === false) return;
    setShown(next);
  };
  const toggle = useCallback((next: boolean) => change.current(next), []);
  const drawn = shown && narrow !== false && !inPlace;
  const id = useId();
  // The frame learns it is here, so the panel takes its width and its fold; gone, the panel takes the row again.
  useLayoutEffect(() => {
    setSecond({ inPlace, open: drawn, id, change: toggle });
    return () => setSecond(null);
  }, [inPlace, drawn, id, toggle, setSecond]);
  // Closed, the focus goes back to the control that opened it.
  const back = useCallback(
    (event: Event) => {
      const to = opener.current;
      if (!to?.isConnected) return;
      event.preventDefault();
      to.focus();
    },
    [opener],
  );
  const body = (
    <div
      data-slot="app-frame-second-panel-body"
      className={cn(APP_FRAME_PANEL_BODY, APP_FRAME_PANEL_SEAT[variant].body, page && APP_FRAME_PAGE.body)}
    >
      {children}
    </div>
  );
  return (
    <>
      <section
        data-slot="app-frame-second-panel"
        data-variant={variant}
        data-in-place={inPlace ? '' : undefined}
        className={cn(
          APP_FRAME_SECOND_PANEL,
          APP_FRAME_SECOND_WIDTH[first],
          APP_FRAME_PANEL_LOOK[variant],
          page && APP_FRAME_PAGE.panel,
          inPlace ? APP_FRAME_SECOND_PANEL_IN_PLACE : LAYOUT.panels.fold,
          footer && APP_FRAME_PANEL_FOOT,
          footer && page && APP_FRAME_PANEL_FOOT_PAGE,
          footer && tabBar && APP_FRAME_PANEL_OVER_BAR,
          className,
        )}
        {...props}
      >
        {drawn ? null : (
          <>
            {header == null ? null : (
              <div
                data-slot="app-frame-second-panel-header"
                className={cn(
                  APP_FRAME_PANEL_HEADER,
                  APP_FRAME_PANEL_SEAT[variant].header,
                  page && APP_FRAME_PAGE.header,
                )}
              >
                {header}
              </div>
            )}
            {body}
          </>
        )}
      </section>
      {drawn ? (
        <Sheet open onOpenChange={toggle} data-still={still}>
          <SheetContent
            id={id}
            side="end"
            container={container}
            className={APP_FRAME_SECOND_SHEET}
            onCloseAutoFocus={back}
          >
            <SheetTitle className="sr-only">{props['aria-label']}</SheetTitle>
            <SheetClose {...{ asChild: true }}>
              <IconButton
                variant="ghost"
                shape="pill"
                size="md"
                aria-label={closeLabel}
                className={APP_FRAME_SECOND_CLOSE}
              >
                <IconButtonIcon icon="x" />
              </IconButton>
            </SheetClose>
            {header == null ? null : <SecondSheetHeader>{header}</SecondSheetHeader>}
            {body}
          </SheetContent>
        </Sheet>
      ) : null}
    </>
  );
}

/** The props `AppFrameSecondPanel` takes, by name. */
export type AppFrameSecondPanelProps = ComponentProps<typeof AppFrameSecondPanel>;

/**
 * The strip: 36 px across the frame's whole foot, its controls centred on it and 10 px in from either side, on the
 * canvas, under the rail and the panel; clicks pass through it except on its two ends. At every width, on one row: its start's
 * and its end's controls, in that order (a few quiet icon buttons a side fit a 375 px window).
 */
const APP_FRAME_FOOTER = 'pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between h-9 px-2.5';

/**
 * Below `wide` with the page scrolling: the strip under the panel in the frame's column, sticking at the window's foot
 * while the page scrolls under it, on the canvas's own fill and raised as the header holder is; there is no rail under
 * it there, so it takes every press.
 */
const APP_FRAME_FOOTER_PAGE =
  'max-wide:sticky max-wide:shrink-0 max-wide:z-header max-wide:bg-muted max-wide:pointer-events-auto';

/**
 * The strip's ends: the start's controls, and the end's, 2 px apart; on a touch screen 16 px apart, so each 28 px icon
 * button's 44 px tap area ends where the next one's begins.
 */
const APP_FRAME_FOOTER_START = 'pointer-events-auto flex items-center gap-0.5 touch:gap-4';
const APP_FRAME_FOOTER_END = 'pointer-events-auto flex items-center gap-0.5 touch:gap-4';

/** The strip across the frame's foot, passed to `AppFrame`'s `footer`: `start` and `end`, each a node. */
export function AppFrameFooter({
  className,
  start,
  end,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** Controls at the strip's start: quiet IconButtons. */
  start?: ReactNode;
  /** Controls at the strip's end: quiet IconButtons, 2 px apart. */
  end?: ReactNode;
}) {
  const { scroll, tabBar } = useContext(AppFrameContext);
  return (
    <div
      data-slot="app-frame-footer"
      className={cn(
        APP_FRAME_FOOTER,
        scroll === 'page' && APP_FRAME_FOOTER_PAGE,
        tabBar && APP_FRAME_FOOTER_OVER_BAR,
        className,
      )}
      {...props}
    >
      <div className={APP_FRAME_FOOTER_START}>{start}</div>
      <div className={APP_FRAME_FOOTER_END}>{end}</div>
    </div>
  );
}

/** The props `AppFrameFooter` takes, by name. */
export type AppFrameFooterProps = ComponentProps<typeof AppFrameFooter>;

/** The trigger's box: shown only below `wide`, where the rail is out; a row of the control it holds. */
const APP_FRAME_TRIGGER = 'flex shrink-0 items-center not-max-wide:hidden';

/** With `rail`, the box shown at every width: its navigation control below `wide`, the rail toggle from `wide` up. */
const APP_FRAME_TRIGGER_RAIL = 'not-max-wide:flex';
const APP_FRAME_TRIGGER_NARROW = 'not-max-wide:hidden';
const APP_FRAME_TRIGGER_WIDE = 'max-wide:hidden';

/**
 * Its control's tap area, wherever the box is shown: a 44 px band (`control-xl`) centred on the control and 8 px past
 * either side of it (44 px across a 28 px control: a square), drawn by a pseudo-element that paints nothing, so a press beside a
 * 28 px control still opens the navigation while the box, the control and the top bar's 44 px row keep their size.
 */
const APP_FRAME_TRIGGER_TAP =
  '*:relative *:before:absolute *:before:inset-x-0 *:before:-mx-2 *:before:top-1/2 *:before:h-control-xl *:before:-translate-y-1/2';

/**
 * The control that opens the navigation below `wide`, first in the top bar.
 *
 * The box of the control that opens the navigation below `wide`, at the start of the top bar's first group. Left empty,
 * it draws the theme's own control: the top bar's quiet `TopBarAction` with the pack's sidebar icon, named "Show
 * navigation" (or `label`, or `aria-label`). Given one control, that control is used. The control becomes the trigger
 * of the frame's navigation (it says it opens a dialog, and whether it is open); outside a frame it is drawn alone.
 * From `wide` up it is not shown (the rail holds the navigation). Its control has an invisible 44 px tap area on a phone,
 * so the top bar keeps its height. `rail` also draws, from `wide` up, the rail's Sidebar toggle in the same place (the
 * same quiet control, named for what a press does, "Collapse sidebar" or "Expand sidebar", saying whether the sidebar
 * is expanded and its key), so the rail collapses from the top bar; below `wide` the box opens the navigation, as without
 * it.
 */
export function AppFrameTrigger({
  className,
  children,
  label = 'Show navigation',
  rail = false,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** The control that opens the navigation; a quiet `TopBarAction` if left out. */
  children?: ReactElement;
  /** The spoken name of the theme's own control. */
  label?: string;
  /** From `wide` up, the rail's Sidebar's collapse toggle in the trigger's place (none drawn where there is no Sidebar). */
  rail?: boolean;
}) {
  const inFrame = useContext(AppFrameNavigation) !== null;
  const empty = children === undefined || children === null;
  // An `aria-label` names the control, never the box (a box with no role takes no name): the theme's own, or a given
  // control that has no name of its own.
  const { 'aria-label': named, ...rest } = props;
  const given = empty ? (
    <TopBarAction variant="ghost" aria-label={named ?? label}>
      <IconButtonIcon icon="layout-sidebar" />
    </TopBarAction>
  ) : (
    namedControl(children, named)
  );
  // with `rail`, the navigation's control is shown below `wide` alone (the rail toggle takes its place from `wide` up)
  const control =
    rail && isValidElement<{ className?: string }>(given)
      ? cloneElement(given, { className: cn(given.props.className, APP_FRAME_TRIGGER_NARROW) })
      : given;
  return (
    <div
      data-slot="app-frame-trigger"
      className={cn(APP_FRAME_TRIGGER, APP_FRAME_TRIGGER_TAP, rail && APP_FRAME_TRIGGER_RAIL, className)}
      {...rest}
    >
      {inFrame ? <SheetTrigger {...{ asChild: true }}>{control}</SheetTrigger> : control}
      {rail ? (
        // the toggle names it, says its state and switches it: the label here only satisfies the action's type
        <SidebarRailToggle {...{ asChild: true }} className={APP_FRAME_TRIGGER_WIDE}>
          <TopBarAction variant="ghost" aria-label="Sidebar">
            <IconButtonIcon icon="layout-sidebar" />
          </TopBarAction>
        </SidebarRailToggle>
      ) : null}
    </div>
  );
}

/** The props `AppFrameTrigger` takes, by name. */
export type AppFrameTriggerProps = ComponentProps<typeof AppFrameTrigger>;

/**
 * The control that opens the second container's content below `wide`, at the end of the panel's top bar.
 *
 * The box of that control, shown only below `wide` (from `wide` up the second container stands in the row). Left empty, it
 * draws the theme's own control: the top bar's quiet `TopBarAction` with the pack's side-panel icon, named "Show
 * details" (or `label`, or `aria-label`). Given one control, that control is used. A press opens the frame's
 * `AppFrameSecondPanel` in the theme's Sheet at the end edge (it says it opens a dialog, and whether it is open); closed,
 * the focus comes back to it. Its control has an invisible 44 px tap area on a phone, so the top bar keeps its height.
 */
export function AppFrameSecondPanelTrigger({
  className,
  children,
  label = 'Show details',
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** The control that opens the second container's content; a quiet `TopBarAction` if left out. */
  children?: ReactElement;
  /** The spoken name of the theme's own control. */
  label?: string;
}) {
  const { second, opener } = useContext(AppFrameContext);
  const empty = children === undefined || children === null;
  // An `aria-label` names the control, never the box: the theme's own, or a given control that has no name of its own.
  const { 'aria-label': named, ...rest } = props;
  const given = empty ? (
    <TopBarAction variant="ghost" aria-label={named ?? label}>
      <IconButtonIcon icon="layout-sidebar-right" />
    </TopBarAction>
  ) : (
    namedControl(children, named)
  );
  const opens = second !== null && !second.inPlace;
  const control =
    opens && isValidElement<{ onClick?: (event: ReactMouseEvent<HTMLElement>) => void }>(given)
      ? cloneElement(given, {
          'aria-haspopup': 'dialog',
          'aria-expanded': second.open,
          ...(second.open ? { 'aria-controls': second.id } : {}),
          onClick: (event: ReactMouseEvent<HTMLElement>) => {
            given.props.onClick?.(event);
            if (event.defaultPrevented) return;
            opener.current = event.currentTarget;
            second.change(true);
          },
        } as Record<string, unknown>)
      : given;
  return (
    <div
      data-slot="app-frame-second-panel-trigger"
      className={cn(APP_FRAME_TRIGGER, APP_FRAME_TRIGGER_TAP, className)}
      {...rest}
    >
      {control}
    </div>
  );
}

/** The props `AppFrameSecondPanelTrigger` takes, by name. */
export type AppFrameSecondPanelTriggerProps = ComponentProps<typeof AppFrameSecondPanelTrigger>;
