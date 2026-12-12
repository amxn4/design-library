// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// velocity-adaptive seam — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"A\">\n        <header><span class=\"num\">240</span><h3>Velocity-adaptive seam</h3><div class=\"tags\"><i>pacing</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"velocity-adaptive-seam\" href=\"/r/velocity-adaptive-seam.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/velocity-adaptive-seam\">See the code \u2192</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; padding:1rem 1.2rem;\">\n          <div class=\"vs-outer\" id=\"vs-outer\" data-lenis-prevent>\n            <div class=\"vs-track\">\n              <div class=\"vs-stick\">\n                <div class=\"vs-panel vs-a\">ACT I</div>\n                <div class=\"vs-panel vs-b\" id=\"vs-b\">ACT II</div>\n                <div class=\"vs-wipe\" id=\"vs-wipe\"></div>\n              </div>\n            </div>\n          </div>\n          <div class=\"vs-meter\" id=\"vs-meter\">scroll in here \u2014 cross the middle slow, then fast</div>\n        </div>\n        <p class=\"order\">Say: <b>\"seams breathe with 240\"</b> \u2014 rush and the transition cuts short; linger and it plays full. Juries score this pacing explicitly.</p>\n      </article>";

export function VelocityAdaptiveSeam() {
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
        /* ---- 240 · velocity-adaptive seam ---- */
        {
          const outer = document.getElementById('vs-outer');
          const wipe = document.getElementById('vs-wipe');
          const b = document.getElementById('vs-b');
          const meter = document.getElementById('vs-meter');
          let lastTop = 0, lastT = 0, vel = 0, sideB = false, animating = false;
          outer.addEventListener('scroll', () => {
            const now = performance.now();
            const dt = Math.max(now - lastT, 1);
            vel = vel * 0.7 + (Math.abs(outer.scrollTop - lastTop) / dt) * 1000 * 0.3;
            lastTop = outer.scrollTop; lastT = now;
            const max = outer.scrollHeight - outer.clientHeight;
            const p = max ? outer.scrollTop / max : 0;
            const wantB = p > 0.5;
            if (wantB !== sideB && !animating) {
              sideB = wantB;
              animating = true;
              const dur = Math.max(0.14, 0.6 - vel * 0.00028);
              meter.innerHTML = `crossed at ≈${Math.round(vel)} px/s → seam ran <b>${Math.round(dur * 1000)}ms</b>`;
              wipe.style.transformOrigin = wantB ? 'top' : 'bottom';
              gsap.timeline({ onComplete: () => { animating = false; } })
                .fromTo(wipe, { scaleY: 0 }, { scaleY: 1, duration: dur / 2, ease: 'power2.in' })
                .set(b, { opacity: wantB ? 1 : 0 })
                .set(wipe, { transformOrigin: wantB ? 'bottom' : 'top' })
                .to(wipe, { scaleY: 0, duration: dur / 2, ease: 'power2.out' });
            }
          }, { passive: true });
        }
      } catch (err: any) {
        console.warn("[motion-menu] velocity-adaptive-seam failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VelocityAdaptiveSeam;
