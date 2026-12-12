// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Ticker strip footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">308</span><h3>Ticker strip footer</h3><div class=\"tags\"><i>footer</i><i>ticker</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"ticker-strip-footer\" href=\"/r/ticker-strip-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><footer class=\"fmt-wrap\">\n  <div class=\"fmt-ticker\" aria-hidden=\"true\">\n    <span>Available for new work</span><span class=\"fmt-dot\">\u2014</span>\n    <span>Based anywhere</span><span class=\"fmt-dot\">\u2014</span>\n    <span>2026</span>\n  </div>\n  <div class=\"fmt-bottom\">\n    <span class=\"fmt-mark\">Studio</span>\n    <a class=\"fmt-link\" href=\"#0\">Say hello \u2197</a>\n  </div>\n</footer></div>\n        <p class=\"order\">Say: &quot;footer with a ticker strip&quot; \u2014 a clipped, oversized headline band above a plain nav row; static, not scrolling \u2014 the type carries the motion cue.</p>\n      </article>";

export function TickerStripFooter() {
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
        console.warn("[motion-menu] ticker-strip-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TickerStripFooter;
