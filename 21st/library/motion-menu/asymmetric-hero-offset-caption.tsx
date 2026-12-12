// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Asymmetric hero, offset caption — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">347</span><h3>Asymmetric hero, offset caption</h3><div class=\"tags\"><i>hero</i><i>asymmetric</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"asymmetric-hero-offset-caption\" href=\"/r/asymmetric-hero-offset-caption.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"hoc-wrap\">\n  <span class=\"hoc-side\">Selected work \u2014 2026</span>\n  <div class=\"hoc-main\">\n    <h3 class=\"hoc-title\">Interiors that hold their shape.</h3>\n    <p class=\"hoc-cap\">A line about the work, kept short.</p>\n  </div>\n</section></div>\n        <p class=\"order\">Say: &quot;give me an asymmetric hero&quot; \u2014 a vertical caption run up the edge, the headline pushed off-centre; reach for it when the layout should feel art-directed, not centred-by-default.</p>\n      </article>";

export function AsymmetricHeroOffsetCaption() {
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
        console.warn("[motion-menu] asymmetric-hero-offset-caption failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AsymmetricHeroOffsetCaption;
