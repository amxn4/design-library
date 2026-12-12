// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Arc curve divider — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">403</span><h3>Arc curve divider</h3><div class=\"tags\"><i>seam</i><i>divider</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"arc-curve-divider\" href=\"/r/arc-curve-divider.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='acd-wrap'><div class='acd-top'><span class='acd-eyebrow'>About</span><span class='acd-cue'>Section one ends here</span></div><div class='acd-bottom'><span class='acd-eyebrow'>Services</span><span class='acd-cue'>Section two begins</span></div></div></div>\n        <p class=\"order\">Say: &quot;curve the seam&quot; \u2014 the next section rises as a smooth dome over the one above it, a single border-radius ellipse, no SVG.</p>\n      </article>";

export function ArcCurveDivider() {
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
        console.warn("[motion-menu] arc-curve-divider failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ArcCurveDivider;
