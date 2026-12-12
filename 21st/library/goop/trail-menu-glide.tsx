'use client';

// The theme's internal menu glide: ONE wash per open menu list that travels to the lit row, in place of each row lighting
// its own. Shared by the dropdown menu and the context menu (their `MenuList`) and the filterable list (`CommandList`,
// so every list drawn on it: the command, its palette, the select, the combobox, the multi-select, the date and time
// pickers' lists); not a component of any module's exports. The list's own state drives it. In a menu (`source="menu"`):
// the row Radix marks `data-highlighted` (the pointer and the keys alike: the arrows, Home, End, a typed letter), else
// the row whose submenu is open, so the parent row stays lit while its submenu is used. In a filterable list
// (`source="listbox"`): the row cmdk marks `data-selected` (the pointer, the arrows, Home, End, the first match of a
// search), which stays lit when the pointer leaves, as cmdk keeps it; a search re-ordering the rows puts the wash on its
// row at once, never gliding through the list as it filters. It never stands on a disabled row or a separator: Radix
// lights neither, and a filterable list's disabled row (`data-disabled="true"`, even one its value names) is passed by. Entering a list fresh (its first
// lit row, or the pointer back from outside the panel) the wash fades in where the row is; from row to row it glides
// on the theme's fast duration and enter ease; when no row is lit it fades out on the theme's exit. A held key
// (auto-repeat) moves it at once. Under reduced motion the theme's fast duration is 0.01 ms: nothing glides and the
// fades stay (the theme keeps its enter and exit transitions at 100 ms there). The rows keep their own words' colour
// change, at once; the wash takes no room. A HELD picture (`held`: a panel drawn open and still on a page) is drawn as
// it rests, each row with its own wash (a row the picture marks lit included), until a person's pointer reaches a row
// or a key is pressed in it: from then on it glides as a live list does. The wash first stands on the row the picture
// lit, at once and in the same shape and colour, and a mark the picture wrote (a row lit that holds no focus) gives way
// to the row the person lights, so two rows are never lit.
import { useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/goop/trail/utils';

type Box = { left: number; top: number; width: number; height: number };

/** A box as one word, to tell a new place from the one the wash already has. */
const keyOf = (box: Box) => `${box.left} ${box.top} ${box.width} ${box.height}`;

/** An element's box in the list's own space (its layout, never the panel's scale-in transform), or null. */
function boxIn(list: HTMLElement, element: HTMLElement): Box | null {
  let left = 0;
  let top = 0;
  for (let at: Element | null = element; at !== list; at = (at as HTMLElement).offsetParent) {
    if (!(at instanceof HTMLElement)) return null;
    left += at.offsetLeft;
    top += at.offsetTop;
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight };
}

/**
 * A menu's row the wash stands on: the list's highlighted row, else the row whose submenu is open; null when none. Its
 * menu is the one round the list, or, in a panel that is a dialog round a search field and the menu of rows (the
 * workspace switcher's long list), the menu inside it.
 */
function litMenuRow(list: HTMLElement): HTMLElement | null {
  const menu = list.closest('[role="menu"]') ?? list.querySelector('[role="menu"]');
  const own = (row: Element) => row.closest('[role="menu"]') === menu;
  const highlighted = [...list.querySelectorAll<HTMLElement>('[data-highlighted]')].filter(own);
  // a held picture's marked row beside the row a person lit (the primitive's, which holds the focus): the person's
  const active = list.ownerDocument.activeElement;
  const lit = highlighted.find((row) => active !== null && row.contains(active)) ?? highlighted[0];
  if (lit) return lit;
  return [...list.querySelectorAll<HTMLElement>('[aria-haspopup="menu"][data-state="open"]')].find(own) ?? null;
}

/**
 * A held picture's marks give way: once a row a person lit (it holds the focus) is lit, every other row of its menu the
 * picture marked lit is lit no more. The primitive lights a row only with its focus, so a live list has none.
 */
function releaseMenuMarks(list: HTMLElement, lit: HTMLElement) {
  const active = list.ownerDocument.activeElement;
  if (active === null || !lit.contains(active)) return;
  const menu = lit.closest('[role="menu"]');
  for (const row of list.querySelectorAll<HTMLElement>('[data-highlighted]'))
    if (row !== lit && row.closest('[role="menu"]') === menu && !row.contains(active))
      row.removeAttribute('data-highlighted');
}

/** A filterable list's row the wash stands on: cmdk's active row, never a disabled one; null when none. */
function litListRow(list: HTMLElement): HTMLElement | null {
  return list.querySelector<HTMLElement>('[cmdk-item][data-selected="true"]:not([data-disabled="true"])');
}

/** Where a list's state is read, which attributes move it, and where its keys and its search are heard. */
const SOURCES = {
  menu: {
    lit: litMenuRow,
    release: releaseMenuMarks,
    rows: '[role^="menuitem"]',
    attributes: ['data-highlighted', 'data-state'],
    keys: (list: HTMLElement) => list.closest<HTMLElement>('[role="menu"]') ?? list,
    // the pointer leaving the panel puts the row out (Radix's): the next lit row fades in where it is
    leave: (list: HTMLElement): HTMLElement | null => list.closest<HTMLElement>('[role="menu"]') ?? list,
  },
  listbox: {
    lit: litListRow,
    // the active row is the list's own state (cmdk's), a held picture's too: nothing to give way
    release: (_list: HTMLElement, _lit: HTMLElement) => {},
    rows: '[cmdk-item]',
    attributes: ['data-selected', 'data-disabled'],
    // the keys and the search are typed in the list's field, beside the list in its root
    keys: (list: HTMLElement) => list.closest<HTMLElement>('[cmdk-root]') ?? list,
    leave: (_list: HTMLElement): HTMLElement | null => null,
  },
} as const;

/**
 * What the wash is doing (its `data-wash`), each drawn by its classes (`WASH`), never by a style of its own: `in` fading
 * in where its row is, `move` gliding to the next row, `still` standing on its row at once, `out` fading where it
 * stands; none yet, unseen.
 */
type Wash = 'in' | 'move' | 'still' | 'out';

/**
 * The wash's strength and motion by its `data-wash`. The fade in: the theme's enter transition; the fade out: its exit
 * (both kept at 100 ms under reduced motion). The glide: the place, size and colour on the theme's fast duration and
 * enter ease, the strength on the enter transition. Standing at once: no transition.
 */
const WASH = [
  'opacity-0 data-[wash=out]:transition-[opacity] data-[wash=out]:motion-exit',
  'data-[wash=in]:opacity-100 data-[wash=in]:transition-[opacity] data-[wash=in]:motion-enter',
  'data-[wash=still]:opacity-100 data-[wash=still]:transition-none',
  'data-[wash=move]:opacity-100 data-[wash=move]:[transition-property:transform,width,height,background-color,opacity]',
  'data-[wash=move]:[transition-duration:var(--duration-fast),var(--duration-fast),var(--duration-fast),var(--duration-fast),var(--transition-enter-duration)]',
  'data-[wash=move]:[transition-timing-function:var(--ease-enter),var(--ease-enter),var(--ease-enter),var(--ease-enter),var(--transition-enter-timing)]',
];

/**
 * The list's one travelling wash: drawn last in the list (so the rows' own order is unchanged), under the rows (the list
 * isolates it), taking no pointer and no room. `className` is its shape and colours: the menu skin's corner, the plain
 * wash and the red row's (`data-tone="destructive"`). Its list must be positioned and isolated.
 */
export function MenuGlide({
  className,
  source = 'menu',
  held = false,
  ...named
}: {
  className: string;
  /** The wash's own name, written by its menu as one plain string (its menu's word: `context-menu-highlight`). */
  'data-slot': string;
  /** What lights a row: a Radix menu's highlight (the default), or a filterable list's active row (cmdk's). */
  source?: keyof typeof SOURCES;
  /**
   * A held picture: drawn as it rests (each row its own wash; its list says no `data-glide` yet) until a person's
   * pointer reaches a row or a key is pressed in it, then gliding as a live list. The list's own `data-glide` is then
   * written here, so the rows' own washes go unseen under the travelling one.
   */
  held?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const glide = ref.current;
    const list = glide?.parentElement;
    const view = list?.ownerDocument.defaultView;
    if (!glide || !list || !view) return;
    const { lit: litRow, release, rows, attributes, keys, leave: leaves } = SOURCES[source];
    const panel = keys(list);
    const exit = leaves(list);
    // fresh: the next lit row fades in where it is (the first one, or the first after the pointer left the panel)
    let fresh = true;
    let shown = false;
    let snap = false;
    // a held picture waking: the wash takes the lit row's place at once, its own wash going unseen in the same frame
    let waking = false;
    // a search just typed: the rows filter and re-order, and the wash stands on its row at once (for two frames)
    let searching = false;
    let searchFrame = 0;
    let row: HTMLElement | null = null;
    // the box the wash was last put on (by a row's lighting)
    let at = '';
    const say = (wash: Wash) => glide.setAttribute('data-wash', wash);
    const place = (box: Box) => {
      glide.style.transform = `translate(${box.left}px, ${box.top}px)`;
      glide.style.width = `${box.width}px`;
      glide.style.height = `${box.height}px`;
    };
    const update = () => {
      const next = litRow(list);
      if (!next) {
        row = null;
        if (shown) say('out');
        shown = false;
        return;
      }
      // the row's own wash box (its 6 px inset, its touch size), or the row itself
      const wash = next.querySelector<HTMLElement>(':scope > [data-slot$="item-highlight"]') ?? next;
      const box = boxIn(list, wash);
      if (!box) return;
      // the same row lit where it was (a held picture's mark giving way beside it): what is under way goes on untouched
      if (next === row && shown && keyOf(box) === at) return;
      at = keyOf(box);
      // still visible (lit, or part way through fading out): it travels from where it is drawn (where no style sheet
      // draws it, as in a test's page, its own word says)
      const strength = Number.parseFloat(view.getComputedStyle(glide).opacity);
      const visible = Number.isNaN(strength) ? shown : strength > 0;
      const travels = !fresh && !snap && !searching && visible && next !== row;
      say(waking ? 'still' : travels ? 'move' : 'in');
      place(box);
      if (next.getAttribute('data-variant') === 'destructive') glide.setAttribute('data-tone', 'destructive');
      else glide.removeAttribute('data-tone');
      row = next;
      shown = true;
      fresh = false;
      snap = false;
      release(list, next);
    };
    // a size change (the panel's width, the touch size) puts the wash on its row again, at once
    const remeasure = () => {
      if (!row?.isConnected) return;
      const wash = row.querySelector<HTMLElement>(':scope > [data-slot$="item-highlight"]') ?? row;
      const box = boxIn(list, wash);
      if (!box) return;
      // the size the row already had (the observer's first word, as it starts watching): a glide under way goes on
      if (keyOf(box) === at) return;
      at = keyOf(box);
      say('in');
      place(box);
    };
    const leave = () => {
      fresh = true;
    };
    const key = (event: KeyboardEvent) => {
      snap = event.repeat;
    };
    const search = () => {
      searching = true;
      view.cancelAnimationFrame(searchFrame);
      searchFrame = view.requestAnimationFrame(() => {
        searchFrame = view.requestAnimationFrame(() => {
          searching = false;
        });
      });
    };
    const watch = new MutationObserver(update);
    const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(remeasure) : null;
    const start = () => {
      watch.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: [...attributes] });
      sizes?.observe(list);
      exit?.addEventListener('pointerleave', leave);
      panel.addEventListener('keydown', key, true);
      panel.addEventListener('input', search, true);
    };
    // a held picture rests until a person reaches a row or presses a key in it (heard before the list's own handlers,
    // so the wash already stands on the picture's lit row when the person's row lights)
    const asleep = () => {
      panel.removeEventListener('pointermove', reach, true);
      panel.removeEventListener('keydown', wake, true);
    };
    const wake = () => {
      asleep();
      list.setAttribute('data-glide', '');
      fresh = false;
      waking = true;
      update();
      waking = false;
      // its place and full strength are settled now, so a move from here travels from it
      view.getComputedStyle(glide).opacity;
      start();
    };
    // a person's move: a pointer resting where the page lays out or scrolls under it (the browser's own move, which
    // goes nowhere) leaves the picture as it rests
    const reach = (event: PointerEvent) => {
      if (event.movementX === 0 && event.movementY === 0) return;
      if (event.target instanceof Element && event.target.closest(rows)) wake();
    };
    if (held) {
      panel.addEventListener('pointermove', reach, true);
      panel.addEventListener('keydown', wake, true);
    } else {
      start();
      update();
    }
    return () => {
      asleep();
      watch.disconnect();
      sizes?.disconnect();
      view.cancelAnimationFrame(searchFrame);
      exit?.removeEventListener('pointerleave', leave);
      panel.removeEventListener('keydown', key, true);
      panel.removeEventListener('input', search, true);
    };
  }, [source, held]);
  return (
    <span
      ref={ref}
      {...named}
      aria-hidden="true"
      className={cn('pointer-events-none absolute top-0 left-0 z-under', WASH, className)}
    />
  );
}
