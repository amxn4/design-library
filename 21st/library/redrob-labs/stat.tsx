/*
 * Stat — adapted from redrob-labs/redrob-ui (src/components/Stat/Stat.tsx).
 * Original author: Janghoon Lee (Redrob) and contributors.
 * License: MIT.
 *
 *   MIT License
 *   Copyright (c) 2026 Janghoon Lee (Redrob) and contributors
 *
 *   Permission is hereby granted, free of charge, to any person obtaining a
 *   copy of this software and associated documentation files (the
 *   "Software"), to deal in the Software without restriction, including
 *   without limitation the rights to use, copy, modify, merge, publish,
 *   distribute, sublicense, and/or sell copies of the Software, and to
 *   permit persons to whom the Software is furnished to do so, subject to
 *   the following conditions:
 *
 *   The above copyright notice and this permission notice shall be included
 *   in all copies or substantial portions of the Software.
 *
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
 *   OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 *   MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
 *   IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
 *   CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 *   TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
 *   SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * Modifications from upstream (prominently noted, per the MIT notice
 * requirement to flag changes though not strictly required by MIT itself):
 *  - `cx` (internal/cx.ts) and `sparkPath` (internal/mark.ts) are inlined
 *    directly below instead of imported, since this package ships the
 *    single component file rather than the whole library tree. Both are
 *    reproduced verbatim from upstream, unmodified in behavior.
 *  - Presentation CSS (.rr-stat*, design tokens) lives in this package's
 *    global.css, trimmed from upstream's src/styles/tokens.css + system.css
 *    to only the tokens/rules this component actually uses.
 *  - No upstream brand imagery, logos, or proprietary assets are included;
 *    the demo below uses synthetic placeholder data only.
 */
import * as React from "react";

/**
 * Joins class names, skipping anything falsy and taking the truthy keys of an object.
 * Flattened in from the library's internal/cx.ts (an 8-line leaf helper with no deps of its own).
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

/**
 * An SVG path through a series, scaled to the box. Butt caps and miter joins, like every chart mark.
 * Flattened in from the library's internal/mark.ts (sparkPath is the only export this component uses).
 */
function sparkPath(values: number[], w: number, hgt: number): string {
  const min = Math.min.apply(null, values);
  const max = Math.max.apply(null, values);
  const span = max - min || 1;
  const stepX = values.length > 1 ? w / (values.length - 1) : 0;
  return values
    .map((v, i) => {
      const x = i * stepX;
      const y = hgt - ((v - min) / span) * hgt;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export interface StatProps {
  label?: React.ReactNode;
  value?: React.ReactNode;
  /** The change, as a number. Its sign decides the direction. */
  delta?: number;
  /** Unit after the delta. `%` by default. */
  deltaSuffix?: string;
  /** `false` when down is the good direction - cost, latency, churn. */
  upIsGood?: boolean;
  /** What the delta is measured against: "vs last month". */
  period?: React.ReactNode;
  /** A short series drawn beside the figure. Needs at least two points. */
  trend?: number[];
  wash?: boolean | "brand";
  className?: string;
}

/**
 * One number that matters, with what it is and which way it moved.
 *
 * `upIsGood={false}` exists because up is not always good. Cost, latency and churn going up is bad news, and
 * a component that always paints a rise green tells that story backwards.
 *
 * The direction is carried by an arrow as well as the colour, so it survives for a reader who cannot
 * separate the green from the red.
 */
export function Stat(props: StatProps): React.ReactElement {
  const trend = props.trend;
  const dir =
    props.delta == null
      ? null
      : props.delta > 0
        ? "up"
        : props.delta < 0
          ? "down"
          : "flat";
  const good = props.upIsGood === false ? dir === "down" : dir === "up";
  const deltaClass =
    dir === "flat"
      ? "rr-stat__delta--flat"
      : good
        ? "rr-stat__delta--good"
        : "rr-stat__delta--bad";

  let spark: React.ReactNode = null;
  if (trend && trend.length > 1) {
    const w = 120;
    const hgt = 32;
    const pad = 3;
    const d = sparkPath(trend, w - pad * 2, hgt - pad * 2);
    const minV = Math.min.apply(null, trend);
    const maxV = Math.max.apply(null, trend);
    const lastY =
      hgt -
      pad -
      ((trend[trend.length - 1] - minV) / (maxV - minV || 1)) * (hgt - pad * 2);
    spark = React.createElement(
      "svg",
      {
        // Sits in a children array beside the delta and the period, so it carries its own key.
        key: "spark",
        className: "rr-stat__spark",
        width: w,
        height: hgt,
        viewBox: `0 0 ${w} ${hgt}`,
        "aria-hidden": "true",
        focusable: "false",
      },
      [
        React.createElement("path", {
          key: "p",
          d,
          transform: `translate(${pad},${pad})`,
          fill: "none",
          strokeWidth: 2,
          strokeLinecap: "butt",
          strokeLinejoin: "miter",
          className: "rr-stat__spark-line",
        }),
        React.createElement("circle", {
          key: "c",
          cx: w - pad,
          cy: lastY,
          r: 4,
          className: "rr-stat__spark-dot",
        }),
      ],
    );
  }

  return React.createElement(
    "div",
    {
      className: cx(
        "rr-stat",
        props.wash && "rr-wash rr-grain",
        props.wash === "brand" && "rr-wash--brand",
        props.className,
      ),
    },
    [
      React.createElement(
        "span",
        { className: "rr-stat__label", key: "l" },
        props.label,
      ),
      React.createElement(
        "span",
        { className: "rr-stat__value", key: "v" },
        props.value,
      ),
      React.createElement("div", { className: "rr-stat__foot", key: "f" }, [
        dir
          ? React.createElement(
              "span",
              { className: cx("rr-stat__delta", deltaClass), key: "d" },
              [
                React.createElement(
                  "span",
                  {
                    className: "rr-stat__arrow",
                    key: "a",
                    "aria-hidden": "true",
                  },
                  dir === "up" ? "↑" : dir === "down" ? "↓" : "→",
                ),
                React.createElement(
                  "span",
                  { key: "t" },
                  `${(props.delta as number) > 0 ? "+" : ""}${props.delta}${props.deltaSuffix || "%"}`,
                ),
                props.period
                  ? React.createElement(
                      "span",
                      { className: "rr-stat__period", key: "p" },
                      props.period,
                    )
                  : null,
              ],
            )
          : props.period
            ? React.createElement(
                "span",
                { className: "rr-stat__period", key: "p" },
                props.period,
              )
            : null,
        spark,
      ]),
    ],
  );
}

export default Stat;
