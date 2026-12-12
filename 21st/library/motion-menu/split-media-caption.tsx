// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Split media and caption — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">420</span><h3>Split media and caption</h3><div class=\"tags\"><i>media</i><i>editorial</i><i>layout</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"split-media-caption\" href=\"/r/split-media-caption.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><figure class=\"msc\">\n  <div class=\"msc-art\"></div>\n  <figcaption class=\"msc-cap\"><span class=\"msc-k\">Figure 01</span><p>A caption that explains what is being shown rather than repeating the headline.</p></figcaption>\n</figure></div>\n        <p class=\"order\">Say: &quot;media left, caption right&quot; \u2014 the editorial pairing, with the caption doing real work.</p>\n      </article>";

export function SplitMediaCaption() {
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
        console.warn("[motion-menu] split-media-caption failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplitMediaCaption;
