// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Split editorial hero — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">350</span><h3>Split editorial hero</h3><div class=\"tags\"><i>hero</i><i>editorial</i><i>split</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"split-editorial-hero\" href=\"/r/split-editorial-hero.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"hse-wrap\">\n  <h3 class=\"hse-title\">Design,<br>engineered<br>for scale.</h3>\n  <div class=\"hse-meta\">\n    <span class=\"hse-rule\" aria-hidden=\"true\"></span>\n    <dl class=\"hse-list\">\n      <div class=\"hse-row\"><dt class=\"hse-k\">Field</dt><dd class=\"hse-v\">Product design</dd></div>\n      <div class=\"hse-row\"><dt class=\"hse-k\">Based</dt><dd class=\"hse-v\">Remote</dd></div>\n      <div class=\"hse-row\"><dt class=\"hse-k\">Status</dt><dd class=\"hse-v\">Open for work</dd></div>\n    </dl>\n  </div>\n</section></div>\n        <p class=\"order\">Say: &quot;give me a split editorial hero&quot; \u2014 oversized type on one side, a hairline rule and meta list on the other; reach for it when the headline should read like a magazine opener, not a landing page.</p>\n      </article>";

export function SplitEditorialHero() {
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
        console.warn("[motion-menu] split-editorial-hero failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplitEditorialHero;
