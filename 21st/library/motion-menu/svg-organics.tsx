// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// SVG organics — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"S\">\n        <header><span class=\"num\">157</span><h3>SVG organics</h3><div class=\"tags\"><i>feTurbulence</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"svg-organics\" href=\"/r/svg-organics.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/svg-organics\">See the code \u2192</a></header>\n        <div class=\"demo\">\n          <svg class=\"organic-svg\" width=\"200\" viewBox=\"0 0 200 200\">\n            <defs>\n              <filter id=\"wobble\"><feTurbulence id=\"wobble-turb\" type=\"fractalNoise\" baseFrequency=\"0.012\" numOctaves=\"2\" seed=\"2\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"26\"/></filter>\n              <linearGradient id=\"org-grad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7a5cff\"/><stop offset=\"1\" stop-color=\"#b7ff2e\"/></linearGradient>\n            </defs>\n            <circle cx=\"100\" cy=\"100\" r=\"62\" fill=\"url(#org-grad)\" filter=\"url(#wobble)\"/>\n          </svg>\n        </div>\n        <p class=\"order\">Say: <b>\"blobs breathe with 157\"</b> \u2014 living shapes from SVG filter chemistry alone. No canvas, no WebGL.</p>\n      </article>";

export function SvgOrganics() {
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
        /* ---- 157 · SVG organics ---- */
        {
          const turb = document.getElementById('wobble-turb');
          gsap.ticker.add((time) => {
            if (turb.closest('.sec-body')?.classList.contains('closed')) return;
            turb.setAttribute('baseFrequency', (0.011 + Math.sin(time * 0.6) * 0.004).toFixed(4));
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] svg-organics failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SvgOrganics;
