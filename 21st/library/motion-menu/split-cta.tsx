// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Split CTA — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">273</span><h3>Split CTA</h3><div class=\"tags\"><i>cta</i><i>layout</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"split-cta\" href=\"/r/split-cta.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"csa\">\n  <div class=\"csa-copy\">\n    <p class=\"csa-kick\">Ready when you are</p>\n    <h3 class=\"csa-title\">Send the space</h3>\n    <p class=\"csa-sub\">One line about what happens next.</p>\n  </div>\n  <div class=\"csa-act\"><button class=\"csa-btn\" type=\"button\">Get started</button></div>\n</div></div>\n        <p class=\"order\">Say: &quot;split the ask&quot; \u2014 copy on the left, the action on the right, hairline between. Reads as calm, converts like a banner.</p>\n      </article>";

export function SplitCta() {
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
        console.warn("[motion-menu] split-cta failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplitCta;
