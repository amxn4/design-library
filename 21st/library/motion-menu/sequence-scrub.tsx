// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// sequence scrub — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">108</span><h3>Sequence scrub</h3><div class=\"tags\"><i>canvas</i><i>ScrollTrigger</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sequence-scrub\" href=\"/r/sequence-scrub.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"ptext-canvas\" id=\"seq-canvas\"></canvas><p class=\"demo-hint\">scroll \u2014 80 pre-rendered frames under your thumb</p></div>\n        <p class=\"order\">Say: <b>\"launch page = 108\"</b> \u2014 the true Apple mechanism: a rendered frame sequence scrubbed by scroll. In production the frames come from the desktop GPU render rig.</p>\n      </article>";

export function SequenceScrub() {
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
        /* ---- 108 · sequence scrub ---- */
        {
          const FRAMES = 80, FW = 360, FH = 220;
          const frames = [];
          for (let f = 0; f < FRAMES; f++) {
            const c = document.createElement('canvas');
            c.width = FW; c.height = FH;
            const x = c.getContext('2d');
            const a = (f / FRAMES) * Math.PI * 2;
            x.fillStyle = '#101018'; x.fillRect(0, 0, FW, FH);
            // stylized product turntable: ring seen edge-on → face-on as it rotates
            const cx = FW / 2, cy = FH / 2 + 8;
            x.save();
            x.translate(cx, cy);
            x.scale(1, Math.abs(Math.sin(a)) * 0.85 + 0.15);
            x.rotate(a * 0.5);
            x.lineWidth = 15;
            const grad = x.createLinearGradient(-70, -70, 70, 70);
            grad.addColorStop(0, '#b7ff2e'); grad.addColorStop(1, '#4a6b00');
            x.strokeStyle = grad;
            x.beginPath(); x.arc(0, 0, 62, 0, Math.PI * 2); x.stroke();
            x.strokeStyle = 'rgba(255,255,255,0.55)';
            x.lineWidth = 4;
            x.beginPath(); x.arc(0, 0, 62, a, a + 0.9); x.stroke();
            x.restore();
            x.fillStyle = 'rgba(232,232,238,0.35)';
            x.beginPath(); x.ellipse(cx, FH - 22, 66 * (Math.abs(Math.cos(a)) * 0.4 + 0.6), 7, 0, 0, Math.PI * 2); x.fill();
            frames.push(c);
          }
          canvas2dDemo('seq-canvas', (d) => {
            const prog = { current: 0, target: 0 };
            ScrollTrigger.create({
              trigger: d.canvas.closest('.card'), start: 'top bottom', end: 'bottom top', scrub: true,
              onUpdate: (self) => (prog.target = self.progress),
            });
            return (t, delta) => {
              const f = 1 - Math.pow(1 - 0.1, delta * 60);
              prog.current += (prog.target - prog.current) * f;
              const { ctx, w, h } = d;
              ctx.clearRect(0, 0, w, h);
              const frame = frames[Math.min(FRAMES - 1, Math.floor(prog.current * FRAMES))];
              const scale = Math.min(w / FW, h / FH);
              ctx.drawImage(frame, (w - FW * scale) / 2, (h - FH * scale) / 2, FW * scale, FH * scale);
              ctx.fillStyle = 'rgba(232,232,238,0.5)';
              ctx.font = '11px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`frame ${String(Math.floor(prog.current * (FRAMES - 1)) + 1).padStart(2, '0')} / ${FRAMES}`, w / 2, h - 10);
            };
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] sequence-scrub failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SequenceScrub;
