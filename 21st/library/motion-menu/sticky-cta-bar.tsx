// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sticky CTA bar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">304</span><h3>Sticky CTA bar</h3><div class=\"tags\"><i>cta</i><i>sticky</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sticky-cta-bar\" href=\"/r/sticky-cta-bar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ctsb-stage\">\n  <div class=\"ctsb-bar\">\n    <span class=\"ctsb-text\">Free consult this week \u2014 limited slots</span>\n    <button class=\"ctsb-btn\" type=\"button\">Claim a slot</button>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;give me a sticky CTA bar&quot; \u2014 a floating pill with copy and a button, shadowed like it's sitting above the page.</p>\n      </article>";

export function StickyCtaBar() {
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
        console.warn("[motion-menu] sticky-cta-bar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StickyCtaBar;
