"use client";

import * as React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

/* -----------------------------------------------------------------------------
 * Ported from Sina UI's Svelte Tabs (https://github.com/ebnsina/sinaui) to React.
 * Original: src/lib/ui/tabs/{Tabs,TabList,Tab,TabPanel}.svelte, context.ts,
 * plus the small glide()/scroll-edge helpers from src/lib/ui/{glide,scroll-edges}.ts.
 * Behaviour, class names, structure and copy preserved; only the component model
 * changed (Svelte 5 runes/snippets/attachments -> React hooks/props/context).
 * License: MIT. Credit: ebnsina (https://github.com/ebnsina/sinaui).
 * ---------------------------------------------------------------------------*/

/* ---------- motion helpers (from src/lib/ui/motion.ts) ---------- */

const ease = {
  standard: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
};

/** People who ask their system for less motion get none. */
const reduced = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- hover glide helper (from src/lib/ui/glide.ts) ---------- */

/**
 * One highlight that glides to the active item instead of each item lighting up
 * on its own. FLIP: jump to the final box, then animate a transform from where
 * it visually was, so only transform animates and an interrupted move continues
 * smoothly. Needs `position: absolute; top: 0; left: 0; transform-origin: 0 0`.
 */
function glide(
  highlight: HTMLElement,
  item: HTMLElement | null | undefined,
  animate: boolean,
  /** ms; hover-speed by default. */
  duration = 160,
) {
  if (!item) {
    highlight.style.opacity = "0";
    return;
  }
  const appearing = highlight.style.opacity !== "1";
  const was = new DOMMatrix(getComputedStyle(highlight).transform);
  const from = {
    x: was.e,
    y: was.f,
    w: was.a * highlight.offsetWidth,
    h: was.d * highlight.offsetHeight,
  };
  for (const a of highlight.getAnimations()) a.cancel();

  const to = {
    x: item.offsetLeft,
    y: item.offsetTop,
    w: item.offsetWidth,
    h: item.offsetHeight,
  };
  const end = `translate(${to.x}px, ${to.y}px)`;
  highlight.style.transform = end;
  highlight.style.inlineSize = `${to.w}px`;
  highlight.style.blockSize = `${to.h}px`;
  highlight.style.opacity = "1";

  if (!animate || appearing || !from.w || reduced()) return;
  highlight.animate(
    [
      {
        transform: `translate(${from.x}px, ${from.y}px) scale(${from.w / to.w}, ${from.h / to.h})`,
      },
      { transform: end },
    ],
    { duration, easing: ease.standard },
  );
}

/* ---------- scroll edge fade (from src/lib/ui/scroll-edges.ts) ---------- */

/**
 * Measures how much of a scroll area is hidden past each edge and sets
 * --scroll-start / --scroll-end (0 to 1), which the CSS turns into a fade at
 * that edge.
 */
function attachScrollEdges(el: HTMLElement) {
  const update = () => {
    let before: number;
    let after: number;
    if (el.dataset.fade === "x") {
      const max = el.scrollWidth - el.clientWidth;
      const left =
        getComputedStyle(el).direction === "rtl"
          ? max + el.scrollLeft
          : el.scrollLeft;
      before = left;
      after = max - left;
    } else {
      before = el.scrollTop;
      after = el.scrollHeight - el.clientHeight - el.scrollTop;
    }
    el.style.setProperty(
      "--scroll-start",
      `${Math.min(1, Math.max(0, before / 24))}`,
    );
    el.style.setProperty(
      "--scroll-end",
      `${Math.min(1, Math.max(0, after / 24))}`,
    );
  };
  update();
  el.addEventListener("scroll", update, { passive: true });
  const resized = new ResizeObserver(update);
  resized.observe(el);
  for (const child of Array.from(el.children)) resized.observe(child);
  const changed = new MutationObserver(update);
  changed.observe(el, { childList: true, subtree: true });
  return () => {
    el.removeEventListener("scroll", update);
    resized.disconnect();
    changed.disconnect();
  };
}

/* ---------- context (from src/lib/ui/tabs/context.ts) ---------- */

interface TabsContextValue {
  value: string | undefined;
  orientation: "horizontal" | "vertical";
  activation: "automatic" | "manual";
  select: (value: string) => void;
  claimDefault: (value: string, disabled: boolean) => void;
  ids: (value: string) => { tab: string; panel: string };
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`<Tabs.${component}> must be used inside <Tabs>.`);
  return ctx;
}

