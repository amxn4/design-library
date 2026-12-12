// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// starfield warp (2D) — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">80</span><h3>Starfield warp</h3><div class=\"tags\"><i>canvas</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"starfield-warp-2d\" href=\"/r/starfield-warp-2d.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"ptext-canvas\" id=\"warp-canvas\"></canvas></div>\n        <p class=\"order\">Say: <b>\"loading jump = 80\"</b> \u2014 stars streak past at warp. Cheap, hypnotic, works everywhere.</p>\n      </article>";

export function StarfieldWarp2d() {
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
        /* ---- 80 · starfield warp (2D) ---- */
        canvas2dDemo('warp-canvas', (d) => {
          const N = 260;
          const stars = Array.from({ length: N }, () => ({
            x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(),
          }));
          return (t, delta) => {
            const { ctx, w, h } = d;
            ctx.fillStyle = 'rgba(10,10,14,0.35)';
            ctx.fillRect(0, 0, w, h);
            const cx = w / 2, cy = h / 2;
            const f = Math.min(w, h) * 0.9;
            stars.forEach((s) => {
              const pz = s.z;
              s.z -= delta * 0.35;
              if (s.z <= 0.03) { s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; s.z = 1; return; }
              const x1 = cx + (s.x / pz) * f * 0.5, y1 = cy + (s.y / pz) * f * 0.5;
              const x2 = cx + (s.x / s.z) * f * 0.5, y2 = cy + (s.y / s.z) * f * 0.5;
              if (x2 < 0 || x2 > w || y2 < 0 || y2 > h) { s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; s.z = 1; return; }
              ctx.strokeStyle = `rgba(232,232,238,${(1 - s.z) * 0.9})`;
              ctx.lineWidth = (1 - s.z) * 2.2;
              ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            });
          };
        });
      } catch (err: any) {
        console.warn("[motion-menu] starfield-warp-2d failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StarfieldWarp2d;
