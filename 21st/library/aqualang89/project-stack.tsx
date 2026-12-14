"use client";

/**
 * Project Stack
 *
 * React port of the original dependency-free Web Component "project-stack"
 * from the "shipnotes-components" collection.
 *
 * Original source:
 * https://github.com/aqualang89/shipnotes-components
 * (components/project-stack/project-stack.js)
 *
 * Original author: aqualang89
 * License: MIT
 *
 * MIT License
 *
 * Copyright (c) aqualang89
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
 * This port translates the original Custom Element (Shadow DOM + vanilla JS)
 * into an equivalent React component: same markup structure, class names,
 * copy, card-stack depth/transform logic, keyboard navigation (ArrowLeft/
 * ArrowRight/Home/End) and public "items" option (title/tag/description/href/
 * accent per project), using React state instead of a custom element's
 * internal `select()` method.
 */

import * as React from "react";

export interface ProjectStackItem {
  title: string;
  tag: string;
  description: string;
  href: string;
  accent?: string;
}

export interface ProjectStackProps {
  items?: ProjectStackItem[];
  className?: string;
}

const DEFAULT_ITEMS: ProjectStackItem[] = [
  {
    title: "Orbit",
    tag: "BRAND & WEB",
    description: "A home for your next big idea.",
    href: "https://example.com/#orbit",
  },
  {
    title: "Forma",
    tag: "DESIGN SYSTEM",
    description: "A small system for making things feel consistent.",
    href: "https://example.com/#forma",
  },
  {
    title: "Echo",
    tag: "DIGITAL PRODUCT",
    description: "A quieter place for your favourite sounds.",
    href: "https://example.com/#echo",
  },
];

function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      aria-hidden="true"
    >
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}

function safeHref(href: string): string {
  try {
    const u = new URL(href);
    return ["https:", "http:"].includes(u.protocol)
      ? u.href
      : "https://example.com";
  } catch (_e) {
    return "https://example.com";
  }
}

function accentStyle(accent?: string): React.CSSProperties | undefined {
  const ac = String(accent || "");
  if (/^#[0-9a-f]{6}$/i.test(ac)) {
    return {
      "--accent": ac,
      "--deep": `color-mix(in srgb, ${ac} 45%, #000)`,
      "--haze": `${ac}24`,
    } as React.CSSProperties;
  }
  return undefined;
}

export default function ProjectStack({ items, className }: ProjectStackProps) {
  const id = React.useId();
  const data =
    Array.isArray(items) && items.length === 3 ? items : DEFAULT_ITEMS;
  const [active, setActive] = React.useState(0);

  const select = (index: number) => setActive(index);

  const onTabsKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next = active;
    if (e.key === "ArrowRight") next = (active + 1) % 3;
    else if (e.key === "ArrowLeft") next = (active + 2) % 3;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 2;
    else return;
    e.preventDefault();
    select(next);
    const tabs = e.currentTarget.querySelectorAll<HTMLButtonElement>(".tab");
    tabs[next]?.focus();
  };

  return (
    <div className={`project-stack${className ? ` ${className}` : ""}`}>
      <div className="deck">
        {data.map((item, i) => {
          const depth = (i - active + 3) % 3;
          const title = item.title || "Project";
          const tag = item.tag || "PROJECT";
          const description = item.description || "";
          const href = safeHref(item.href);
          const artClass = i === 1 ? "art-lines" : i === 2 ? "art-wave" : "";
          const transform =
            depth === 0
              ? "translate(0,0) rotate(0deg) scale(1)"
              : `translate(${depth === 1 ? -17 : 19}px,${depth === 1 ? -22 : -39}px) rotate(${depth === 1 ? -6 : 7}deg) scale(${depth === 1 ? 0.95 : 0.89})`;
          return (
            <section
              key={i}
              id={`${id}-project-${i}`}
              className="card"
              role="tabpanel"
              aria-labelledby={`${id}-tab-${i}`}
              aria-hidden={depth !== 0}
              {...({ inert: depth !== 0 ? true : undefined } as Record<
                string,
                unknown
              >)}
              style={{
                ...accentStyle(item.accent),
                zIndex: 3 - depth,
                transform,
                filter: depth ? "brightness(.64)" : "brightness(1)",
              }}
            >
              <div className="face">
                <div className="head">
                  <span>SELECTED WORK</span>
                  <span className="tag">{tag}</span>
                </div>
                <div className={`art ${artClass}`}>
                  <i className="orbit back" />
                  <i className="orb" />
                  <i className="orbit" />
                </div>
                <h2 className="label">{title}</h2>
                <p className="description">{description}</p>
                <div className="bottom">
                  <a
                    className="visit"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View project <Arrow />
                  </a>
                  <span className="number">0{i + 1} / 03</span>
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <div
        className="tabs"
        role="tablist"
        aria-label="Projects"
        onKeyDown={onTabsKeyDown}
      >
        {data.map((item, i) => (
          <button
            key={i}
            type="button"
            className="tab"
            id={`${id}-tab-${i}`}
            role="tab"
            aria-controls={`${id}-project-${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
          >
            <b>0{i + 1}</b>
            <span>{item.title || "Project"}</span>
          </button>
        ))}
      </div>
      <div className="help">PICK A PROJECT. TAKE A LOOK.</div>
    </div>
  );
}
