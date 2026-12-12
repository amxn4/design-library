'use client';

// The sidebar: a 244 px navigation column — a header at the top and, under it, a column of groups that scrolls while
// the header stays. Its parts: `Sidebar` (the `nav`), `SidebarHeader` with its `SidebarHeaderRow`, `SidebarContent`;
// what fills them is the caller's — the theme's MenuButton, Badge and IconButton in the row, its SidebarGroup /
// SidebarMenu… in the column. The root is a positioned flex column that keeps its width and fills its caller's height;
// the header 12 px in on either side, its row 8 px down, 44 px, its items centred and raised (z 30) over the column,
// which tucks 6 px under the header, ends 2 px clear of the sidebar's end, holds its groups 12 px in, the first 13 px
// under its top, and keeps a 34 px end under the last. It paints nothing of its own: no fill, no edge (the grey behind
// it is its caller's page). The settings sidebar is the same column under `variant="settings"`, handed to the row and
// the column by the root: the row 44 px, 4 px in, its items spread apart, unraised and uncapped; the column with no
// margin of its own and 4 px under its end, its groups in a holder 16 px under its top and 16 px over its end. Every
// part takes `className`, last, so a caller's class still replaces a value.
// The COLLAPSED RAIL: `open={false}` (with `onOpenChange`, the caller's) or `defaultOpen={false}` (the sidebar's own;
// open is the wide column) narrows the column to the theme's widest control step, 44 px (`control-xl`), on the theme's slow step and its in-out
// curve (under reduced motion at once): the header, the column and a `SidebarFooter` 8 px in, so a 28 px control
// stands centred; the header's controls one over the other; each `SidebarMenuButton` its glyph alone in a 28 px
// square, its words in a Tooltip at its end side (`sidebar-menu-button.tsx`); group labels and a row's count hidden
// (`sidebar-group.tsx`); the workspace switcher its tile alone, the account menu its avatar alone, each still opening
// its menu. `SidebarRailToggle` (the theme's quiet IconButton with the pack's sidebar mark) and a key (mod+B by
// default, `shortcut={false}` none; never while a person types in a field) switch it. A sidebar inside a sheet (the
// app frame's phone navigation) is never a rail: it draws its whole column there. The theme's sidebar parts are the
// rail only INSIDE a collapsed `Sidebar` (the nav provides it, lib/sidebar-rail.ts): the same rows in a nav of the
// caller's own elsewhere in the page keep their words. `useSidebar()` tells a caller's own part whether it is a rail
// (`collapsed`) or open (`open`, its opposite).
// The rail is REMEMBERED across a reload only when asked: given a `storageKey` it is kept in the page's local storage
// under that key (never while the caller holds `open`), read before the first paint and drawn at once, with no slide;
// left out, nothing is stored and a reload opens it as `defaultOpen` — and its toggle works ANYWHERE under a
// `SidebarProvider` (the app frame is one): a `SidebarRailToggle` in a top bar or a menu, or `useSidebar()` in the
// page, reaches the sidebar the provider holds. A server cannot read local storage: a page rendered there opens as
// `defaultOpen` until it runs.
import { cva, type VariantProps } from 'class-variance-authority';
import {
  type ComponentProps,
  cloneElement,
  createContext,
  type Dispatch,
  isValidElement,
  type MouseEvent,
  type PropsWithChildren,
  type ReactElement,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { withCutTitle } from '@/lib/goop/trail/cut-title';
import { PICK_GLIDE, PickScope, usePickGlide } from '@/lib/goop/trail/row-glide';
import { setRef } from '@/lib/goop/trail/set-ref';
import { InSidebarRail } from '@/lib/goop/trail/sidebar-rail';
import { typing } from '@/lib/goop/trail/typing';
import { onApple } from '@/lib/goop/trail/apple';
import { cn } from '@/lib/goop/trail/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';
import { TooltipProvider } from '@/components/ui/goop/trail/tooltip';

/**
 * The root: a positioned flex column, 244 px that never shrinks, its height its caller's box (100 %), the default
 * pointer, no text selection. `isolate` keeps the header row's z 30 inside the sidebar, never over the app's own layers
 * (it paints nothing). Its width moves on the theme's slow step and in-out curve (none under reduced motion: the
 * token's step is then 0.01 ms).
 */
const SIDEBAR = [
  'relative isolate flex flex-col w-61 shrink-0 h-full cursor-default select-none',
  'transition-[width] duration-slow ease-in-out',
].join(' ');

/** The rail's width, the theme's widest control step (44 px): a 28 px control 8 px in on either side. */
const SIDEBAR_RAIL = 'w-control-xl';
/** In the rail, and while the width moves, what is wider than the sidebar is clipped (the expanded column clips nothing). */
const SIDEBAR_CLIP = 'overflow-x-clip';
/** The rail read back from storage is drawn at once — no slide from the wide column — until the next switch. */
const SIDEBAR_RESTORED = 'transition-none';

/** The root by variant: the same column under both; `settings` changes its row and its column (below). */
export const sidebarVariants = cva(SIDEBAR, {
  variants: { variant: { default: '', settings: '' } },
  defaultVariants: { variant: 'default' },
});

type SidebarVariant = NonNullable<VariantProps<typeof sidebarVariants>['variant']>;

/** The root's variant, handed to its row and its column so a caller writes it once. */
const SidebarContext = createContext<SidebarVariant>('default');

/**
 * What the sidebar tells its parts and a caller's own: whether it is drawn as the rail, and how to switch it.
 * Outside a sidebar it is never a rail and switches nothing.
 */
export type SidebarState = {
  /** Drawn as the collapsed rail (never inside a sheet). */
  collapsed: boolean;
  /** Drawn as the wide column: the opposite of `collapsed`. */
  open: boolean;
  /** Collapse (`true`) or expand (`false`) it. */
  setCollapsed: (collapsed: boolean) => void;
  /** Switch it. */
  toggle: () => void;
  /** Where the rail's tooltips are drawn (the sidebar's `container`); the end of `<body>` when left out. */
  container: HTMLElement | null | undefined;
};

type Rail = SidebarState & {
  /** The nav's id, which the toggle names as what it controls. */
  id: string | undefined;
  /** The key that switches it, as `aria-keyshortcuts` writes it; null with none. */
  keys: string | null;
  /** Drawn inside a sheet, where it is never the rail (and its toggle is not drawn). */
  sheet: boolean;
};

/** Outside a sidebar, with none published to a provider: never a rail, nothing to switch. */
const IDLE: Rail = {
  collapsed: false,
  open: true,
  setCollapsed: () => {},
  toggle: () => {},
  id: undefined,
  container: undefined,
  keys: null,
  sheet: false,
};

const RailContext = createContext<Rail>(IDLE);

/** Where a sidebar under a `SidebarProvider` tells the provider its rail state (null outside a provider). */
const SidebarSlot = createContext<Dispatch<SetStateAction<Rail | null>> | null>(null);

/**
 * Holds the sidebar's rail state for what is outside the `nav`: a `SidebarRailToggle` in the page's top bar or a
 * menu, and `useSidebar()` in the page, reach the sidebar inside it
 * (`<SidebarProvider><Sidebar>…</Sidebar><TopBar>…<SidebarRailToggle />…</TopBar></SidebarProvider>`). It draws nothing
 * and holds no state of its own: the sidebar keeps its own props (`open`, `defaultOpen`, `storageKey`,
 * `shortcut`). The app frame is one already. With two sidebars under it, the last one drawn is the one reached; inside
 * another provider it is that one (the outer reaches the sidebar either way).
 */
export function SidebarProvider({ children }: PropsWithChildren) {
  const outer = useContext(SidebarSlot);
  const [rail, setRail] = useState<Rail | null>(null);
  if (outer) return children;
  return (
    <SidebarSlot.Provider value={setRail}>
      <RailContext.Provider value={rail ?? IDLE}>{children}</RailContext.Provider>
    </SidebarSlot.Provider>
  );
}

/** The props `SidebarProvider` takes, by name. */
export type SidebarProviderProps = ComponentProps<typeof SidebarProvider>;

/**
 * Where the sidebar's parts stand outside the sidebar, beside it (a settings page's section navigation of
 * `SidebarGroup` rows): they are never the rail there, whatever the frame's sidebar is — each row its glyph and its
 * words, each label shown. Outside any `Sidebar` they are that already, so it is needed for them nowhere; it draws
 * nothing, and inside it `useSidebar()` reads as outside any sidebar too (a caller's own part there ignores the
 * frame's rail, and a `SidebarRailToggle` there draws nothing).
 */
export function SidebarScope({ children }: PropsWithChildren) {
  return (
    <InSidebarRail.Provider value={false}>
      <RailContext.Provider value={IDLE}>{children}</RailContext.Provider>
    </InSidebarRail.Provider>
  );
}

/** The props `SidebarScope` takes, by name. */
export type SidebarScopeProps = ComponentProps<typeof SidebarScope>;

/**
 * The sidebar's rail state, for a part of the caller's own inside it (`const { open } = useSidebar()`): whether it is
 * open (the wide column) or the rail (`collapsed`), how to switch it, and where its tooltips are drawn. Outside the
 * sidebar, under a `SidebarProvider`, the sidebar the provider holds. Outside both: never a rail.
 */
export function useSidebar(): SidebarState {
  const { collapsed, open, setCollapsed, toggle, container } = useContext(RailContext);
  return useMemo(
    () => ({ collapsed, open, setCollapsed, toggle, container }),
    [collapsed, open, setCollapsed, toggle, container],
  );
}

/** A key the sidebar listens for: its letter (lower case) and the modifiers it asks for. */
type Shortcut = { key: string; mod: boolean; shift: boolean; alt: boolean };

/** `mod+b` → the key and its modifiers; `mod` is ⌘ on an Apple keyboard and Ctrl elsewhere. Null where none is read. */
function readShortcut(shortcut: string | false): Shortcut | null {
  if (!shortcut) return null;
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map((part) => part.trim());
  const key = parts.pop();
  if (!key) return null;
  return { key, mod: parts.includes('mod'), shift: parts.includes('shift'), alt: parts.includes('alt') };
}

/** Whether the window is an Apple one, where `mod` is the ⌘ key. */
const apple = (view: Window) => onApple(view);

/** The shortcut as `aria-keyshortcuts` writes it (`Meta+B`, `Control+B`). */
function spoken(shortcut: Shortcut, onApple: boolean): string {
  return [
    shortcut.mod ? (onApple ? 'Meta' : 'Control') : null,
    shortcut.alt ? 'Alt' : null,
    shortcut.shift ? 'Shift' : null,
    shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key,
  ]
    .filter(Boolean)
    .join('+');
}

/** The key presses a sidebar switched on: each other sidebar on the page switches on them too. */
const switched = new WeakSet<Event>();

/** The kept rail (`true`, `false`), or null: none kept, no storage, or a browser that refuses it. */
function readKept(view: Window | null | undefined, key: string | undefined): boolean | null {
  if (!key || !view) return null;
  try {
    const kept = view.localStorage.getItem(key);
    return kept === 'true' ? true : kept === 'false' ? false : null;
  } catch {
    return null;
  }
}

/** Keeps the rail; a browser that refuses storage (a private window, a full quota) keeps it for this mount. */
function keep(view: Window | null | undefined, key: string | undefined, collapsed: boolean) {
  if (!key || !view) return;
  try {
    view.localStorage.setItem(key, String(collapsed));
  } catch {
    // refused: the rail lives as long as the mount
  }
}

/**
 * The app's main navigation down one side of the window.
 * The sidebar: `<Sidebar aria-label="Main"><SidebarHeader>…</SidebarHeader><SidebarContent>…</SidebarContent>`.
 * `variant="settings"` is the settings sidebar's column: a taller header row with its back link, no tuck under the
 * header, 16 px over and under its groups. `open={false}` / `onOpenChange` (the caller's) or `defaultOpen={false}` draw it
 * as the 44 px rail of glyphs; `SidebarRailToggle` and mod+B (`shortcut`) switch it.
 */
export function Sidebar({
  variant,
  open,
  defaultOpen = true,
  onOpenChange,
  shortcut = 'mod+b',
  storageKey,
  container,
  id,
  className,
  children,
  ref,
  ...props
}: ComponentProps<'nav'> &
  VariantProps<typeof sidebarVariants> & {
    /** The wide column (`true`) or the rail (`false`), when the caller holds it. */
    open?: boolean;
    /** Whether it starts as the wide column or the rail, when the sidebar holds it. */
    defaultOpen?: boolean;
    /**
     * Called as it opens (`true`) or collapses to the rail (`false`).
     */
    onOpenChange?: (open: boolean) => void;
    /**
     * The key that switches it (`mod` is ⌘ on an Apple keyboard, Ctrl elsewhere); `false` for none. Never while a
     * person types in a field.
     */
    shortcut?: string | false;
    /**
     * Remembers the rail across a reload under this local-storage key (one per sidebar). Left out, nothing is stored: a
     * reload opens it as
     * `defaultOpen`. Read before the first paint of a page drawn in the browser, so it opens as it was left with no
     * slide; a server cannot read it, so a page rendered there opens as `defaultOpen` until it runs. Not read or
     * written while the caller holds `open`: the caller keeps it then.
     */
    storageKey?: string;
    /** Where the rail's tooltips are drawn; the end of `<body>` when left out. */
    container?: HTMLElement | null | undefined;
  }) {
  // open is the wide column: the rail (collapsed) is its opposite
  const collapsed = open === undefined ? undefined : !open;
  const defaultCollapsed = !defaultOpen;
  const kind = variant ?? 'default';
  const storage = storageKey;
  const own = useId();
  const navId = id ?? own;
  const [held, setHeld] = useState(defaultCollapsed);
  const wanted = collapsed ?? held;
  const owned = collapsed === undefined;
  // the rail read back from storage, drawn at once (no slide) until the next switch
  const [restored, setRestored] = useState(false);
  // A sidebar inside a sheet (the app frame's phone navigation, a caller's drawer) is never a rail.
  const [inSheet, setInSheet] = useState(false);
  const [view, setView] = useState<Window | null>(null);
  const node = useRef<HTMLElement | null>(null);
  const mark = useCallback(
    (element: HTMLElement | null) => {
      node.current = element;
      return setRef(ref, element);
    },
    [ref],
  );
  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    setInSheet(element.closest('[data-slot=sheet-content]') !== null);
    setView(element.ownerDocument.defaultView);
  }, []);
  // once, at the first layout (before a browser's first paint, after a server's markup has hydrated), the kept
  // rail replaces `defaultOpen`; a caller holding `open` keeps its own.
  const read = useRef(false);
  useLayoutEffect(() => {
    if (read.current) return;
    read.current = true;
    if (!owned) return;
    const kept = readKept(node.current?.ownerDocument.defaultView, storage);
    if (kept === null) return;
    setRestored(true);
    setHeld(kept);
  }, [owned, storage]);
  const rail = wanted && !inSheet;
  // While the width moves (from the switch to the end of its transition) the column clips sideways, as the rail does.
  const [moving, setMoving] = useState(false);
  const was = useRef(rail);
  useLayoutEffect(() => {
    if (was.current === rail) return;
    was.current = rail;
    const element = node.current;
    const shown = element !== null && element.ownerDocument.defaultView?.getComputedStyle(element).display !== 'none';
    // a restored rail does not move (no transition runs, so none would end): nothing to clip
    setMoving(shown && !restored);
  }, [rail, restored]);
  const setCollapsed = useCallback(
    (next: boolean) => {
      if (owned) {
        setHeld(next);
        setRestored(false);
        keep(node.current?.ownerDocument.defaultView, storage, next);
      }
      onOpenChange?.(!next);
    },
    [owned, storage, onOpenChange],
  );
  const toggle = useCallback(() => setCollapsed(!wanted), [setCollapsed, wanted]);
  const key = useMemo(() => readShortcut(shortcut), [shortcut]);
  const live = key !== null && !inSheet;
  useEffect(() => {
    if (!view || !key || !live) return;
    const onApple = apple(view);
    const listen = (event: KeyboardEvent) => {
      // a key a page's own handler took is left alone; one another sidebar took switches this one too
      if ((event.defaultPrevented && !switched.has(event)) || event.repeat || typing(event.target)) return;
      if (event.key.toLowerCase() !== key.key) return;
      const mod = onApple ? event.metaKey : event.ctrlKey;
      const other = onApple ? event.ctrlKey : event.metaKey;
      if (mod !== key.mod || other || event.shiftKey !== key.shift || event.altKey !== key.alt) return;
      switched.add(event);
      event.preventDefault();
      toggle();
    };
    view.document.addEventListener('keydown', listen);
    return () => view.document.removeEventListener('keydown', listen);
  }, [view, key, live, toggle]);
  const keys = key && live && view ? spoken(key, apple(view)) : null;
  const state = useMemo(
    () => ({ collapsed: rail, open: !rail, setCollapsed, toggle, id: navId, container, keys, sheet: inSheet }),
    [rail, setCollapsed, toggle, navId, container, keys, inSheet],
  );
  // under a provider, the sidebar tells it its state, so a toggle or a hook outside the nav reaches it (never
  // from a sheet: the sidebar the page's toggle switches is the one in the row)
  const publish = useContext(SidebarSlot);
  useLayoutEffect(() => {
    if (!publish || node.current?.closest('[data-slot=sheet-content]')) return;
    publish(state);
    return () => publish((now) => (now === state ? null : now));
  }, [publish, state]);
  return (
    <SidebarContext.Provider value={kind}>
      <RailContext.Provider value={state}>
        <InSidebarRail.Provider value={rail}>
          <TooltipProvider>
            <nav
              data-slot="sidebar"
              data-variant={kind}
              data-collapsed={rail ? '' : undefined}
              id={navId}
              ref={mark}
              className={cn(
                sidebarVariants({ variant: kind }),
                rail && SIDEBAR_RAIL,
                (rail || moving) && SIDEBAR_CLIP,
                restored && SIDEBAR_RESTORED,
                className,
              )}
              {...props}
              onTransitionEnd={(event) => {
                props.onTransitionEnd?.(event);
                if (event.target === event.currentTarget && event.propertyName === 'width') setMoving(false);
              }}
              onTransitionCancel={(event) => {
                props.onTransitionCancel?.(event);
                if (event.target === event.currentTarget && event.propertyName === 'width') setMoving(false);
              }}
            >
              {children}
            </nav>
          </TooltipProvider>
        </InSidebarRail.Provider>
      </RailContext.Provider>
    </SidebarContext.Provider>
  );
}

