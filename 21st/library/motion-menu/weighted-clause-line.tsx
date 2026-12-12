// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Weighted clause line — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">497</span><h3>Weighted clause line</h3><div class=\"tags\"><i>type</i><i>editorial</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"weighted-clause-line\" href=\"/r/weighted-clause-line.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><p class=\"twc-line\"><span class=\"twc-light\">Most of what we do is invisible \u2014</span> <span class=\"twc-heavy\">this is the part that isn't.</span></p></div>\n        <p class=\"order\">Say: &quot;weight one clause, not the size&quot; \u2014 a single sentence where the emphasis clause jumps in font-weight, not size, so the page stays quiet.</p>\n      </article>";

export function WeightedClauseLine() {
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
        console.warn("[motion-menu] weighted-clause-line failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WeightedClauseLine;
