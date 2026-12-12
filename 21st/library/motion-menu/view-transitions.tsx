// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// View Transitions — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">47</span><h3>View Transitions</h3><div class=\"tags\"><i>native CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"view-transitions\" href=\"/r/view-transitions.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <span class=\"vt-note\" id=\"vt-note\"></span>\n          <div class=\"vt-grid\" id=\"vt-grid\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"grid-to-detail morphs with 47\"</b> \u2014 click a tile: the browser itself morphs it into the featured slot. Zero-library page transitions.</p>\n      </article>";

export function ViewTransitions() {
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
        /* ---- 47 · View Transitions ---- */
        {
          const grid = document.getElementById('vt-grid');
          const note = document.getElementById('vt-note');
          const supported = typeof document.startViewTransition === 'function';
          note.textContent = supported ? 'native view transitions: supported here' : 'no native support in this browser — swapping without morph';
          const cols = ['#b7ff2e', '#7a5cff', '#0ea5b7', '#ff6e9c', '#ffd76e'];
          cols.forEach((c, i) => {
            const b = document.createElement('button');
            b.className = 'vt-item' + (i === 0 ? ' big' : '');
            b.style.background = c;
            b.style.viewTransitionName = 'vt-tile-' + i;
            b.addEventListener('click', () => {
              const apply = () => {
                grid.querySelector('.big')?.classList.remove('big');
                b.classList.add('big');
                grid.prepend(b);
              };
              if (supported) document.startViewTransition(apply); else apply();
            });
            grid.appendChild(b);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] view-transitions failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ViewTransitions;
