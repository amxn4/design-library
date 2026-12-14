"use client";

/*
 * MIT License
 *
 * Copyright (c) 2026 zwei und eins gmbh and starbase contributors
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
 * Ported to React from Starbase's <sb-odometer> (components/odometer/odometer.js,
 * https://github.com/zweiundeins/starbase), a Datastar "Rocket" web component by
 * zwei und eins gmbh and starbase contributors. That component, in turn, was
 * ported from Libretto's <odo-meter>. This file keeps the same public options,
 * class names, CSS custom properties and animation behaviour; only the
 * mechanics of "how it renders" changed, from a Rocket/web-component render
 * callback to a React function component.
 */

import * as React from "react";

// A mechanical odometer: each digit is a stacked 0-9 strip, positioned by a
// transform, so a change rolls the wheels instead of swapping the text.
//
// Each wheel is three turns of 0-9 stacked, resting on the middle one. A wheel
// that passes 9 -> 0 while the number grows rolls on into the turn below and
// one passing 0 -> 9 while it shrinks rolls back into the turn above, the way a
// real odometer turns over, instead of spinning back through every digit.
// Before the next change, a wheel sent into an outer turn moves a whole turn
// back towards the middle one, which looks identical, so it always has room to
// roll either way.
const CELLS = Array.from({ length: 30 }, (_, i) => i % 10);
const REST = 10; // the middle turn
const isDigit = (c: string) => c >= "0" && c <= "9";
const offset = (pos: number) => `translateY(${(pos * -100) / CELLS.length}%)`;

// With `drum`, each wheel is a cylinder instead: its ten digits sit on faces
// 36deg apart, and rolling turns the cylinder, so a digit foreshortens as it
// turns toward the top or bottom like print on a real wheel. The angle only
// ever accumulates (+36deg a digit going up, -36deg going down), which makes
// turning over the top natural and needs none of the strip's outer turns.
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const STEP = 36; // degrees per digit
const mod10 = (n: number) => ((n % 10) + 10) % 10;

// The shape key: the same length and the same digit/static layout means a roll
// is valid. The statics (signs, separators, the decimal mark) stay as they
// are.
const shapeKey = (s: string) => "odo" + s.replace(/\d/g, "d");

// A tag Intl would throw on falls back to the default locale (en_US reads as en-US).
const toLocale = (tag?: string) => {
  try {
    return Intl.getCanonicalLocales(tag?.replace(/_/g, "-") || [])[0];
  } catch {
    return undefined;
  }
};

function formatValue(
  value: number,
  decimals: number,
  grouping: boolean,
  lang?: string,
) {
  // The nearest lang, else the page's, then the browser's.
  let tag = lang;
  if (!tag && typeof document !== "undefined")
    tag = document.documentElement.lang || undefined;
  const locale = toLocale(
    tag || (typeof navigator !== "undefined" ? navigator.language : "en-US"),
  );
  // Latin digits always: a locale's own numerals would not be 0-9 strips.
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouping,
    numberingSystem: "latn",
  }).format(value);
}

