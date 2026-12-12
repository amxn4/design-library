// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// word scrub — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "    <div class=\"scrub-block mm-stage\" data-slug=\"word-scrub\" data-n=\"10\" data-role=\"type\" data-kind=\"pattern\" data-tech=\"gsap\" data-intensity=\"light\" data-status=\"unaudited\" data-sec=\"B\" data-tier=\"B\" data-tags=\"text\" data-title=\"word scrub\">\n      <p style=\"font-family:var(--mono); font-size:.72rem; color:var(--acc); margin-bottom:1.4rem;\">10 \u00b7 WORD-BY-WORD SCROLL SCRUB \u2014 keep scrolling, the sentence lights up with you</p>\n      <p class=\"scrub-words\" id=\"scrub-target\">Each word of this sentence brightens as you scroll, so the reader literally cannot skim past your best line \u2014 the scroll bar becomes the narrator's voice.</p>\n      <p class=\"order\" style=\"border:0; padding:1rem 0 0;\">Say: <b>\"manifesto paragraph gets 10\"</b>.</p>\n    </div>";

export function WordScrub() {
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
        /* ============ 10 · word scrub ============ */
        const scrubEl = document.getElementById('scrub-target');
        {
          const words = scrubEl.textContent.trim().split(/\s+/);
          scrubEl.textContent = '';
          words.forEach((w, i) => {
            const s = document.createElement('span');
            s.textContent = w;
            scrubEl.appendChild(s);
            if (i < words.length - 1) scrubEl.appendChild(document.createTextNode(' '));
          });
          gsap.to(scrubEl.querySelectorAll('span'), {
            opacity: 1, stagger: 0.06, ease: 'none',
            scrollTrigger: { trigger: scrubEl, start: 'top 80%', end: 'top 30%', scrub: true },
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] word-scrub failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WordScrub;
