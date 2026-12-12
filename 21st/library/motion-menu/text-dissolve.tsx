// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// text dissolve — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">92</span><h3>Text dissolve</h3><div class=\"tags\"><i>canvas</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"text-dissolve\" href=\"/r/text-dissolve.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"ptext-canvas\" id=\"dissolve-canvas\"></canvas></div>\n        <p class=\"order\">Say: <b>\"words exit with 92\"</b> \u2014 type disintegrates into wind-blown particles and re-forms. Watch the loop.</p>\n      </article>";

export function TextDissolve() {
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
        /* ---- 92 · text dissolve ---- */
        canvas2dDemo('dissolve-canvas', (d) => {
          let parts = null, builtFor = '';
          function build() {
            const key = d.w + 'x' + d.h;
            if (builtFor === key || !d.w) return;
            builtFor = key;
            const off = document.createElement('canvas');
            off.width = d.w; off.height = d.h;
            const ox = off.getContext('2d');
            ox.fillStyle = '#fff';
            ox.font = `800 ${Math.min(d.w / 6.4, 84)}px system-ui`;
            ox.textAlign = 'center'; ox.textBaseline = 'middle';
            ox.fillText('DISSOLVE', d.w / 2, d.h / 2);
            const img = ox.getImageData(0, 0, d.w, d.h).data;
            parts = [];
            for (let y = 0; y < d.h; y += 3) for (let x = 0; x < d.w; x += 3) {
              if (img[(y * d.w + x) * 4 + 3] > 128) {
                parts.push({ hx: x, hy: y, delay: x / d.w * 1.6 + Math.random() * 0.3,
                  dx: 40 + Math.random() * 110, dy: (Math.random() - 0.5) * 90, curl: Math.random() * Math.PI * 2 });
              }
            }
          }
          const ease = (p) => p * p * (3 - 2 * p);
          return (t) => {
            build();
            if (!parts) return;
            const { ctx, w, h } = d;
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = '#b7ff2e';
            const cycle = t % 6;
            parts.forEach((p) => {
              let prog;
              if (cycle < 2.6) prog = Math.max(0, Math.min(1, (cycle - p.delay) / 1.0));
              else if (cycle < 3.4) prog = 1;
              else prog = 1 - Math.max(0, Math.min(1, (cycle - 3.4 - p.delay * 0.5) / 1.0));
              const e = ease(prog);
              if (e >= 1) return;
              const x = p.hx + p.dx * e + Math.sin(p.curl + e * 5) * 8 * e;
              const y = p.hy + p.dy * e - 14 * e;
              ctx.globalAlpha = 1 - e;
              ctx.fillRect(x, y, 2, 2);
            });
            ctx.globalAlpha = 1;
          };
        });
      } catch (err: any) {
        console.warn("[motion-menu] text-dissolve failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TextDissolve;