export interface OdometerProps {
  /** The number to show. Change it and the digits roll to the new value. */
  value: number;
  /** Fixed digits after the decimal mark, so a whole-number step still shows ".0" and the layout does not jump. */
  decimals?: number;
  /** Group thousands the way the locale does (221'180, 221,180, 221 180). Default true. */
  grouping?: boolean;
  /** Locale for the separators (default: the page's lang, then the browser's). */
  lang?: string;
  /** Draw each wheel as a 3D drum: digits curve away above and below, and foreshorten as they roll. */
  drum?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

type WheelState = {
  shape: string;
  text: string;
  value: number;
  pos: number[];
  turn: number[];
};

export default function Odometer({
  value,
  decimals = 0,
  grouping = true,
  lang,
  drum = false,
  className,
  style,
}: OdometerProps) {
  const text = formatValue(value, decimals, grouping, lang);
  const shape = shapeKey(text) + (drum ? "-drum" : "");
  const digits = React.useMemo(
    () => [...text].filter(isDigit).map(Number),
    [text],
  );

  const [state, setState] = React.useState<WheelState>(() => {
    const pos: number[] = [];
    const turn: number[] = [];
    digits.forEach((d, i) => {
      turn[i] = d;
      pos[i] = REST + mod10(d);
    });
    return { shape, text, value, pos, turn };
  });

  const stripRefs = React.useRef<Array<HTMLSpanElement | null>>([]);

  // Per render: the last committed shape/value, read before this update is
  // applied, so a roll only reads them for the same shape (the same wheels).
  React.useLayoutEffect(() => {
    if (state.shape === shape && state.text === text) return;

    const same = state.shape === shape;
    // The wheels show the magnitude, and the same shape has the same sign:
    // below zero, they turn back as the number climbs.
    const up = same && Math.abs(value) > Math.abs(state.value);
    const down = same && Math.abs(value) < Math.abs(state.value);

    if (same && !drum) {
      // Settle wheels sent into an outer turn a whole turn back, from where
      // they are now: the same digit, so nothing visibly moves and a roll
      // still in flight carries on, but the roll that follows counts from
      // the middle turn and can turn over in either direction.
      stripRefs.current.forEach((strip, i) => {
        if (!strip) return;
        const shift = state.pos[i] - REST - (state.pos[i] % 10);
        if (!shift) return;
        // Where it is now, from matrix(1, 0, 0, 1, 0, y) in px. Not rendered, the
        // transform is none (or not a matrix): NaN, and the write is ignored.
        const parts = getComputedStyle(strip).transform.split(",");
        const at =
          (parseFloat(parts[5] ?? "NaN") * -CELLS.length) / strip.offsetHeight;
        if (Number.isNaN(at)) return;
        strip.style.transition = "none";
        strip.style.transform = offset(Math.min(Math.max(at - shift, 0), 29));
        void strip.offsetHeight;
        strip.style.transition = "";
      });
    }

    // Each wheel steps from the digit it shows, forward to the new one when the
    // number grows and back when it shrinks, however many digits away (neither:
    // the same value, so the same digits). The drum turn only accumulates; the
    // strip steps from the middle turn, so 9 -> 0 going up rolls on over the top
    // into the turn below, and 0 -> 9 going down back under into the turn above.
    const pos: number[] = [];
    const turn: number[] = [];
    digits.forEach((d, i) => {
      const t = same ? state.turn[i] : d;
      const step = up ? mod10(d - t) : down ? -mod10(t - d) : 0;
      turn[i] = t + step;
      pos[i] = REST + mod10(t) + step;
    });
    setState({ shape, text, value, pos, turn });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, text, value, drum]);

  // Assistive tech gets the formatted value once; each strip holds all its
  // digits, so the strips are hidden from it.
  let n = 0;
  const renderChar = (ch: string, idx: number) => {
    if (!isDigit(ch)) {
      return (
        <span className="static" key={`c${idx}`}>
          <span>{ch}</span>
        </span>
      );
    }
    const i = n++;
    if (drum) {
      const t = state.turn[i] ?? 0;
      return (
        <span className="drum" key={`c${idx}`}>
          <span
            className="cyl"
            style={{
              transform: `translateZ(calc(-1 * var(--_r))) rotateX(${t * STEP}deg)`,
            }}
          >
            {DIGITS.map((d) => (
              <span
                key={d}
                className="face"
                style={{
                  transform: `rotateX(${-d * STEP}deg) translateZ(var(--_r))`,
                }}
              >
                <span>{d}</span>
              </span>
            ))}
          </span>
        </span>
      );
    }
    const p = state.pos[i] ?? REST;
    return (
      <span className="col" key={`c${idx}`}>
        <span
          ref={(el) => {
            stripRefs.current[i] = el;
          }}
          className="strip"
          style={{ transform: offset(p) }}
        >
          {CELLS.map((d, ci) => (
            <span key={ci}>{d}</span>
          ))}
        </span>
      </span>
    );
  };

  return (
    <span
      className={["sb-odometer", className].filter(Boolean).join(" ")}
      style={style}
    >
      <span className="sr">{text}</span>
      <span className={`odo${drum ? " d" : ""}`} aria-hidden="true" key={shape}>
        {[...text].map((ch, idx) => renderChar(ch, idx))}
      </span>
    </span>
  );
}
