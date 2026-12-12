// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// slime mold (Physarum) — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"S\">\n        <header><span class=\"num\">160</span><h3>Slime mold</h3><div class=\"tags\"><i>simulation</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"slime-mold-physarum\" href=\"/r/slime-mold-physarum.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/slime-mold-physarum\">See the code \u2192</a></header>\n        <div class=\"demo\"><canvas class=\"phys-canvas\" id=\"phys-canvas\"></canvas></div>\n        <p class=\"order\">Say: <b>\"living veins = 160\"</b> \u2014 thousands of agents finding paths like Physarum. Organic infrastructure, growing live.</p>\n      </article>";

export function SlimeMoldPhysarum() {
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
        /* ---- 160 · slime mold (Physarum) ---- */
        {
          const canvas = document.getElementById('phys-canvas');
          const W = 220, H = 124;
          canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext('2d');
          const img = ctx.createImageData(W, H);
          const trail = new Float32Array(W * H);
          const tmp = new Float32Array(W * H);
          const N = 3200;
          const ax = new Float32Array(N), ay = new Float32Array(N), aa = new Float32Array(N);
          for (let i = 0; i < N; i++) {
            const ang = Math.random() * Math.PI * 2, r = Math.random() * 26;
            ax[i] = W / 2 + Math.cos(ang) * r; ay[i] = H / 2 + Math.sin(ang) * r; aa[i] = Math.random() * Math.PI * 2;
          }
          const at = (x, y) => trail[((y | 0) + H) % H * W + ((x | 0) + W) % W];
          let active = false;
          new IntersectionObserver((es) => (active = es[0].isIntersecting), { rootMargin: '100px' }).observe(canvas);
          gsap.ticker.add(() => {
            if (!active) return;
            const SD = 7, SA = 0.42, TURN = 0.36, SPEED = 1.15;
            for (let i = 0; i < N; i++) {
              const f = at(ax[i] + Math.cos(aa[i]) * SD, ay[i] + Math.sin(aa[i]) * SD);
              const l = at(ax[i] + Math.cos(aa[i] - SA) * SD, ay[i] + Math.sin(aa[i] - SA) * SD);
              const r = at(ax[i] + Math.cos(aa[i] + SA) * SD, ay[i] + Math.sin(aa[i] + SA) * SD);
              if (f > l && f > r) { /* straight */ }
              else if (l > r) aa[i] -= TURN;
              else if (r > l) aa[i] += TURN;
              else aa[i] += (Math.random() - 0.5) * TURN;
              ax[i] = (ax[i] + Math.cos(aa[i]) * SPEED + W) % W;
              ay[i] = (ay[i] + Math.sin(aa[i]) * SPEED + H) % H;
              trail[(ay[i] | 0) * W + (ax[i] | 0)] = Math.min(trail[(ay[i] | 0) * W + (ax[i] | 0)] + 0.55, 4);
            }
            // diffuse + decay
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
              const i = y * W + x;
              const n = (trail[i] * 2 + trail[y * W + ((x + 1) % W)] + trail[y * W + ((x - 1 + W) % W)]
                + trail[((y + 1) % H) * W + x] + trail[((y - 1 + H) % H) * W + x]) / 6;
              tmp[i] = n * 0.955;
            }
            trail.set(tmp);
            const dd = img.data;
            for (let i = 0; i < W * H; i++) {
              const v = Math.min(trail[i], 1.6) / 1.6;
              const p = i * 4;
              dd[p] = 14 + v * (v > 0.55 ? 170 : 108);
              dd[p + 1] = 14 + v * v * 240;
              dd[p + 2] = 22 + (1 - v) * v * 200;
              dd[p + 3] = 255;
            }
            ctx.putImageData(img, 0, 0);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] slime-mold-physarum failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SlimeMoldPhysarum;
