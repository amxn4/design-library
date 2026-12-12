// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Three-up quote grid — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">288</span><h3>Three-up quote grid</h3><div class=\"tags\"><i>testimonial</i><i>quotes</i><i>grid</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"three-up-quote-grid\" href=\"/r/three-up-quote-grid.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"qtg-wrap\">\n  <figure class=\"qtg-card\">\n    <blockquote class=\"qtg-quote\">A line about the work, kept to one sentence.</blockquote>\n    <figcaption class=\"qtg-cap\"><span class=\"qtg-name\">Client name</span><span class=\"qtg-role\">Role, Company</span></figcaption>\n  </figure>\n  <figure class=\"qtg-card\">\n    <blockquote class=\"qtg-quote\">A line about the work, kept to one sentence.</blockquote>\n    <figcaption class=\"qtg-cap\"><span class=\"qtg-name\">Client name</span><span class=\"qtg-role\">Role, Company</span></figcaption>\n  </figure>\n  <figure class=\"qtg-card\">\n    <blockquote class=\"qtg-quote\">A line about the work, kept to one sentence.</blockquote>\n    <figcaption class=\"qtg-cap\"><span class=\"qtg-name\">Client name</span><span class=\"qtg-role\">Role, Company</span></figcaption>\n  </figure>\n</div></div>\n        <p class=\"order\">Say: &quot;proof is &lt;n&gt;&quot; \u2014 three short quotes side by side; reach for it when you have more than one voice and want them read together, not stacked.</p>\n      </article>";

export function ThreeUpQuoteGrid() {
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
        console.warn("[motion-menu] three-up-quote-grid failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ThreeUpQuoteGrid;
