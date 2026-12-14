import * as React from "react";

/**
 * Joins class names, skipping anything falsy and taking the truthy keys of an object.
 *
 *   cx('rr-btn', `rr-btn--${variant}`, { 'rr-btn--full': fullWidth })
 *
 * Deliberately not `clsx`: the whole behaviour is eight lines, and a component library that pulls a
 * dependency for it makes every consumer carry that dependency too.
 */
function cx(
  ...parts: Array<
    string | false | null | undefined | Record<string, boolean | undefined>
  >
): string {
  const out: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (typeof part === "string") {
      out.push(part);
    } else {
      for (const key of Object.keys(part)) {
        if (part[key]) out.push(key);
      }
    }
  }
  return out.join(" ");
}

export interface DisplayProps {
  /** Size step. 1 is the largest. */
  level?: 1 | 2 | 3;
  /** The element. `p` by default: display type is usually a line, not a document heading. */
  as?: keyof React.JSX.IntrinsicElements;
  /** Required when the line is not in the page's language - Korean display sets at 96%. */
  lang?: string;
  id?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * One line set in Redrob Rake Display.
 *
 * One per surface. The face has twenty opened glyphs of ninety-one and a 42px floor, so it is a
 * statement, not a heading style - it is never the wordmark and never a paragraph.
 *
 * `as` defaults to `p` rather than a heading tag deliberately: a display line is usually the same
 * sentence a heading nearby already carries, and two competing `h1`s is worse than none.
 */
export function Display(props: DisplayProps): React.ReactElement {
  const level = props.level === 3 ? 3 : props.level === 2 ? 2 : 1;
  const Tag = (props.as || "p") as string;

  return React.createElement(
    Tag,
    {
      className: cx("rr-rake", `rr-rake--${level}`, props.className),
      lang: props.lang,
      id: props.id,
    },
    props.children,
  );
}

export default Display;
