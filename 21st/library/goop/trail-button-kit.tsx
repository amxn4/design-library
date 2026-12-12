// What the theme's buttons share, written once so a page that draws several carries it once: their bare words held in
// one span that cuts them (Button, IconButton, MenuButton, ToggleButton, ToggleGroup's toggles), the cut words' title
// (Button, IconButton, MenuButton, ToggleButton), and a busy button's rest look and stopped presses (Button,
// IconButton). Each keeps its own classes (the words' span, the busy look) and hands them in. No state and no hook: the
// module needs no client line.
import { Children, type ComponentProps, isValidElement, type ReactNode } from 'react';
import { cutUnderAPixel } from '@/lib/goop/trail/cut-title';

/**
 * Bare words (a run of strings, numbers and line breaks among the children) held in one span of the button's `words`
 * classes that cuts them, a break in them hidden (one line, always); the rest as given. `slot` names the span
 * (`data-slot`) for a part that finds its words by it: a toggle group's toggle, its label. Each name is written out
 * whole on its span, as every slot of the theme is, so a reader of the source finds it.
 */
export function withWords(children: ReactNode, words: string, slot?: 'toggle-group-label'): ReactNode {
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const close = () => {
    if (run.some((word) => (typeof word === 'string' || typeof word === 'number') && String(word).trim() !== ''))
      out.push(
        slot === 'toggle-group-label' ? (
          <span key={`words-${out.length}`} data-slot="toggle-group-label" className={words}>
            {run}
          </span>
        ) : (
          <span key={`words-${out.length}`} className={words}>
            {run}
          </span>
        ),
      );
    else out.push(...run);
    run = [];
  };
  for (const child of Children.toArray(children)) {
    if (typeof child === 'string' || typeof child === 'number' || (isValidElement(child) && child.type === 'br'))
      run.push(child);
    else {
      close();
      out.push(child);
    }
  }
  close();
  return out;
}

/** The buttons whose title is the cut words' own (a caller's own title is never touched). */
const cutTitles = new WeakSet<Element>();

/**
 * While a button's words are cut, their whole text is its `title`; set as the pointer comes (where a title shows),
 * taken off once they fit. The words stay in the DOM whole, so its accessible name is never cut. The words are found
 * inside the button (any element cut with an ellipsis), so it serves a button whose words are its own span or a label
 * part; one part's own words, or a named cutter, take lib/cut-title.ts. Words cut by under a pixel, which the rounded
 * widths read as whole while the browser draws their ellipsis, are read as lib/cut-title.ts reads them.
 */
export function titleWhenWordsCut(control: HTMLElement) {
  if (control.hasAttribute('title') && !cutTitles.has(control)) return;
  const cut = Array.from(control.querySelectorAll('*')).find(
    (element) =>
      (element.scrollWidth > element.clientWidth && getComputedStyle(element).textOverflow === 'ellipsis') ||
      cutUnderAPixel(element),
  );
  if (cut) {
    control.setAttribute('title', cut.textContent ?? '');
    cutTitles.add(control);
  } else if (cutTitles.delete(control)) control.removeAttribute('title');
}

type Handlers = Pick<ComponentProps<'button'>, 'onPointerEnter' | 'onClick' | 'onKeyDown'>;

/**
 * The button's own handlers, each running before the caller's: the pointer's arrival titles cut words; while `loading`
 * a press (the pointer's, a key's, a form's Enter) is stopped before the caller's handler and before a submit button
 * submits, and Enter and Space are stopped at the key too, so the button shows no keyboard press.
 */
export function buttonHandlers(loading: boolean, { onPointerEnter, onClick, onKeyDown }: Handlers): Handlers {
  return {
    onPointerEnter: (event) => {
      titleWhenWordsCut(event.currentTarget);
      onPointerEnter?.(event);
    },
    onClick: (event) => {
      if (loading) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    },
    onKeyDown: (event) => {
      if (loading && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
      onKeyDown?.(event);
    },
  };
}

/** A busy button's marks: busy, and taking no press, for a reader and for a caller's styles (`data-loading`). */
export const BUSY_MARKS = { 'aria-busy': true, 'aria-disabled': true, 'data-loading': '' } as const;

/**
 * Every class word that answers the pointer's hover or press (the caller's too), taken out of a busy button's classes,
 * so its fill, ring and words hold their rest look under the pointer and under a press.
 */
const PRESS_WORD = /(^|:)(hover|active):/;
export const atRest = (classes: string) =>
  classes
    .split(' ')
    .filter((word) => !PRESS_WORD.test(word))
    .join(' ');
