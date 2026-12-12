// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// split-flap board — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">153</span><h3>Split-flap board</h3><div class=\"tags\"><i>CSS 3D</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"split-flap-board\" href=\"/r/split-flap-board.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"flap-row\" id=\"flap-row\"></div></div>\n        <p class=\"order\">Say: <b>\"departures via 153\"</b> \u2014 Solari-board mechanics for headlines, stats, drop announcements.</p>\n      </article>";

export function SplitFlapBoard() {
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
        /* ---- 153 · split-flap board ---- */
        {
          const row = document.getElementById('flap-row');
          const WORDS = ['MOTION', 'MENU  ', 'STUDIO', 'ARCHIVE', '158 ▲ '];
          const CELLS = 6;
          const flaps = [];
          for (let i = 0; i < CELLS; i++) {
            const f = document.createElement('div');
            f.className = 'flap';
            f.innerHTML = '<span>M</span>';
            row.appendChild(f);
            flaps.push(f.querySelector('span'));
          }
          let wi = 0;
          setInterval(() => {
            if (row.closest('.sec-body')?.classList.contains('closed')) return;
            wi = (wi + 1) % WORDS.length;
            const word = WORDS[wi];
            flaps.forEach((span, i) => {
              const flips = 2 + ((Math.random() * 3) | 0);
              const tl = gsap.timeline({ delay: i * 0.09 });
              for (let k = 0; k < flips; k++) {
                tl.to(span, { rotationX: -88, duration: 0.07, ease: 'power2.in',
                  onComplete: () => (span.textContent = String.fromCharCode(65 + ((Math.random() * 26) | 0))) })
                  .to(span, { rotationX: 0, duration: 0.07, ease: 'power2.out' });
              }
              tl.to(span, { rotationX: -88, duration: 0.08, onComplete: () => (span.textContent = word[i] || ' ') })
                .to(span, { rotationX: 0, duration: 0.12, ease: 'back.out(2)' });
            });
          }, 2800);
        }
      } catch (err: any) {
        console.warn("[motion-menu] split-flap-board failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplitFlapBoard;
