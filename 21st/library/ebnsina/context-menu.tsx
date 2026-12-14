"use client";

import {
  type ReactNode,
  type KeyboardEvent,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

/* ---------- motion helpers (ported from motion.ts / spring.ts) ---------- */

function springAt(bounce: number) {
  const zeta = 1 - bounce;
  const omega = 5 / zeta;
  const damped = omega * Math.sqrt(1 - zeta * zeta);
  return (t: number) =>
    t >= 1
      ? 1
      : 1 -
        Math.exp(-zeta * omega * t) *
          (Math.cos(damped * t) +
            ((zeta * omega) / damped) * Math.sin(damped * t));
}

function spring(bounce = 0.2) {
  const at = springAt(bounce);
  return `linear(${Array.from({ length: 49 }, (_, i) => at(i / 48).toFixed(4)).join(", ")})`;
}

/** The house curves, for the Web Animations API (same as the --ui-ease-* tokens). */
const ease = {
  enter: "cubic-bezier(0.16, 1, 0.3, 1)",
  standard: "cubic-bezier(0.22, 1, 0.36, 1)",
  exit: "cubic-bezier(0.7, 0, 0.84, 0)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  spring: spring(0.12),
};

/** People who ask their system for less motion get none. */
const reduced = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- floating placement (ported from floating.ts) ---------- */

type Side = "top" | "bottom" | "left" | "right";
const opposite: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};
type PlaceOptions = {
  side?: Side;
  align?: "start" | "center" | "top";
  gap?: number;
};

/**
 * Positions a top-layer element (popover) beside its anchor. Prefers `side` and flips to the opposite
 * side when only that one fits; left/right drop below when neither fits. Always stays 8px inside the
 * viewport. Sets transform-origin to the point facing the anchor and exposes it as --anchor-x/-y plus
 * data-side. Returns the side used, or null once the anchor has scrolled off-screen.
 */
function place(
  anchor: HTMLElement,
  el: HTMLElement,
  { side = "bottom", align = "start", gap = 6 }: PlaceOptions = {},
): Side | null {
  const t = anchor.getBoundingClientRect();
  const m = { width: el.offsetWidth, height: el.offsetHeight };
  const edge = 8;
  const vw = document.documentElement.clientWidth;
  const vh = innerHeight;
  if (t.bottom < 0 || t.top > vh || t.right < 0 || t.left > vw) return null;

  const room: Record<Side, number> = {
    top: t.top - gap - edge,
    bottom: vh - t.bottom - gap - edge,
    left: t.left - gap - edge,
    right: vw - t.right - gap - edge,
  };
  const needed = side === "top" || side === "bottom" ? m.height : m.width;
  let s =
    needed > room[side] && room[opposite[side]] > room[side]
      ? opposite[side]
      : side;
  if ((s === "left" || s === "right") && m.width > room[s])
    s = room.bottom >= m.height || room.bottom >= room.top ? "bottom" : "top";
  const clamp = (n: number, max: number) =>
    Math.min(Math.max(edge, n), max - edge);

  let x: number;
  let y: number;
  if (s === "top" || s === "bottom") {
    if (align === "center") x = t.left + t.width / 2 - m.width / 2;
    else {
      const rtl = getComputedStyle(anchor).direction === "rtl";
      const start = rtl ? t.right - m.width : t.left;
      const end = rtl ? t.left : t.right - m.width;
      const fits = (n: number) => n >= edge && n + m.width <= vw - edge;
      x = fits(start)
        ? start
        : fits(end)
          ? end
          : t.left + t.width / 2 - m.width / 2;
    }
    y = s === "top" ? t.top - gap - m.height : t.bottom + gap;
  } else {
    x = s === "left" ? t.left - gap - m.width : t.right + gap;
    y =
      align === "top"
        ? t.top -
          (parseFloat(getComputedStyle(el).paddingTop) || 0) -
          el.clientTop
        : t.top + t.height / 2 - m.height / 2;
  }
  x = clamp(x, vw - m.width);
  y = clamp(y, vh - m.height);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  const ax = Math.min(Math.max(0, t.left + t.width / 2 - x), m.width);
  const ay = Math.min(Math.max(0, t.top + t.height / 2 - y), m.height);
  const origin = {
    top: `${ax}px ${m.height}px`,
    bottom: `${ax}px 0`,
    left: `${m.width}px ${ay}px`,
    right: `0 ${ay}px`,
  };
  el.style.transformOrigin = origin[s];
  el.style.setProperty("--anchor-x", `${ax}px`);
  el.style.setProperty("--anchor-y", `${ay}px`);
  el.dataset.side = s;
  return s;
}

