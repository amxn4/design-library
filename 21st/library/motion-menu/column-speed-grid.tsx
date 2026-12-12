// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// column speed grid — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">182</span><h3>Column speed grid</h3><div class=\"tags\"><i>scroll</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"column-speed-grid\" href=\"/r/column-speed-grid.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"colspeed\" id=\"colspeed\" data-lenis-prevent></div><p class=\"demo-hint\">scroll inside \u2014 columns move at different speeds</p></div>\n        <p class=\"order\">Say: <b>\"galleries drift with 182\"</b> \u2014 center column slow, edges fast. Instant depth for image grids.</p>\n      </article>";

export function ColumnSpeedGrid() {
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
        /* ---- 182 · column speed grid ---- */
        {
          const box = document.getElementById('colspeed');
          const inner = document.createElement('div');
          inner.className = 'cs-inner';
          const SPEEDS = [0.5, 1, 1.5];
          const cols = SPEEDS.map(() => {
            const c = document.createElement('div');
            c.className = 'cs-col';
            for (let i = 0; i < 8; i++) {
              const t = document.createElement('div');
              t.style.background = ['linear-gradient(150deg,#7a5cff,#241a66)', 'linear-gradient(150deg,#b7ff2e,#3a6600)', 'linear-gradient(150deg,#0ea5b7,#063a44)'][i % 3];
              c.appendChild(t);
            }
            inner.appendChild(c);
            return c;
          });
          box.appendChild(inner);
          box.addEventListener('scroll', () => {
            cols.forEach((c, i) => (c.style.transform = `translateY(${box.scrollTop * (1 - SPEEDS[i]) * 0.6}px)`));
          }, { passive: true });
        }
      } catch (err: any) {
        console.warn("[motion-menu] column-speed-grid failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ColumnSpeedGrid;
