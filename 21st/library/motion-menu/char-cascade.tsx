// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// char cascade — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">07</span><h3>Char cascade</h3><div class=\"tags\"><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"char-cascade\" href=\"/r/char-cascade.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <button class=\"btn corner\" id=\"replay-chars\">replay</button>\n          <h4 class=\"split-heading\" id=\"chars-target\">Letters arrive</h4>\n        </div>\n        <p class=\"order\">Say: <b>\"headline enters with 07\"</b> \u2014 each character rises with a tiny rotation, staggered. The classic hero move.</p>\n      </article>";

export function CharCascade() {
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
        /* ============ 07 · char cascade ============ */
        function splitChars(el) {
          const text = el.dataset.text || el.textContent;
          el.dataset.text = text;
          el.setAttribute('aria-label', text);
          el.textContent = '';
          const spans = [];
          for (const ch of text) {
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = ch === ' ' ? ' ' : ch;
            s.setAttribute('aria-hidden', 'true');
            el.appendChild(s);
            spans.push(s);
          }
          return spans;
        }
        const charSpans = splitChars(document.getElementById('chars-target'));
        function playChars() {
          gsap.fromTo(charSpans,
            { yPercent: 120, rotate: 8, opacity: 0 },
            { yPercent: 0, rotate: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.028 });
        }
        document.getElementById('replay-chars').addEventListener('click', playChars);
        ScrollTrigger.create({ trigger: '#chars-target', start: 'top 85%', onEnter: playChars, once: true });
      } catch (err: any) {
        console.warn("[motion-menu] char-cascade failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CharCascade;
