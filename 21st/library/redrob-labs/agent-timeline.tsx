/*
 * AgentTimeline
 * Adapted from redrob-ui (https://github.com/redrob-labs/redrob-ui)
 * src/components/AgentTimeline/AgentTimeline.tsx
 *
 * MIT License
 * Copyright (c) 2026 Janghoon Lee (Redrob) and contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Modifications in this package (beyond the delivery): none to behavior or
 * markup — ported as-is for use in this demo registry. Styling tokens (the
 * `rr-*` classes this component renders) are provided separately via
 * global.css, sourced from redrob-ui's src/styles/tokens.css and
 * src/styles/system.css under the same MIT license. "Redrob" and the Redrob
 * mark are trademarks of their respective owner and are not licensed here;
 * no trademark or brand asset is reproduced in this component or its demo.
 */
import * as React from "react";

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

export interface AgentTimelineStep {
  id?: string | number;
  label?: React.ReactNode;
  /** A time or a count, beside the label. */
  meta?: React.ReactNode;
  /** One line more about this step. */
  detail?: React.ReactNode;
  state?: "done" | "active" | "todo" | "error";
  children?: React.ReactNode;
}

export interface AgentTimelineProps {
  steps?: AgentTimelineStep[];
  label?: string;
  className?: string;
}

/**
 * What the agent is doing, in order, as it happens.
 *
 * An ordered list, so the sequence survives with the stylesheet off and is announced as a sequence. The step in
 * progress carries `aria-current="step"`, which is what tells a screen reader where the run has got to rather
 * than leaving it to the dot's colour.
 */
export function AgentTimeline(props: AgentTimelineProps): React.ReactElement {
  const steps = props.steps || [];

  return React.createElement(
    "div",
    { className: cx("rr-timeline", props.className) },
    React.createElement(
      "ol",
      {
        className: "rr-timeline__list",
        "aria-label": props.label || "Agent steps",
      },
      steps.map((step, i) => {
        const state = step.state || "todo";
        return React.createElement(
          "li",
          {
            key: step.id || i,
            className: `rr-timeline__step rr-timeline__step--${state}`,
            "aria-current": state === "active" ? "step" : undefined,
          },
          [
            React.createElement(
              "span",
              {
                className: "rr-timeline__rail",
                key: "r",
                "aria-hidden": "true",
              },
              [
                React.createElement("span", {
                  className: "rr-timeline__dot",
                  key: "d",
                }),
                i < steps.length - 1
                  ? React.createElement("span", {
                      className: "rr-timeline__line",
                      key: "l",
                    })
                  : null,
              ],
            ),
            React.createElement(
              "div",
              { className: "rr-timeline__body", key: "b" },
              [
                React.createElement(
                  "span",
                  { className: "rr-timeline__label", key: "l" },
                  [
                    step.label,
                    step.meta
                      ? React.createElement(
                          "span",
                          {
                            className: "rr-timeline__meta",
                            key: "m",
                            style: { marginLeft: "8px", fontWeight: 400 },
                          },
                          step.meta,
                        )
                      : null,
                  ],
                ),
                step.detail
                  ? React.createElement(
                      "span",
                      { className: "rr-timeline__detail", key: "d" },
                      step.detail,
                    )
                  : null,
                step.children
                  ? React.createElement(
                      "div",
                      { key: "c", style: { marginTop: "4px" } },
                      step.children,
                    )
                  : null,
              ],
            ),
          ],
        );
      }),
    ),
  );
}

export default AgentTimeline;