/** The props `Sidebar` takes, by name. */
export type SidebarProps = ComponentProps<typeof Sidebar>;

/**
 * The header, 12 px in on either side; it stacks what it holds (its row, then the caller's). Positioned at z 30, as its
 * row is, so the column tucked 6 px under it never covers what the caller adds under the row (a search bar's foot, a
 * button's tap area on a touch screen). `settings`: unpositioned, as its row (nothing tucks under that header, and
 * its column's first field keeps its own top over the back link's tap area).
 */
const sidebarHeaderVariants = cva('relative z-sticky block px-3', {
  variants: { variant: { default: '', settings: 'static z-auto' } },
  defaultVariants: { variant: 'default' },
});

/** The rail's parts 8 px in, so a 28 px control stands centred in its 44 px. */
const SIDEBAR_RAIL_INSET = 'px-2';

/** The region at the top, which never scrolls: a `SidebarHeaderRow`, and under it what the caller adds. */
export function SidebarHeader({ className, ...props }: ComponentProps<'div'>) {
  const variant = useContext(SidebarContext);
  const collapsed = useContext(InSidebarRail);
  return (
    <div
      data-slot="sidebar-header"
      className={cn(sidebarHeaderVariants({ variant }), collapsed && SIDEBAR_RAIL_INSET, className)}
      {...props}
    />
  );
}

