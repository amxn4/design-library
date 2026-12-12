// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sweeping rule seam — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">368</span><h3>Sweeping rule seam</h3><div class=\"tags\"><i>seam</i><i>divider</i><i>motion</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sweeping-rule-seam\" href=\"/r/sweeping-rule-seam.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ssr\"><span class=\"ssr-track\"><i class=\"ssr-glint\"></i></span></div></div>\n        <p class=\"order\">Say: &quot;sweep a rule between acts&quot; \u2014 a light travels the divider once. A seam you notice only if you look for it.</p>\n      </article>";

export function SweepingRuleSeam() {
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
        console.warn("[motion-menu] sweeping-rule-seam failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SweepingRuleSeam;
