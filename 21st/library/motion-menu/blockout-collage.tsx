// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Blockout collage — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">533</span><h3>Blockout collage</h3><div class=\"tags\"><i>background</i><i>geometric</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"blockout-collage\" href=\"/r/blockout-collage.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"blk\">\n  <span class=\"blk-r blk-1\"></span><span class=\"blk-r blk-2\"></span><span class=\"blk-r blk-3\"></span><span class=\"blk-line\"></span>\n</div></div>\n        <p class=\"order\">Say: &quot;block it out like a collage&quot; \u2014 three solid rectangles overlapped at low opacity, one rule crossing through. Bauhaus, not gradient.</p>\n      </article>";

export function BlockoutCollage() {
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
        console.warn("[motion-menu] blockout-collage failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BlockoutCollage;
