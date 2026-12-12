// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Topographic rings — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">374</span><h3>Topographic rings</h3><div class=\"tags\"><i>background</i><i>pattern</i><i>ambient</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"topographic-rings\" href=\"/r/topographic-rings.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"tpr\"><div class=\"tpr-veil\"></div></div></div>\n        <p class=\"order\">Say: &quot;topographic rings behind it&quot; \u2014 concentric contours, like a survey map. Depth without a single image.</p>\n      </article>";

export function TopographicRings() {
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
        console.warn("[motion-menu] topographic-rings failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TopographicRings;
