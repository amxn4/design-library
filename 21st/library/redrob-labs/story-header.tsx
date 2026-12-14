import * as React from "react";

/**
 * Joins class names, skipping anything falsy and taking the truthy keys of an object.
 *
 *   cx('rr-btn', `rr-btn--${variant}`, { 'rr-btn--full': fullWidth })
 *
 * Deliberately not `clsx`: the whole behaviour is eight lines, and a component library that pulls a
 * dependency for it makes every consumer carry that dependency too.
 *
 * (Inlined here from the library's internal `src/internal/cx.ts`, which every component shares.)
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

export interface StoryFact {
  label?: React.ReactNode;
  value?: React.ReactNode;
  /** What this figure is measured over. */
  period?: React.ReactNode;
}

export interface StoryHeaderProps {
  customer?: React.ReactNode;
  sector?: React.ReactNode;
  logo?: React.ReactNode;
  /** The story's claim, as the page's `h1`. */
  claim?: React.ReactNode;
  /** The lead fact first - it takes the display cut. */
  facts?: StoryFact[];
  className?: string;
}

/**
 * The top of a customer story: who it is about, the claim, and the figures behind it.
 *
 * The FIRST fact takes the display cut and nothing else does. That is one line per surface, set once, and at 52px it
 * clears the face's 42px floor with room. The figures 0 4 6 8 9 are among the glyphs the cut opens, so the number
 * the story is about carries the mark - the rest stay in Pretendard.
 *
 * A real `dl`, so each figure keeps its label structurally rather than by proximity.
 */
export function StoryHeader(props: StoryHeaderProps): React.ReactElement {
  const facts = props.facts || [];

  return React.createElement(
    "header",
    { className: cx("rr-storyhead", props.className) },
    [
      React.createElement("div", { className: "rr-storyhead__who", key: "w" }, [
        props.logo
          ? React.createElement(
              "span",
              { className: "rr-storyhead__logo", key: "l" },
              props.logo,
            )
          : null,
        React.createElement(
          "span",
          { className: "rr-storyhead__customer", key: "c" },
          props.customer,
        ),
        props.sector
          ? React.createElement(
              "span",
              { className: "rr-storyhead__sector", key: "s" },
              props.sector,
            )
          : null,
      ]),
      React.createElement(
        "h1",
        { className: "rr-storyhead__claim", key: "h" },
        props.claim,
      ),
      facts.length
        ? React.createElement(
            "dl",
            { className: "rr-storyhead__facts", key: "f" },
            facts.map((f, i) =>
              React.createElement(
                "div",
                { key: i, className: "rr-storyhead__fact" },
                [
                  React.createElement("dt", { key: "l" }, f.label),
                  React.createElement("dd", { key: "v" }, [
                    React.createElement(
                      "span",
                      {
                        className: cx(
                          "rr-storyhead__value",
                          i === 0 && "rr-rake",
                        ),
                        key: "v",
                      },
                      f.value,
                    ),
                    f.period
                      ? React.createElement(
                          "span",
                          { className: "rr-storyhead__period", key: "p" },
                          f.period,
                        )
                      : null,
                  ]),
                ],
              ),
            ),
          )
        : null,
    ],
  );
}

export default StoryHeader;
