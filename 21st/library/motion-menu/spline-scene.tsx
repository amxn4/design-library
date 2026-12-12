// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Spline scene — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\" data-cdn-hosts=\"splinetool\">\n        <header><span class=\"num\">116</span><h3>Spline scene</h3><div class=\"tags\"><i>@splinetool</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"spline-scene\" href=\"/r/spline-scene.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas id=\"spline-canvas\"></canvas><span class=\"frontier-note\" id=\"spline-note\">loading scene\u2026</span></div>\n        <p class=\"order\">Say: <b>\"embed via 116\"</b> \u2014 interactive 3D authored in a design tool, embedded like an image. Fastest idea-to-3D when code isn't the point. (Sample scene; ours needs a Spline account.)</p>\n      </article>";

export function SplineScene() {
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
        /* ---- 116 · Spline scene ---- */
        {
          const canvas = document.getElementById('spline-canvas');
          const note = document.getElementById('spline-note');
          let started = false;
          new IntersectionObserver(async (es) => {
            if (!es[0].isIntersecting || started) return;
            started = true;
            try {
              const { Application } = await import('@splinetool/runtime');
              const app = new Application(canvas);
              await app.load('https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode');
              note.textContent = 'design-tool-authored · interact with it';
            } catch (err) {
              note.textContent = 'Spline scene unavailable right now';
            }
          }, { rootMargin: '80px' }).observe(canvas);
        }
      } catch (err: any) {
        console.warn("[motion-menu] spline-scene failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplineScene;
