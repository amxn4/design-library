// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Skewed tab deck nav — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">587</span><h3>Skewed tab deck nav</h3><div class=\"tags\"><i>nav</i><i>tabs</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"skewed-tab-deck-nav\" href=\"/r/skewed-tab-deck-nav.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"nsk-wrap\">\n  <nav class=\"nsk-bar\" aria-label=\"Section\">\n    <a class=\"nsk-tab\" href=\"#\"><span>Overview</span></a>\n    <a class=\"nsk-tab\" href=\"#\" aria-current=\"page\"><span>Pricing</span></a>\n    <a class=\"nsk-tab\" href=\"#\"><span>Docs</span></a>\n    <a class=\"nsk-tab\" href=\"#\"><span>Changelog</span></a>\n  </nav>\n</div></div>\n        <p class=\"order\">Say: &quot;cut the tabs on a skew&quot; \u2014 interlocking parallelogram tabs built from a skewed pseudo-element, not a clip-path chevron; reach for it on a secondary section nav that wants an edge.</p>\n      </article>";

export function SkewedTabDeckNav() {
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
        console.warn("[motion-menu] skewed-tab-deck-nav failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SkewedTabDeckNav;
