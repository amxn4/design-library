// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-tier utility nav — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">588</span><h3>Two-tier utility nav</h3><div class=\"tags\"><i>nav</i><i>layout</i><i>utility</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-tier-utility-nav\" href=\"/r/two-tier-utility-nav.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ntu-wrap\">\n  <nav class=\"ntu-bar\" aria-label=\"Primary\">\n    <div class=\"ntu-util\">\n      <span class=\"ntu-status\"><span class=\"ntu-dot\" aria-hidden=\"true\"></span>Taking new projects</span>\n      <a class=\"ntu-ulink\" href=\"#\">Support</a>\n    </div>\n    <div class=\"ntu-main\">\n      <a class=\"ntu-mark\" href=\"#\">AURELIA</a>\n      <div class=\"ntu-links\">\n        <a class=\"ntu-link\" href=\"#\" aria-current=\"page\">Work</a>\n        <a class=\"ntu-link\" href=\"#\">Studio</a>\n        <a class=\"ntu-link\" href=\"#\">Journal</a>\n      </div>\n      <button class=\"ntu-cta\" type=\"button\">Contact</button>\n    </div>\n  </nav>\n</div></div>\n        <p class=\"order\">Say: &quot;give it a utility row above the nav&quot; \u2014 a thin status/support strip stacked over the main bar, split by a hairline. For a nav that needs to say one more thing before the links.</p>\n      </article>";

export function TwoTierUtilityNav() {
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
        console.warn("[motion-menu] two-tier-utility-nav failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoTierUtilityNav;
