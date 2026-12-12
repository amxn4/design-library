'use client';

// Presence: a list's keyed rows that LEAVE instead of vanishing. When a keyed child is no longer passed, `Presence` keeps
// drawing it (as it was last drawn, in its place among the others) and tells it, through `useLeaving()`, that it is
// leaving and how to say it has gone; the child folds itself away (`LEAVE_FOLD`, `LEAVE_BODY` and `useLeave`: the
// collapsible's grid-row fold, the row's height closing from its own to none while its words fade, so the rows below
// close the gap and never jump) and is then dropped. A key passed again while it is leaving stays: its leave is cancelled
// and its fold opens again from where it stands (a transition, never a jump back). Only keyed elements passed straight in
// (an array, or children written one by one) are followed; a fragment is one child. Under reduced motion the row fades
// where it is, keeping its room, and the rows below close the gap at once when it is dropped. No library: the fold is CSS
// on the theme's exit timing.
import {
  Children,
  createContext,
  isValidElement,
  type Key,
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
} from 'react';
import { useLatest } from '@/lib/goop/trail/latest';

/** One child as drawn: its key, its element (the last one passed) and whether it is leaving. */
type Entry = { key: Key; element: ReactElement; leaving: boolean };

/** Set for a child Presence keeps after its key left: the call that drops it (null while it stays). */
const LeavingContext = createContext<(() => void) | null>(null);

/**
 * The last drawing, merged with the children passed now: every child passed now, in its order, and every child drawn
 * last time that is no longer passed (and not yet dropped) kept as leaving, after the child it followed.
 */
function merge(last: readonly Entry[], now: readonly ReactElement[], dropped: ReadonlySet<Key>): Entry[] {
  const passed = new Set(now.map((element) => element.key as Key));
  const out: Entry[] = [];
  const placed = new Set<Key>();
  let at = 0;
  const take = (upTo?: Key) => {
    while (at < now.length) {
      const element = now[at++] as ReactElement;
      const key = element.key as Key;
      if (!placed.has(key)) {
        placed.add(key);
        out.push({ key, element, leaving: false });
      }
      if (key === upTo) return;
    }
  };
  for (const entry of last) {
    if (passed.has(entry.key)) {
      if (!placed.has(entry.key)) take(entry.key);
    } else if (!dropped.has(entry.key)) out.push({ ...entry, leaving: true });
  }
  take();
  return out;
}

/**
 * Keeps a keyed child that is no longer passed on the page until it says it has gone (`useLeaving()`), so it can leave
 * as a transition; a key passed again while it leaves stays.
 */
export function Presence({ children }: { children?: ReactNode }) {
  const last = useRef<Entry[]>([]);
  const dropped = useRef(new Set<Key>());
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const now = Children.toArray(children).filter(isValidElement);
  for (const element of now) dropped.current.delete(element.key as Key);
  const entries = merge(last.current, now, dropped.current);
  useLayoutEffect(() => {
    last.current = entries;
  });
  return entries.map(({ key, element, leaving }) => (
    <LeavingContext
      key={key}
      value={
        leaving
          ? () => {
              if (dropped.current.has(key) || !last.current.some((entry) => entry.key === key && entry.leaving)) return;
              dropped.current.add(key);
              redraw();
            }
          : null
      }
    >
      {element}
    </LeavingContext>
  ));
}

/** Inside a `Presence`: the call that drops this child once it has left, while it is leaving; null while it stays. */
export function useLeaving(): (() => void) | null {
  return use(LeavingContext);
}

/**
 * The fold, on the element that leaves: a grid of one row at its content's height (1fr), closing to none (0fr) while
 * it says `data-leaving`, on the theme's exit timing. Under reduced motion it keeps its room (the body only fades).
 */
export const LEAVE_FOLD = [
  'grid grid-cols-1 grid-rows-[1fr] transition-[grid-template-rows] motion-exit',
  'data-[leaving]:grid-rows-[0fr] motion-reduce:data-[leaving]:grid-rows-[1fr]',
].join(' ');

/**
 * The fold's one item round what leaves: it may shrink under its content (no minimum height), clipped only while it
 * leaves (so a ring at rest is never cut), fading out on the exit timing as the fold closes, and back in on the enter
 * timing when its leave is cancelled.
 */
export const LEAVE_BODY = [
  'min-h-0 transition-[opacity] motion-enter',
  'in-data-[leaving]:overflow-hidden in-data-[leaving]:opacity-0 in-data-[leaving]:motion-exit',
].join(' ');

/**
 * Calls `onLeft` once the fold on the element given to the returned ref has closed (its own and its body's transitions
 * ended), or at once where none runs; a leave cancelled before it ends calls nothing.
 */
export function useLeave<T extends HTMLElement>(leaving: boolean, onLeft: () => void) {
  const fold = useRef<T>(null);
  const left = useLatest(onLeft);
  useEffect(() => {
    if (!leaving) return;
    const box = fold.current;
    // reading the running transitions brings the page's style up to date, so the fold has started when they are read
    const running = [box, box?.firstElementChild].flatMap((node) => node?.getAnimations?.() ?? []);
    let live = true;
    const end = () => {
      if (live) left.current();
    };
    if (running.length === 0) end();
    else void Promise.allSettled(running.map((animation) => animation.finished)).then(end);
    return () => {
      live = false;
    };
  }, [leaving, left]);
  return fold;
}
