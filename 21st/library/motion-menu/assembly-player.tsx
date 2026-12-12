// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// assembly player — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">136</span><h3>Assembly player</h3><div class=\"tags\"><i>furniture</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"assembly-player\" href=\"/r/assembly-player.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"assembly\">\n            <svg id=\"as-svg\" width=\"220\" viewBox=\"0 0 220 130\"></svg>\n            <div class=\"as-ctrl\"><button class=\"btn\" id=\"as-prev\">\u2039</button><span id=\"as-step\" style=\"color:var(--txt)\">step 1 / 4</span><button class=\"btn\" id=\"as-next\">\u203a</button></div>\n            <div class=\"as-parts\" id=\"as-parts\"></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"guides via 136\"</b> \u2014 stepped assembly with a parts checklist. Pre-purchase confidence, post-purchase calm.</p>\n      </article>";

export function AssemblyPlayer() {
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
        /* ---- 136 · assembly player ---- */
        {
          const svg = document.getElementById('as-svg');
          const PARTS = ['top ×1', 'legs ×4', 'bolts ×8', 'key ×1'];
          const partsEl = document.getElementById('as-parts');
          PARTS.forEach((p) => { const s = document.createElement('span'); s.textContent = p; partsEl.appendChild(s); });
          let step = 0;
          function draw() {
            document.getElementById('as-step').textContent = `step ${step + 1} / 4`;
            partsEl.querySelectorAll('span').forEach((s, i) => s.classList.toggle('done', i <= step - 1));
            const legY = step >= 1 ? 58 : 92;
            const topY = step >= 2 ? 42 : 12;
            svg.innerHTML = `
              <rect x="30" y="${topY}" width="160" height="12" rx="3" fill="#8a6a48" stroke="rgba(255,255,255,.25)"/>
              ${[46, 84, 128, 166].map((x, i) => `<rect x="${x}" y="${legY + (step === 0 ? i * 4 : 0)}" width="8" height="52" rx="2" fill="#55555f" stroke="rgba(255,255,255,.18)"/>`).join('')}
              ${step >= 2 ? [50, 88, 132, 170].map((x) => `<circle cx="${x}" cy="58" r="2.6" fill="#b7ff2e"/>`).join('') : ''}
              ${step === 3 ? '<text x="110" y="125" text-anchor="middle" fill="#b7ff2e" font-family="monospace" font-size="13">✓ assembled — 12 min, no tools</text>' : ''}`;
            gsap.from(svg.children, { opacity: 0, y: -6, duration: 0.4, stagger: 0.04 });
          }
          document.getElementById('as-prev').addEventListener('click', () => { step = Math.max(0, step - 1); draw(); });
          document.getElementById('as-next').addEventListener('click', () => { step = Math.min(3, step + 1); draw(); });
          draw();
        }
      } catch (err: any) {
        console.warn("[motion-menu] assembly-player failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AssemblyPlayer;
