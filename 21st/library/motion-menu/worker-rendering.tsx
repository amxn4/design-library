// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// worker rendering — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">225</span><h3>Worker rendering</h3><div class=\"tags\"><i>OffscreenCanvas</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"worker-rendering\" href=\"/r/worker-rendering.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"ptext-canvas\" id=\"worker-canvas\"></canvas><p class=\"demo-hint\" id=\"worker-hint\">this animation renders on a worker thread \u2014 the page can't jank it</p></div>\n        <p class=\"order\">Say: <b>\"heavy charts via 225\"</b> \u2014 rendering moved off the main thread entirely. Dashboards that never stutter.</p>\n      </article>";

export function WorkerRendering() {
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
        /* ---- 225 · worker rendering ---- */
        {
          const canvas = document.getElementById('worker-canvas');
          let started = false;
          new IntersectionObserver((es) => {
            if (!es[0].isIntersecting || started) return;
            started = true;
            try {
              const off = canvas.transferControlToOffscreen();
              const code = `onmessage = (e) => {
                const c = e.data.canvas, ctx = c.getContext('2d');
                function draw(t) {
                  ctx.fillStyle = '#101018'; ctx.fillRect(0, 0, c.width, c.height);
                  for (let i = 0; i < 40; i++) {
                    const x = (i / 40) * c.width;
                    const y = c.height / 2 + Math.sin(t / 500 + i * 0.4) * c.height * 0.3;
                    ctx.fillStyle = i % 5 ? 'rgba(122,92,255,0.9)' : '#b7ff2e';
                    ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.29); ctx.fill();
                  }
                  requestAnimationFrame(draw);
                }
                requestAnimationFrame(draw);
              };`;
              const worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
              const w = canvas.clientWidth, h = canvas.clientHeight;
              off.width = w; off.height = h;
              worker.postMessage({ canvas: off }, [off]);
            } catch (e) {
              document.getElementById('worker-hint').textContent = 'OffscreenCanvas unavailable here';
            }
          }, { rootMargin: '80px' }).observe(canvas);
        }
      } catch (err: any) {
        console.warn("[motion-menu] worker-rendering failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WorkerRendering;
