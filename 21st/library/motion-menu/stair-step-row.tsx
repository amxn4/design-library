// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Stair-step row — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">570</span><h3>Stair-step row</h3><div class=\"tags\"><i>gallery</i><i>layout</i><i>rhythm</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stair-step-row\" href=\"/r/stair-step-row.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gsr-row\">\n  <figure class=\"gsr-f gsr-1\"></figure><figure class=\"gsr-f gsr-2\"></figure>\n  <figure class=\"gsr-f gsr-3\"></figure><figure class=\"gsr-f gsr-4\"></figure>\n</div></div>\n        <p class=\"order\">Say: &quot;step them down like stairs&quot; \u2014 four frames in a plain flex row, each one sitting a little lower than the last. No overlap, no rotation.</p>\n      </article>";

export function StairStepRow() {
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
        console.warn("[motion-menu] stair-step-row failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StairStepRow;
