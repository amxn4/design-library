"use client";

// Ported to React from the Starbase "sb-qr-code" web component by zweiundeins
// (https://github.com/zweiundeins/starbase, components/qr-code/qr-code.js).
// Encoding by "uqr" (MIT) - https://github.com/unjs/uqr
//
// MIT License
//
// Copyright (c) 2026 zwei und eins gmbh and starbase contributors
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import * as React from "react";
import { encode } from "uqr";

export type QrCodeEcc = "L" | "M" | "Q" | "H";

export interface QrCodeProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "color"
> {
  /** Text or URL to encode. */
  value?: string;
  /** Error correction: L 7%, M 15%, Q 25%, H 30% of the code can be damaged or covered. */
  ecc?: QrCodeEcc;
  /** Quiet zone around the code, in modules (the standard asks for 4; 2 scans fine on a plain background). */
  border?: number;
  /** Colour the three corner squares with --sb-qr-accent (default: the brand colour, darkened where it is too light to scan). */
  accent?: boolean;
  /** Accessible name (default: "QR code: " and the value). */
  label?: string;
  /** Replaces the "Too much data for a QR code" message, e.g. to translate it (the `error` slot in the original). */
  errorSlot?: React.ReactNode;
}

interface UqrResult {
  size: number;
  data: boolean[][];
  types: number[][];
}

// paths draws the dark modules as horizontal runs: [modules, corners]. With
// accent, the finder squares (uqr type 2, "Position") go to the second path.
function paths({ data, types }: UqrResult, accent?: boolean) {
  const d = ["", ""];
  data.forEach((row, y) => {
    for (let x = 0, s: number, k: number; x < row.length;) {
      if (!row[x]) {
        x++;
        continue;
      }
      k = +(accent && types[y][x] == 2);
      for (s = x; row[x] && +(accent && types[y][x] == 2) == k;) x++;
      d[k] += `M${s} ${y}h${x - s}v1h-${x - s}z`;
    }
  });
  return d;
}

// Draws a QR code as a crisp SVG: every module is a pixel. The code stays dark
// on white whatever the theme, since some scanners can't read inverted codes.
// With `accent`, the corner squares take the brand colour, darkened where it
// is too light to scan (the accent keeps the brand's hue at 50% lightness or
// less: finder squares in a light brand colour don't scan).
export default function QrCode({
  value = "",
  ecc = "M",
  border = 2,
  accent = false,
  label,
  errorSlot,
  style,
  className,
  ...props
}: QrCodeProps) {
  const clampedBorder = Math.min(8, Math.max(0, Math.round(border)));

  const { n, mods, eyes, error, name } = React.useMemo(() => {
    let qr: UqrResult = { size: 0, data: [], types: [] };
    let error = false;
    if (value) {
      try {
        qr = encode((value as any).toWellFormed?.() ?? value, {
          ecc,
          border: clampedBorder,
        }) as unknown as UqrResult;
      } catch {
        error = true;
      }
    }
    const [mods, eyes] = paths(qr, accent);
    return {
      n: qr.size,
      mods,
      eyes,
      error,
      name: label || "QR code" + (value ? ": " + value : ""),
    };
  }, [value, ecc, clampedBorder, accent, label]);

  return (
    <div
      className={className}
      style={{
        display: "inline-block",
        width: "10rem",
        aspectRatio: 1,
        lineHeight: 0,
        ...style,
      }}
      {...props}
    >
      {n > 0 && (
        <svg
          role="img"
          aria-label={name}
          shapeRendering="crispEdges"
          viewBox={`0 0 ${n} ${n}`}
          style={{ width: "100%", height: "100%" }}
        >
          <rect
            width="100%"
            height="100%"
            fill="var(--sb-qr-background, #FFFFFF)"
          />
          <path d={mods} fill="var(--sb-qr-color, #0B1224)" />
          <path
            d={eyes}
            fill="var(--sb-qr-accent, oklch(from var(--sb-brand, #8C6BFF) min(l, .5) c h))"
          />
        </svg>
      )}
      {error && (
        <div
          role="alert"
          style={{
            display: "grid",
            placeItems: "center",
            width: "100%",
            height: "100%",
            padding: "0.5rem",
            boxSizing: "border-box",
            background: "var(--sb-qr-background, #FFFFFF)",
            color: "#A52A3A",
            fontSize: "0.75rem",
            lineHeight: 1.3,
            textAlign: "center",
          }}
        >
          {errorSlot ?? "Too much data for a QR code"}
        </div>
      )}
    </div>
  );
}
