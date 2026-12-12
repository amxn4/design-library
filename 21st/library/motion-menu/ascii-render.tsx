// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// ASCII render — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">38</span><h3>ASCII render</h3><div class=\"tags\"><i>canvas</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"ascii-render\" href=\"/r/ascii-render.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ascii-box\" id=\"ascii-box\"></div></div>\n        <p class=\"order\">Say: <b>\"easter egg in 38\"</b> \u2014 scenes drawn in live type. Terminal-core; pairs with 09.</p>\n      </article>";

export function AsciiRender() {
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
        /* ---- 38 · ASCII render ---- */
        {
          const box = document.getElementById('ascii-box');
          const RAMP = ' .:-=+*#%@';
          const COLS = 46, ROWS = 16;
          let acc = 0;
          const draw = (t) => {
            let out = '';
            for (let y = 0; y < ROWS; y++) {
              for (let x = 0; x < COLS; x++) {
                const u = x / COLS, v = y / ROWS;
                const cx = u - 0.5, cy = (v - 0.5) * 0.9;
                const r = Math.sqrt(cx * cx + cy * cy);
                let val = Math.sin(r * 14 - t * 2.2) * 0.5 + 0.5;
                val *= Math.sin(u * 6 + t) * 0.25 + 0.75;
                val *= Math.max(0, 1 - r * 1.7);
                out += RAMP[Math.min(RAMP.length - 1, (val * RAMP.length) | 0)];
              }
              out += '\n';
            }
            box.textContent = out;
          };
          const obs = new IntersectionObserver((es) => { asciiActive = es[0].isIntersecting; }, { rootMargin: '120px' });
          let asciiActive = false;
          obs.observe(box);
          gsap.ticker.add((time, deltaMS) => {
            if (!asciiActive) return;
            acc += deltaMS;
            if (acc < 66) return; // ~15fps is the aesthetic
            acc = 0;
            draw(time);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] ascii-render failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AsciiRender;
