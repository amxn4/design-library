// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// 360° viewer — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">123</span><h3>360\u00b0 viewer</h3><div class=\"tags\"><i>product</i><i>drag</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"360-viewer\" href=\"/r/360-viewer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"spin-canvas\" id=\"spin360\"></canvas><p class=\"demo-hint\">drag to spin \u00b7 flick for momentum</p></div>\n        <p class=\"order\">Say: <b>\"PDPs spin with 123\"</b> \u2014 the multi-angle inspection furniture buyers demand. Production feeds it a photo turntable or our GLBs.</p>\n      </article>";

export function 360Viewer() {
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
        /* ---- 123 · 360° viewer ---- */
        canvas2dDemo('spin360', (d) => {
          const s = { a: 0.6, v: 0.4, dragging: false, lx: 0, lt: 0 };
          d.canvas.addEventListener('pointerdown', (e) => { s.dragging = true; s.v = 0; s.lx = e.clientX; s.lt = performance.now(); d.canvas.setPointerCapture(e.pointerId); });
          d.canvas.addEventListener('pointermove', (e) => {
            if (!s.dragging) return;
            const now = performance.now();
            const dx = e.clientX - s.lx;
            s.a += dx * 0.012;
            s.v = dx / Math.max(now - s.lt, 1) * 12;
            s.lx = e.clientX; s.lt = now;
          });
          const end = () => (s.dragging = false);
          d.canvas.addEventListener('pointerup', end);
          d.canvas.addEventListener('pointercancel', end);
          return (t, delta) => {
            if (!s.dragging) { s.a += s.v * delta; s.v *= Math.pow(0.25, delta); }
            const { ctx, w, h } = d;
            ctx.clearRect(0, 0, w, h);
            const cx = w / 2, cy = h / 2 + 10;
            const a = s.a;
            const squash = Math.abs(Math.sin(a)) * 0.8 + 0.2;
            // band
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(1, squash);
            ctx.lineWidth = 13;
            const grad = ctx.createLinearGradient(-60, -60, 60, 60);
            grad.addColorStop(0, '#f0f0f6'); grad.addColorStop(0.5, '#9a9aa8'); grad.addColorStop(1, '#e8e8ee');
            ctx.strokeStyle = grad;
            ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.stroke();
            // moving glint on band
            ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, 58, a * 1.4, a * 1.4 + 0.5); ctx.stroke();
            ctx.restore();
            // gem riding the band edge
            const gy = cy - 58 * squash;
            ctx.save();
            ctx.translate(cx, gy);
            ctx.fillStyle = '#b7ff2e';
            ctx.beginPath();
            ctx.moveTo(0, -14); ctx.lineTo(11, 0); ctx.lineTo(0, 10); ctx.lineTo(-11, 0); ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.85)';
            const sp = Math.abs(Math.sin(a * 2.3));
            ctx.beginPath(); ctx.arc(4 - sp * 8, -5, 1.6 + sp * 1.6, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            ctx.fillStyle = 'rgba(232,232,238,0.4)';
            ctx.font = '10px monospace'; ctx.textAlign = 'center';
            ctx.fillText(`${String(Math.round(((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / Math.PI / 2 * 360)).padStart(3, '0')}°`, cx, h - 12);
          };
        });
      } catch (err: any) {
        console.warn("[motion-menu] 360-viewer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default 360Viewer;
