// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Split CTA — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">303</span><h3>Split CTA</h3><div class=\"tags\"><i>cta</i><i>split</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"split-cta-2\" href=\"/r/split-cta-2.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"csca-wrap\">\n  <div class=\"csca-copy\">\n    <h3 class=\"csca-h\">Have a brief?</h3>\n    <p class=\"csca-sub\">Send the details and hear back within two days.</p>\n  </div>\n  <div class=\"csca-rule\" aria-hidden=\"true\"></div>\n  <div class=\"csca-actions\">\n    <button class=\"csca-btn\" type=\"button\">Start a brief</button>\n    <a class=\"csca-alt\" href=\"#0\">or book a call</a>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;split the CTA&quot; \u2014 copy on the left, a divider, the button stack on the right.</p>\n      </article>";

export function SplitCta2() {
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
        console.warn("[motion-menu] split-cta-2 failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplitCta2;
