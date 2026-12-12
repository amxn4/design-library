// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// before / after — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">71</span><h3>Before / after</h3><div class=\"tags\"><i>JS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"before-after\" href=\"/r/before-after.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"ba-wrap\" id=\"ba-wrap\">\n            <div class=\"ba-layer\" id=\"ba-before\"></div>\n            <div class=\"ba-layer\" id=\"ba-after\"></div>\n            <div class=\"ba-handle\" id=\"ba-handle\"></div>\n            <span class=\"ba-tag\" style=\"left:8px;\">before</span>\n            <span class=\"ba-tag\" style=\"right:8px;\">after</span>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"proof section = 71\"</b> \u2014 drag the divider between two states. Refurb work, retouching, redesigns.</p>\n      </article>";

export function BeforeAfter() {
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
        /* ---- 71 · before / after ---- */
        {
          const wrap = document.getElementById('ba-wrap');
          const before = document.getElementById('ba-before');
          const after = document.getElementById('ba-after');
          const handle = document.getElementById('ba-handle');
          before.style.background = 'linear-gradient(160deg,#3a3a44,#1c1c24)';
          after.style.background = 'radial-gradient(110% 90% at 30% 20%, #ffd76e 0%, transparent 50%), radial-gradient(100% 100% at 80% 70%, #7a5cff 0%, #191930 70%)';
          let pct = 50;
          const render = () => {
            after.style.clipPath = `inset(0 0 0 ${pct}%)`;
            handle.style.left = pct + '%';
          };
          render();
          const setFrom = (clientX) => {
            const r = wrap.getBoundingClientRect();
            pct = gsap.utils.clamp(0, 100, ((clientX - r.left) / r.width) * 100);
            render();
          };
          wrap.addEventListener('pointerdown', (e) => { wrap.setPointerCapture(e.pointerId); setFrom(e.clientX); });
          wrap.addEventListener('pointermove', (e) => { if (e.buttons) setFrom(e.clientX); });
        }
      } catch (err: any) {
        console.warn("[motion-menu] before-after failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BeforeAfter;
