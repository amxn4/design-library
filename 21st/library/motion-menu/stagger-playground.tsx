// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// stagger playground — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">195</span><h3>Stagger playground</h3><div class=\"tags\"><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stagger-playground\" href=\"/r/stagger-playground.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem;\">\n          <div class=\"flip-grid\" id=\"stagger-grid\"></div>\n          <div style=\"display:flex; gap:.4rem;\">\n            <button class=\"btn\" data-st=\"start\" style=\"font-size:.6rem; padding:.5em 1em;\">edge</button>\n            <button class=\"btn\" data-st=\"center\" style=\"font-size:.6rem; padding:.5em 1em;\">center</button>\n            <button class=\"btn\" data-st=\"edges\" style=\"font-size:.6rem; padding:.5em 1em;\">edges</button>\n            <button class=\"btn\" data-st=\"random\" style=\"font-size:.6rem; padding:.5em 1em;\">random</button>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"waves ripple from 195\"</b> \u2014 the same grid, four different stagger origins. Choreography vocabulary in one card.</p>\n      </article>";

export function StaggerPlayground() {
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
        /* ---- 195 · stagger playground ---- */
        {
          const grid = document.getElementById('stagger-grid');
          grid.style.gridTemplateColumns = 'repeat(4, 34px)';
          for (let i = 0; i < 16; i++) {
            const t = document.createElement('div');
            t.className = 'tile';
            t.style.cssText = 'width:34px;height:34px;background:' + (i % 2 ? 'var(--acc2)' : 'var(--acc)');
            grid.appendChild(t);
          }
          document.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => {
            gsap.fromTo(grid.children, { scale: 0.2, opacity: 0.1 },
              { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.8)', stagger: { each: 0.05, grid: [4, 4], from: b.dataset.st === 'random' ? 'random' : b.dataset.st } });
          }));
        }
      } catch (err: any) {
        console.warn("[motion-menu] stagger-playground failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StaggerPlayground;