/** The props `SidebarHeader` takes, by name. */
export type SidebarHeaderProps = ComponentProps<typeof SidebarHeader>;

/**
 * The header's row, 8 px down, 44 px, its children in a row and centred, as wide as the header at most; positioned at
 * z 30, so the column tucked 6 px under the header never covers its controls.
 */
const SIDEBAR_HEADER_ROW = 'relative z-sticky flex items-center h-11 max-w-full mt-2';

/**
 * The row by variant. `settings`: 4 px in, the default's 44 px, its items spread apart, unpositioned (no layer of its
 * own: nothing tucks under its header) and uncapped; each value replaces the default's (`cn`).
 */
const sidebarHeaderRowVariants = cva(SIDEBAR_HEADER_ROW, {
  variants: {
    variant: {
      default: '',
      settings: 'static z-auto max-w-none justify-between ps-1',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The rail's header row — its controls one over the other, 4 px apart, the first 8 px under the row's top as in the
 * 44 px row; as tall as they are. What it holds that is no control and holds none (a caller's bare words, a pill) is
 * kept for a screen reader alone: the 28 px column would show it cut. A picture or a glyph stays.
 */
const SIDEBAR_HEADER_ROW_RAIL = [
  // On a touch screen 16 px apart, so two 28 px controls' 44 px tap areas meet and never cover each other.
  'flex-col justify-start h-auto gap-1 touch:gap-4 py-2',
  '[&>:not(button,a,input,select,textarea,img,svg,[tabindex],:has(button,a,input,select,textarea,[tabindex]))]:sr-only',
  // A caller's holder of controls (its buttons kept together at the row's end) stacks them as the row does, so every
  // one stands in the 28 px column; side by side the second would stand past the rail, which clips it.
  '[&>:not(button,a,input,select,textarea,[tabindex]):has(button,a,input,select,textarea,[tabindex])]:flex',
  '[&>:not(button,a,input,select,textarea,[tabindex]):has(button,a,input,select,textarea,[tabindex])]:flex-col',
  '[&>:not(button,a,input,select,textarea,[tabindex]):has(button,a,input,select,textarea,[tabindex])]:items-center',
  '[&>:not(button,a,input,select,textarea,[tabindex]):has(button,a,input,select,textarea,[tabindex])]:gap-1',
  '[&>:not(button,a,input,select,textarea,[tabindex]):has(button,a,input,select,textarea,[tabindex])]:touch:gap-4',
  // On a touch screen a workspace menu button (its tile alone, 28 px wide, the touch size high) is the rail's whole
  // 44 px wide, its tile centred: it clips its own words, so a tap area drawn past it would not show; centred in the
  // column it reaches the rail's two edges and no further.
  '[&_[data-slot=menu-button][data-shape=rounded]]:touch:min-w-control-touch',
  '[&_[data-slot=menu-button][data-shape=rounded]]:touch:justify-center',
].join(' ');

/** The header's row of controls: the caller's menu button, status and buttons, left to right. */
export function SidebarHeaderRow({ className, ...props }: ComponentProps<'div'>) {
  const variant = useContext(SidebarContext);
  const collapsed = useContext(InSidebarRail);
  return (
    <div
      data-slot="sidebar-header-row"
      className={cn(sidebarHeaderRowVariants({ variant }), collapsed && SIDEBAR_HEADER_ROW_RAIL, className)}
      {...props}
    />
  );
}

/** The props `SidebarHeaderRow` takes, by name. */
export type SidebarHeaderRowProps = ComponentProps<typeof SidebarHeaderRow>;

/**
 * The app's or workspace's name in the header row, where no `WorkspaceSwitcher` names it: the switcher's name's words
 * (13 px medium, the grey ink), 8 px in so it stands over the rows' glyphs, filling the row before its buttons, on one
 * line cut with an ellipsis (its whole words in a title while cut). In the rail it is kept for a screen reader alone.
 */
const SIDEBAR_TITLE = 'grow min-w-0 truncate ps-2 text-base leading-auto font-medium text-secondary-foreground';
/** In the rail, the name read aloud and not drawn. */
const SIDEBAR_TITLE_RAIL = 'sr-only';

/**
 * The app's name in the header row (`<SidebarTitle>Issue tracker</SidebarTitle>` before the `SidebarRailToggle`): cut
 * with an ellipsis in the open sidebar, never shown cut in the rail (read aloud there, not drawn).
 */
export function SidebarTitle({ className, onPointerEnter, ...props }: ComponentProps<'span'>) {
  const collapsed = useContext(InSidebarRail);
  return (
    <span
      data-slot="sidebar-title"
      className={cn(SIDEBAR_TITLE, collapsed && SIDEBAR_TITLE_RAIL, className)}
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `SidebarTitle` takes, by name. */
export type SidebarTitleProps = ComponentProps<typeof SidebarTitle>;

/**
 * The column — a positioned flex column that grows into what the header leaves, clips sideways and scrolls down; 6 px
 * tucked under the header and 2 px clear of the sidebar's end; its groups 12 px in (220 px rows in the 244 px sidebar)
 * and the first 13 px under its top. Its groups keep their height (`*:shrink-0`: a folding section clips, so it would
 * otherwise squash to fit instead of the column scrolling).
 */
const SIDEBAR_CONTENT =
  'relative flex flex-col grow overflow-x-hidden overflow-y-auto px-3 pt-3 -mt-1.5 mb-0.5 *:shrink-0';

/**
 * The column's end, which grows into what the groups leave and holds a 34 px block, so the last group never stands at
 * the very bottom.
 */
const SIDEBAR_CONTENT_END = 'block grow';
const SIDEBAR_CONTENT_END_BLOCK = 'block h-8.5 shrink-0';

/**
 * The column by variant. `settings`: no tuck under the header and no margin
 * under its end, 4 px of padding there instead; each value replaces the default's (`cn`).
 */
const sidebarContentVariants = cva(SIDEBAR_CONTENT, {
  variants: { variant: { default: '', settings: 'mt-0 mb-0 pb-1' } },
  defaultVariants: { variant: 'default' },
});

/**
 * The settings look's groups' holder, 16 px under the column's top and 16 px over its end; a
 * block formatting context keeps the last group's 16 px inside it (a flex column would not).
 */
const SIDEBAR_CONTENT_INNER = 'flow-root pt-4 mb-4';

/**
 * The column's one chosen shape (lib/row-glide.ts, `usePickGlide`): the current page's deeper fill, which slides from
 * the row that was the current page to the new one, across the column's groups, instead of the old row losing its fill
 * and the new row gaining its own. While it shows, the current page's row draws no fill of its own under it.
 */
const SIDEBAR_CONTENT_PICK = [
  PICK_GLIDE,
  '[&[data-pick]:not([data-pick=off])_[data-slot=sidebar-menu-button][aria-current]]:bg-transparent!',
].join(' ');
/** The rows the chosen shape moves between, the current page's mark, and a row's box (a dismissible row's item's). */
const SIDEBAR_PICK = {
  rows: '[data-slot=sidebar-menu-button]',
  picked: '[aria-current]',
  wash: (row: HTMLElement): HTMLElement => {
    const item = row.parentElement;
    return item?.matches('[data-slot=sidebar-menu-item]:has(> [data-slot=sidebar-menu-action])') ? item : row;
  },
};

/**
 * The column of groups (the theme's `SidebarGroup`s), which scrolls under the header; its end is its own. Under the
 * root's `variant="settings"` it holds its groups in a holder of its own (`sidebar-content-inner`).
 */
export function SidebarContent({ className, children, ref, ...props }: ComponentProps<'div'>) {
  const variant = useContext(SidebarContext);
  const collapsed = useContext(InSidebarRail);
  const pick = usePickGlide(SIDEBAR_PICK);
  const hold = useCallback(
    (column: HTMLDivElement | null) => {
      const release = pick(column);
      const callerRelease = setRef(ref, column);
      return () => {
        release?.();
        if (typeof callerRelease === 'function') callerRelease();
        else setRef(ref, null);
      };
    },
    [pick, ref],
  );
  return (
    <div
      ref={hold}
      data-slot="sidebar-content"
      className={cn(
        sidebarContentVariants({ variant }),
        SIDEBAR_CONTENT_PICK,
        collapsed && SIDEBAR_RAIL_INSET,
        className,
      )}
      {...props}
    >
      <PickScope value>
        {variant === 'settings' ? (
          <div data-slot="sidebar-content-inner" className={SIDEBAR_CONTENT_INNER}>
            {children}
          </div>
        ) : (
          children
        )}
      </PickScope>
      <div data-slot="sidebar-content-end" className={SIDEBAR_CONTENT_END}>
        <div className={SIDEBAR_CONTENT_END_BLOCK} />
      </div>
    </div>
  );
}

/** The props `SidebarContent` takes, by name. */
export type SidebarContentProps = ComponentProps<typeof SidebarContent>;

/**
 * The foot, under the column — the account menu's place — 12 px in as the header is, 12 px over the sidebar's
 * end; never scrolled with the column. In the rail 8 px in, as the header.
 */
const SIDEBAR_FOOTER = 'block shrink-0 px-3 pb-3';

/** The region at the foot, which never scrolls: the caller's `AccountMenu` (its `row` trigger), or its own controls. */
export function SidebarFooter({ className, ...props }: ComponentProps<'div'>) {
  const collapsed = useContext(InSidebarRail);
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(SIDEBAR_FOOTER, collapsed && SIDEBAR_RAIL_INSET, className)}
      {...props}
    />
  );
}

/** The props `SidebarFooter` takes, by name. */
export type SidebarFooterProps = ComponentProps<typeof SidebarFooter>;

/**
 * The rail toggle — the theme's quiet 28 px round IconButton with the pack's sidebar mark, named for what a press does
 * ("Collapse sidebar", "Expand sidebar"), saying the sidebar it controls, whether it is expanded and its key. Put it
 * in the sidebar (its header row's end, or its foot), or anywhere under a `SidebarProvider`: a
 * top bar, a menu. `asChild` makes the one control it holds the toggle instead (a top bar's own `TopBarAction` with its
 * glyph): the toggle's name, state and press win over that control's own. Inside a sheet, where the sidebar is never
 * the rail, or where there is no sidebar to switch, it is not drawn.
 */
export function SidebarRailToggle({
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  'aria-label': named,
  asChild = false,
  children,
  className,
  onClick,
  ...props
}: Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size' | 'children' | 'aria-label' | 'asChild'> & {
  /** One spoken name in both states, instead of the two below. */
  'aria-label'?: string;
  /** Its spoken name while the sidebar is expanded. */
  collapseLabel?: string;
  /** Its spoken name while the sidebar is the rail. */
  expandLabel?: string;
  /** The one control it holds is the toggle (its look and glyph that control's own). */
  asChild?: boolean;
  /** With `asChild`, that one control. */
  children?: ReactElement;
}) {
  const { collapsed, toggle, id, keys, sheet } = useContext(RailContext);
  // inside a sheet the sidebar is never the rail, and with no sidebar (none under the provider yet) there is nothing
  // to switch
  if (sheet || id === undefined) return null;
  const name = named ?? (collapsed ? expandLabel : collapseLabel);
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) toggle();
  };
  const said = { 'aria-controls': id, 'aria-expanded': !collapsed, ...(keys ? { 'aria-keyshortcuts': keys } : {}) };
  if (asChild && isValidElement<ComponentProps<'button'>>(children)) {
    const own = children.props;
    return cloneElement(children, {
      ...props,
      'data-slot': 'sidebar-rail-toggle',
      'aria-label': name,
      ...said,
      className: cn(own.className, className),
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        own.onClick?.(event);
        if (!event.defaultPrevented) press(event);
      },
    } as ComponentProps<'button'>);
  }
  return (
    <IconButton
      variant="ghost"
      shape="pill"
      size="md"
      data-slot="sidebar-rail-toggle"
      aria-label={name}
      {...said}
      onClick={press}
      className={className}
      {...props}
    >
      <IconButtonIcon icon="layout-sidebar" />
    </IconButton>
  );
}

/** The props `SidebarRailToggle` takes, by name. */
export type SidebarRailToggleProps = ComponentProps<typeof SidebarRailToggle>;
