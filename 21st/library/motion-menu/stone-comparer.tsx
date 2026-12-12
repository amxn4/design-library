// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// stone comparer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">213</span><h3>Finish comparer</h3><div class=\"tags\"><i>product</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stone-comparer\" href=\"/r/stone-comparer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><div class=\"stonecmp\" id=\"stonecmp\"></div></div>\n        <p class=\"order\">Say: <b>\"finishes explain via 213\"</b> \u2014 texture, tone and sheen compared visually, not in a spec table.</p>\n      </article>";

export function StoneComparer() {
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
        /* ---- 213 · stone comparer ---- */
        {
          const wrap = document.getElementById('stonecmp');
          const STONES = [['oiled bronze', 0.9, '#5a3f2a'], ['antique brass', 0.7, '#6b5432'], ['blasted sand', 0.5, '#cfc4ae']];
          STONES.forEach(([name, fire, tint], si) => {
            const div = document.createElement('div');
            div.className = 'stone' + (si === 0 ? ' on' : '');
            const cv = document.createElement('canvas');
            cv.width = cv.height = 74;
            div.appendChild(cv);
            div.insertAdjacentHTML('beforeend', `<div>${name}</div>`);
            div.addEventListener('click', () => wrap.querySelectorAll('.stone').forEach((s) => s.classList.toggle('on', s === div)));
            wrap.appendChild(div);
            const ctx = cv.getContext('2d');
            gsap.ticker.add((t) => {
              if (wrap.closest('.sec-body')?.classList.contains('closed')) return;
              ctx.clearRect(0, 0, 74, 74);
              // wood swatch: rounded chip, grain curves, a finish-dependent sheen sweep
              ctx.fillStyle = tint;
              ctx.beginPath();
              ctx.roundRect(8, 10, 58, 54, 7);
              ctx.fill();
              ctx.save();
              ctx.clip();
              ctx.strokeStyle = 'rgba(0,0,0,0.28)';
              ctx.lineWidth = 1.2;
              for (let i = 0; i < 5; i++) {
                ctx.beginPath();
                const gx = 14 + i * 11 + Math.sin(si * 3 + i) * 2;
                ctx.moveTo(gx, 8);
                ctx.bezierCurveTo(gx + 3, 28, gx - 3, 46, gx + 2, 66);
                ctx.stroke();
              }
              const sw = ((t * (14 + si * 6)) % 110) - 20;
              const grad = ctx.createLinearGradient(sw - 12, 0, sw + 12, 0);
              grad.addColorStop(0, 'rgba(255,255,255,0)');
              grad.addColorStop(0.5, `rgba(255,244,220,${0.28 * fire})`);
              grad.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = grad;
              ctx.fillRect(8, 10, 58, 54);
              ctx.restore();
            });
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] stone-comparer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StoneComparer;