/** The rows inside a panel that stagger in: visible children, not aria-hidden decoration. */
const rows = (e: HTMLElement) =>
  [...e.children]
    .filter((c): c is HTMLElement => !c.hasAttribute("aria-hidden"))
    .slice(0, 12);

/**
 * Shows and hides a top-layer element beside its anchor: grows out of it, follows scroll/resize, and
 * calls onDismiss for an outside press or when the anchor leaves the screen. Closing mid-open plays it
 * backwards; reopening mid-close turns it around. (Ported from floating.ts's `anchored`.)
 */
function anchored(
  anchor: () => HTMLElement,
  el: () => HTMLElement,
  onDismiss: () => void,
  options: PlaceOptions = {},
) {
  let anim: Animation | undefined;
  let contentAnims: Animation[] = [];
  let closing = false;
  let stop: (() => void) | undefined;

  return {
    /** Returns the side it opened on. */
    open(): Side {
      const a = anchor();
      const e = el() as any;
      const reopening = anim?.playState === "running" && closing;
      if (!e.matches(":popover-open")) e.showPopover?.();
      const side = place(a, e, options) ?? options.side ?? "bottom";
      const reduce = reduced();
      if (reopening && anim) {
        anim.onfinish = null;
        anim.reverse();
        for (const c of contentAnims) c.reverse();
        closing = false;
      } else {
        anim?.cancel();
        for (const c of contentAnims) c.cancel();
        contentAnims = [];
        closing = false;
        if (reduce) {
          anim = e.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 150,
            fill: "both",
          });
        } else {
          const [x, y] = {
            top: [0, 6],
            bottom: [0, -6],
            left: [6, 0],
            right: [-6, 0],
          }[side];
          anim = e.animate(
            [
              { opacity: 0, translate: `${x}px ${y}px`, scale: 0.94 },
              { opacity: 1, offset: 0.3 },
              { opacity: 1, translate: "0 0", scale: 1 },
            ],
            { duration: 480, easing: ease.spring, fill: "both" },
          );
          contentAnims = rows(e).map((c, i) =>
            c.animate(
              [{ opacity: 0, translate: `${x / 2}px ${y / 2}px` }, {}],
              {
                duration: 240,
                delay: 40 + Math.min(i, 8) * 20,
                easing: ease.enter,
                fill: "backwards",
              },
            ),
          );
        }
      }

      stop?.();
      let pressedOutside = false;
      const down = (ev: PointerEvent) => {
        const t = ev.target as Node;
        pressedOutside = !e.contains(t) && !a.contains(t);
      };
      const outside = () => {
        if (!pressedOutside) return;
        pressedOutside = false;
        onDismiss();
        const f = document.activeElement;
        if (!f || f === document.body || e.contains(f))
          a.focus({ preventScroll: true });
      };
      const follow = () => place(a, e, options) ?? onDismiss();
      document.addEventListener("pointerdown", down, true);
      document.addEventListener("click", outside, true);
      addEventListener("resize", follow);
      addEventListener("scroll", follow, true);
      const resized = new ResizeObserver(() => place(a, e, options));
      resized.observe(e);
      stop = () => {
        resized.disconnect();
        document.removeEventListener("pointerdown", down, true);
        document.removeEventListener("click", outside, true);
        removeEventListener("resize", follow);
        removeEventListener("scroll", follow, true);
      };
      return side;
    },
    /** instant: gone at once, no fade. */
    close(instant = false) {
      stop?.();
      stop = undefined;
      const e = el() as any;
      if (!e.matches(":popover-open")) return;
      if (instant || !anim) {
        anim?.cancel();
        for (const c of contentAnims) c.cancel();
        e.hidePopover?.();
        return;
      }
      closing = true;
      const hide = () => {
        closing = false;
        e.hidePopover?.();
      };
      for (const c of contentAnims) c.cancel();
      contentAnims = [];
      if (anim.playState === "running") {
        anim.onfinish = hide;
        anim.reverse();
        anim.updatePlaybackRate(-2);
      } else {
        anim.cancel();
        anim = e.animate([{}, { opacity: 0, scale: 0.97 }], {
          duration: 130,
          easing: ease.standard,
          fill: "both",
        });
        anim.onfinish = hide;
      }
    },
    /** Unmounting mid-close: cancel, so the finish callback never touches a removed element. */
    destroy() {
      stop?.();
      anim?.cancel();
    },
  };
}

/* ---------- gliding highlight (ported from glide.ts) ---------- */

