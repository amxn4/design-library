// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Span-cell grid — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">468</span><h3>Span-cell grid</h3><div class=\"tags\"><i>gallery</i><i>grid</i><i>layout</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"span-cell-grid\" href=\"/r/span-cell-grid.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gsc-grid\">\n  <figure class=\"gsc-c gsc-1\"></figure>\n  <figure class=\"gsc-c gsc-2 gsc-span\"></figure>\n  <figure class=\"gsc-c gsc-3\"></figure>\n  <figure class=\"gsc-c gsc-4\"></figure>\n</div></div>\n        <p class=\"order\">Say: &quot;let one cell span two columns&quot; \u2014 a three-column grid where a single frame breaks the rhythm on purpose.</p>\n      </article>";

export function SpanCellGrid() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const $ = (s: string) => host.querySelector(s) as HTMLElement | null;
    let disposed = false;
    const cleanup: Array<() => void> = [];

    (async () => {
      if (disposed) return;
      try {

      } catch (err: any) {
        console.warn("[motion-menu] span-cell-grid failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpanCellGrid;
