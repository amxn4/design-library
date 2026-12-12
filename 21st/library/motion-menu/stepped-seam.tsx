// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Stepped seam — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">511</span><h3>Stepped seam</h3><div class=\"tags\"><i>seam</i><i>divider</i><i>geometric</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stepped-seam\" href=\"/r/stepped-seam.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"sst\"><i></i><i></i><i></i><i></i><i></i></div></div>\n        <p class=\"order\">Say: &quot;step down into the next act&quot; \u2014 a staircase edge. Geometry instead of a straight line.</p>\n      </article>";

export function SteppedSeam() {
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
        console.warn("[motion-menu] stepped-seam failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SteppedSeam;