/**
 * One highlight that glides to the active item instead of each item lighting up on its own: jump to the
 * final box, then animate a transform from where it visually was (FLIP). Pointer moves glide; keyboard
 * moves and first appearances snap.
 */
function glide(
  highlight: HTMLElement,
  item: HTMLElement | null | undefined,
  animate: boolean,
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
  for (const a of highlight.getAnimations())
    if (a.constructor?.name !== "CSSTransition") a.cancel();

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

/* ---------- scroll-edge fade (ported from scroll-edges.ts) ---------- */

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

function menuItems(menu: HTMLElement) {
  return [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')].filter(
    (el) => el.parentElement?.closest('[role="menu"]') === menu,
  );
}

/* ---------- menu item / separator (ported from dropdown/Item.svelte, dropdown/Separator.svelte) ---------- */

const DropdownContext = createContext<{ close(): void } | null>(null);
function useDropdown() {
  const ctx = useContext(DropdownContext);
  if (!ctx)
    throw new Error(
      "ContextMenuItem/ContextMenuSeparator must be used inside a ContextMenu's `menu`.",
    );
  return ctx;
}

export interface ContextMenuItemProps {
  variant?: "default" | "danger";
  /** Stays focusable (so it's announced) but can't be chosen. */
  disabled?: boolean;
  /** Makes it a link (navigation, open in new tab) instead of an action. */
  href?: string;
  /** Runs when chosen by click, Enter or Space. Call preventDefault() to keep the menu open. */
  onSelect?: (e: ReactMouseEvent<HTMLElement>) => void;
  children: ReactNode;
  className?: string;
  [key: string]: unknown;
}

export function ContextMenuItem({
  variant = "default",
  disabled = false,
  href,
  onSelect,
  children,
  className,
  ...rest
}: ContextMenuItemProps) {
  const dropdown = useDropdown();
  const Tag = (href ? "a" : "button") as any;
  return (
    <Tag
      type={href ? undefined : "button"}
      href={disabled ? undefined : href}
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      className={["context-menu-item", variant, className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        // Links answer Enter natively; Space chooses too, as for every menu item.
        if (href && e.key === " ") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).click();
        }
      }}
      onPointerMove={(e: ReactPointerEvent<HTMLElement>) => {
        const el = e.currentTarget as HTMLElement;
        if (document.activeElement !== el) el.focus({ preventScroll: true });
      }}
      onClick={(e: ReactMouseEvent<HTMLElement>) => {
        if (disabled) return;
        onSelect?.(e);
        if (!e.defaultPrevented) dropdown.close();
      }}
    >
      {children}
    </Tag>
  );
}

export function ContextMenuSeparator({ className }: { className?: string }) {
  return (
    <div
      role="separator"
      className={["context-menu-sep", className].filter(Boolean).join(" ")}
    />
  );
}

/* ---------- the context menu itself (ported from ContextMenu.svelte + dropdown/Dropdown.svelte) ---------- */

export interface ContextMenuProps {
  /** Names the menu for screen readers ("Options for Book of Optics"). */
  label: string;
  /** The thing that has the menu. */
  children: ReactNode;
  /** The menu: ContextMenuItem and ContextMenuSeparator. */
  menu: ReactNode;
  className?: string;
}

