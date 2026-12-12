// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// zoom settle — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">20</span><h3>Zoom-out settle</h3><div class=\"tags\"><i>ScrollTrigger</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"zoom-settle\" href=\"/r/zoom-settle.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"zoom-frame\"><div class=\"zoom-art\" id=\"zoom-target\"></div></div>\n        </div>\n        <p class=\"order\">Say: <b>\"gallery images use 20\"</b> \u2014 image starts oversized and settles to 1:1 as it scrolls through view.</p>\n      </article>";

export function ZoomSettle() {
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
        /* ============ 20 · zoom settle ============ */
        gsap.fromTo('#zoom-target', { scale: 1.45 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: '#zoom-target', start: 'top bottom', end: 'center center', scrub: true },
        });
      } catch (err: any) {
        console.warn("[motion-menu] zoom-settle failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ZoomSettle;
