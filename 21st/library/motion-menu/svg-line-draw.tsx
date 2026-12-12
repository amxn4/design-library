// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// SVG line draw — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">44</span><h3>SVG line draw</h3><div class=\"tags\"><i>SVG</i><i>ScrollTrigger</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"svg-line-draw\" href=\"/r/svg-line-draw.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <svg class=\"svg-draw\" id=\"svg-draw\" width=\"82%\" viewBox=\"0 0 400 160\">\n            <path id=\"draw-path\" d=\"M10,140 C60,20 110,20 150,90 C185,150 225,150 255,80 C285,15 330,15 390,120\" />\n          </svg>\n        </div>\n        <p class=\"order\">Say: <b>\"underline/diagram draws with 44\"</b> \u2014 strokes draw themselves as you scroll. Scroll up and down over this card.</p>\n      </article>";

export function SvgLineDraw() {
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
        /* ---- 44 · SVG line draw ---- */
        {
          const path = document.getElementById('draw-path');
          const len = path.getTotalLength();
          path.style.strokeDasharray = len;
          path.style.strokeDashoffset = len;
          gsap.to(path, {
            strokeDashoffset: 0, ease: 'none',
            scrollTrigger: { trigger: '#svg-draw', start: 'top 90%', end: 'top 35%', scrub: true },
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] svg-line-draw failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SvgLineDraw;