export default function ContextMenu({
  label,
  children,
  menu,
  className,
}: ContextMenuProps) {
  const id = useId();
  const areaRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const floatRef = useRef<ReturnType<typeof anchored> | null>(null);
  const pressRef = useRef<
    { timer: ReturnType<typeof setTimeout>; x: number; y: number } | undefined
  >(undefined);
  const viaPointerRef = useRef(false);
  const wasOpenRef = useRef(false);

  const [open, setOpen] = useState(false);
  // Where the menu opens: the pointer, or the item's corner from the keyboard.
  const [point, setPoint] = useState({ x: 0, y: 0 });

  function openAt(x: number, y: number) {
    setPoint({ x, y });
    setOpen(true);
  }

  // Long press for touch: iOS Safari never sends contextmenu, so it's timed here.
  function cancelPress() {
    if (pressRef.current) clearTimeout(pressRef.current.timer);
    pressRef.current = undefined;
  }

  useEffect(() => {
    const menuEl = menuRef.current!;
    const detach = attachScrollEdges(menuEl);
    floatRef.current = anchored(
      () => buttonRef.current!,
      () => menuRef.current!,
      () => setOpen(false),
    );
    return () => {
      detach();
      floatRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    const menuEl = menuRef.current;
    if (!open) {
      floatRef.current?.close(false);
      if (highlightRef.current) glide(highlightRef.current, null, false);
      return;
    }
    floatRef.current?.open();
    if (menuEl) menuItems(menuEl)[0]?.focus({ preventScroll: true });
  }, [open]);

  // Focus comes back to the item once the menu closes, not to the invisible anchor.
  useEffect(() => {
    if (wasOpenRef.current && !open)
      areaRef.current?.focus({ preventScroll: true });
    wasOpenRef.current = open;
  }, [open]);

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    viaPointerRef.current = false;
    const menuEl = menuRef.current;
    if (!menuEl) return;
    const list = menuItems(menuEl);
    const i = list.indexOf(document.activeElement as HTMLElement);
    const n = list.length;
    let next: HTMLElement | undefined;
    if (e.key === "ArrowDown") next = list[(i + 1) % n];
    else if (e.key === "ArrowUp") next = list[i < 0 ? n - 1 : (i - 1 + n) % n];
    else if (e.key === "Home") next = list[0];
    else if (e.key === "End") next = list[n - 1];
    else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      setOpen(false);
      return;
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Typeahead: jump to the next item starting with the typed letter.
      const k = e.key.toLowerCase();
      const order = [...list.slice(i + 1), ...list.slice(0, i + 1)];
      next = order.find((el) =>
        el.textContent?.trim().toLowerCase().startsWith(k),
      );
    }
    if (!next) return;
    e.preventDefault();
    next.focus();
  }

  function onMenuFocus(e: FocusEvent<HTMLDivElement>) {
    const menuEl = menuRef.current;
    if (!menuEl || !highlightRef.current) return;
    const item = (e.target as HTMLElement).closest<HTMLElement>(
      '[role="menuitem"]',
    );
    // Focus inside a submenu leaves this highlight on the item that opened it.
    if (item && item.parentElement?.closest('[role="menu"]') !== menuEl) return;
    glide(highlightRef.current, item, viaPointerRef.current);
  }

  return (
    <>
      {/* Wraps your own content, so it takes no role of its own; it's focusable for Shift+F10. */}
      <div
        ref={areaRef}
        className={["context-menu-area", className].filter(Boolean).join(" ")}
        tabIndex={0}
        aria-describedby={`${id}-how`}
        onContextMenu={(e: ReactMouseEvent<HTMLDivElement>) => {
          e.preventDefault();
          cancelPress();
          openAt(e.clientX, e.clientY);
        }}
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
            e.preventDefault();
            const r = areaRef.current!.getBoundingClientRect();
            openAt(r.left + 8, r.top + Math.min(r.height, 32));
          }
        }}
        onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => {
          if (e.pointerType !== "touch") return;
          pressRef.current = {
            x: e.clientX,
            y: e.clientY,
            timer: setTimeout(() => {
              if (pressRef.current)
                openAt(pressRef.current.x, pressRef.current.y);
              pressRef.current = undefined;
            }, 500),
          };
        }}
        onPointerMove={(e: ReactPointerEvent<HTMLDivElement>) => {
          // A finger that moves is scrolling, not pressing.
          if (
            pressRef.current &&
            Math.hypot(
              e.clientX - pressRef.current.x,
              e.clientY - pressRef.current.y,
            ) > 10
          )
            cancelPress();
        }}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
      >
        {children}
        <span id={`${id}-how`} className="context-menu-sr-only">
          Right-click, long-press or press Shift+F10 for options.
        </span>
      </div>

      {/* A zero-size anchor at the pointer: the menu opens from there, with the usual flipping. */}
      <button
        ref={buttonRef}
        id={`${id}-trigger`}
        type="button"
        className="context-menu-point"
        aria-label={label}
        tabIndex={-1}
        style={{ left: `${point.x}px`, top: `${point.y}px` }}
      />

      {/* popover="manual": top layer (never clipped or buried), dismissal handled in `anchored`. */}
      <div
        ref={menuRef}
        id={`${id}-menu`}
        role="menu"
        tabIndex={-1}
        aria-labelledby={`${id}-trigger`}
        popover="manual"
        data-fade-over=""
        className={["context-menu-menu", className].filter(Boolean).join(" ")}
        onKeyDown={onMenuKeyDown}
        onPointerMoveCapture={() => {
          viaPointerRef.current = true;
        }}
        onFocus={onMenuFocus}
      >
        <span
          className="context-menu-highlight"
          aria-hidden="true"
          ref={highlightRef}
        />
        <DropdownContext.Provider value={{ close: () => setOpen(false) }}>
          {menu}
        </DropdownContext.Provider>
      </div>
    </>
  );
}
