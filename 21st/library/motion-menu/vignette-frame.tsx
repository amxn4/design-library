// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Vignette frame — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">375</span><h3>Vignette frame</h3><div class=\"tags\"><i>background</i><i>frame</i><i>ambient</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"vignette-frame\" href=\"/r/vignette-frame.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"vgf\"><span class=\"vgf-edge\"></span></div></div>\n        <p class=\"order\">Say: &quot;frame it with a vignette&quot; \u2014 an inset hairline and a soft darkened edge. Makes any panel feel deliberate.</p>\n      </article>";

export function VignetteFrame() {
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
        console.warn("[motion-menu] vignette-frame failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VignetteFrame;