/* ---------- Tabs (root) (from Tabs.svelte) ---------- */

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Selected tab. Left unset, the first enabled tab is selected. */
  value?: string;
  /** Initial selected tab for uncontrolled use. */
  defaultValue?: string;
  /** Called when the selected tab changes (controlled or uncontrolled). */
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /** automatic: arrow keys select. manual: arrow keys move focus, Enter/Space select. */
  activation?: "automatic" | "manual";
}

function TabsRoot({
  value: valueProp,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  activation = "automatic",
  className,
  children,
  ...rest
}: TabsProps) {
  const [internalValue, setInternalValue] = useState<string | undefined>(
    defaultValue,
  );
  const value = valueProp !== undefined ? valueProp : internalValue;
  const valueRef = useRef(value);
  valueRef.current = value;
  const claimedRef = useRef(false);
  const id = useId();

  const select = useCallback(
    (v: string) => {
      if (valueProp === undefined) setInternalValue(v);
      onValueChange?.(v);
    },
    [valueProp, onValueChange],
  );

  // Unset value: the first enabled tab claims it on mount (once), matching the
  // original's synchronous "untrack" claim during render.
  const claimDefault = useCallback(
    (v: string, disabled: boolean) => {
      if (!disabled && valueRef.current === undefined && !claimedRef.current) {
        claimedRef.current = true;
        select(v);
      }
    },
    [select],
  );

  const ids = useCallback(
    (v: string) => {
      const safe = v.replace(/[^\w-]/g, "_");
      return { tab: `${id}-tab-${safe}`, panel: `${id}-panel-${safe}` };
    },
    [id],
  );

  const ctx = useMemo<TabsContextValue>(
    () => ({ value, orientation, activation, select, claimDefault, ids }),
    [value, orientation, activation, select, claimDefault, ids],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div
        className={cn("tabs", className)}
        data-orientation={orientation}
        {...rest}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

/* ---------- Tab (from Tab.svelte) ---------- */

export interface TabProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value"
> {
  value: string;
  children?: React.ReactNode;
}

function Tab({
  value,
  children,
  className,
  disabled,
  onClick,
  ...rest
}: TabProps) {
  const tabs = useTabsContext("Tab");
  useLayoutEffect(() => {
    tabs.claimDefault(value, !!disabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ids = tabs.ids(value);
  const selected = tabs.value === value;

  return (
    <button
      type="button"
      role="tab"
      id={ids.tab}
      aria-controls={ids.panel}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      className={cn("tab", className)}
      onClick={(e) => {
        tabs.select(value);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------- TabPanel (from TabPanel.svelte) ---------- */

export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  children?: React.ReactNode;
}

function TabPanel({ value, children, className, ...rest }: TabPanelProps) {
  const tabs = useTabsContext("Panel");
  const ids = tabs.ids(value);
  const ref = useRef<HTMLDivElement>(null);
  // A panel is a Tab stop only when nothing inside can take focus (React Aria's
  // useTabPanel): otherwise Tab goes straight to its first control.
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const focusable =
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]';
    const check = () => setEmpty(!el.querySelector(focusable));
    const mo = new MutationObserver(check);
    mo.observe(el, { childList: true, subtree: true });
    check();
    return () => mo.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={ids.panel}
      aria-labelledby={ids.tab}
      tabIndex={empty ? 0 : undefined}
      hidden={tabs.value !== value}
      className={cn("panel", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ---------- TabList (from TabList.svelte) ---------- */

export interface TabListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Names the tab set, e.g. "Account settings". Or pass aria-labelledby. */
  label?: string;
  children?: React.ReactNode;
}

function TabList({
  label,
  children,
  className,
  onPointerDown,
  onKeyDown,
  onPointerOver,
  onPointerLeave,
  ...rest
}: TabListProps) {
  const tabs = useTabsContext("List");
  const listRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const hoverRef = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  // First placement and keyboard moves snap; only pointer changes animate.
  const fromPointerRef = useRef(false);

  const enabledTabs = useCallback(() => {
    const list = listRef.current;
    if (!list) return [] as HTMLElement[];
    return Array.from(
      list.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)'),
    );
  }, []);

  // FLIP: jump the bar to its final box, then ease a transform from where it
  // visually was. Only transform animates, so the slide runs on the compositor.
  const place = useCallback(
    (animate = false) => {
      const list = listRef.current;
      const bar = barRef.current;
      if (!list || !bar) return;
      const t = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!t) return;
      const v = tabs.orientation === "vertical";
      const was = new DOMMatrix(getComputedStyle(bar).transform);
      const wasPos = v ? was.f : was.e;
      const wasSize =
        (v ? was.d : was.a) * (v ? bar.offsetHeight : bar.offsetWidth);

      const pos = v ? t.offsetTop : t.offsetLeft;
      const size = v ? t.offsetHeight : t.offsetWidth;
      const to = v ? `translateY(${pos}px)` : `translateX(${pos}px)`;
      for (const a of bar.getAnimations()) a.cancel();
      bar.style.transform = to;
      bar.style.width = v ? "" : `${size}px`;
      bar.style.height = v ? `${size}px` : "";

      const moved = ready && (wasPos !== pos || wasSize !== size);
      setReady(true);
      if (!animate || !moved || reduced()) return;
      const from = v
        ? `translateY(${wasPos}px) scaleY(${wasSize / size})`
        : `translateX(${wasPos}px) scaleX(${wasSize / size})`;
      bar.animate([{ transform: from }, { transform: to }], {
        duration: 220,
        easing: ease.inOut,
      });
    },
    [tabs.orientation, ready],
  );

  // A stale value (matches no tab) would leave the list unreachable by Tab key:
  // fall back to the first enabled tab.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (!list.querySelector('[aria-selected="true"]')) {
      enabledTabs()[0]?.click();
    }
    place(fromPointerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs.value, tabs.orientation]);

  // Tab widths change when the web font loads, labels change, or the viewport resizes.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => place());
    for (const tab of Array.from(list.querySelectorAll('[role="tab"]')))
      ro.observe(tab);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    return attachScrollEdges(list);
  }, []);

  const onKeyDownHandler = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = enabledTabs();
    const i = items.indexOf(e.target as HTMLElement);
    if (i < 0) return;

    const vertical = tabs.orientation === "vertical";
    const rtl = listRef.current
      ? getComputedStyle(listRef.current).direction === "rtl"
      : false;
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const n = items.length;
    const map: Record<string, HTMLElement | undefined> = {
      [next]: items[(i + 1) % n],
      [prev]: items[(i - 1 + n) % n],
      Home: items[0],
      End: items[n - 1],
    };
    const target = map[e.key];
    if (!target) return;

    e.preventDefault();
    fromPointerRef.current = false;
    target.focus();
    if (tabs.activation === "automatic") target.click();
  };

  return (
    <div
      ref={listRef}
      data-fade={tabs.orientation === "vertical" ? "y" : "x"}
      role="tablist"
      aria-label={label}
      aria-orientation={tabs.orientation}
      data-ready={ready ? "" : undefined}
      className={cn("list", className)}
      onPointerDown={(e) => {
        fromPointerRef.current = true;
        onPointerDown?.(e);
      }}
      onKeyDown={(e) => {
        onKeyDownHandler(e);
        onKeyDown?.(e);
      }}
      onPointerOver={(e) => {
        // Hover underline glides between tabs (mouse only: touch has no hover, keyboard has the focus ring).
        if (e.pointerType === "touch") return;
        const tab = (e.target as Element).closest<HTMLElement>(
          '[role="tab"]:not(:disabled)',
        );
        if (tab && hoverRef.current) glide(hoverRef.current, tab, true);
        onPointerOver?.(e);
      }}
      onPointerLeave={(e) => {
        if (hoverRef.current) glide(hoverRef.current, null, false);
        onPointerLeave?.(e);
      }}
      {...rest}
    >
      <span ref={hoverRef} className="hover" aria-hidden="true" />
      {children}
      {/* One underline that slides and resizes to the selected tab. */}
      <span ref={barRef} className="bar" aria-hidden="true" />
    </div>
  );
}

/* ---------- public compound component (from index.ts) ---------- */

type TabsComponent = typeof TabsRoot & {
  List: typeof TabList;
  Tab: typeof Tab;
  Panel: typeof TabPanel;
};

const Tabs = TabsRoot as TabsComponent;
Tabs.List = TabList;
Tabs.Tab = Tab;
Tabs.Panel = TabPanel;

export { TabList, Tab, TabPanel };
export default Tabs;
