// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// webcam ring try-on (MediaPipe) — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\" data-cdn-hosts=\"mediapipe\">\n        <header><span class=\"num\">173</span><h3>Webcam ring try-on</h3><div class=\"tags\"><i>MediaPipe</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"webcam-ring-try-mediapipe\" href=\"/r/webcam-ring-try-mediapipe.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <video id=\"tryon-video\" playsinline></video>\n          <canvas id=\"tryon-canvas\"></canvas>\n          <div class=\"heavy\" style=\"position:relative; z-index:5; align-items:center;\">\n            <button class=\"btn\" id=\"tryon-start\">enable camera \u2014 try the ring on</button>\n            <div class=\"hv-status\" id=\"tryon-status\" style=\"text-align:center;\">hand tracking runs locally; nothing leaves your device</div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"try-on = 173\"</b> \u2014 the census's #1 boutique conversion item: a ring rendered on your actual finger, live, in-browser.</p>\n      </article>";

export function WebcamRingTryMediapipe() {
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
        /* ---- 173 · webcam ring try-on (MediaPipe) ---- */
        {
          const video = document.getElementById('tryon-video');
          const canvas = document.getElementById('tryon-canvas');
          const status = document.getElementById('tryon-status');
          const btn = document.getElementById('tryon-start');
          let landmarker = null, running = false, stream = null;
          btn.addEventListener('click', async () => {
            if (running) {
              running = false;
              stream?.getTracks().forEach((t) => t.stop());
              canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
              btn.textContent = 'enable camera — try the ring on';
              return;
            }
            try {
              status.textContent = 'requesting camera…';
              stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
              video.srcObject = stream;
              await video.play();
              status.textContent = 'loading hand tracker…';
              const vision = await import('https://esm.sh/@mediapipe/tasks-vision@0.10.21');
              const files = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm');
              landmarker = await vision.HandLandmarker.createFromOptions(files, {
                baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task' },
                runningMode: 'VIDEO', numHands: 1,
              });
              running = true;
              btn.textContent = 'stop camera';
              status.textContent = 'show your hand — ring goes on the ring finger';
              const ctx = canvas.getContext('2d');
              (function loop() {
                if (!running) return;
                const w = canvas.clientWidth, h = canvas.clientHeight;
                if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
                ctx.save();
                ctx.translate(w, 0); ctx.scale(-1, 1); // mirror
                ctx.drawImage(video, 0, 0, w, h);
                const res = landmarker.detectForVideo(video, performance.now());
                if (res.landmarks?.[0]) {
                  const lm = res.landmarks[0];
                  const a = lm[13], b = lm[14]; // ring finger MCP→PIP
                  const mx = (a.x + b.x) / 2 * w, my = (a.y + b.y) / 2 * h;
                  const ang = Math.atan2(b.y - a.y, b.x - a.x);
                  const size = Math.hypot((b.x - a.x) * w, (b.y - a.y) * h) * 0.62;
                  ctx.translate(mx, my);
                  ctx.rotate(ang);
                  ctx.lineWidth = size * 0.22;
                  const grad = ctx.createLinearGradient(-size, 0, size, 0);
                  grad.addColorStop(0, '#f0d090'); grad.addColorStop(0.5, '#fff6d8'); grad.addColorStop(1, '#a8752c');
                  ctx.strokeStyle = grad;
                  ctx.beginPath();
                  ctx.ellipse(0, 0, size * 0.52, size * 0.2, 0, 0, Math.PI * 2);
                  ctx.stroke();
                }
                ctx.restore();
                requestAnimationFrame(loop);
              })();
            } catch (err) {
              status.textContent = (err.name === 'NotAllowedError' ? 'camera permission declined — nothing was accessed' : 'try-on unavailable: ' + err.message.slice(0, 70));
            }
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] webcam-ring-try-mediapipe failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WebcamRingTryMediapipe;
