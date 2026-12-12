// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// snap chapters — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">90</span><h3>Snap chapters</h3><div class=\"tags\"><i>scroll-snap</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"snap-chapters\" href=\"/r/snap-chapters.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"chapters\" id=\"chapters\" data-lenis-prevent>\n            <div class=\"chap\"><h4>01</h4><p>each chapter owns the frame</p></div>\n            <div class=\"chap\"><h4>02</h4><p>snap, don't scrolljack</p></div>\n            <div class=\"chap\"><h4>03</h4><p>dots know where you are</p></div>\n          </div>\n          <div class=\"chap-dots\" id=\"chap-dots\"><i class=\"on\"></i><i></i><i></i></div>\n        </div>\n        <p class=\"order\">Say: <b>\"story mode = 90\"</b> \u2014 full-frame chapters with position dots. Decks, manifestos, product tours.</p>\n      </article>";

export function SnapChapters() {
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
        /* ---- 90 · snap chapters ---- */
        {
          const box = document.getElementById('chapters');
          const dots = document.getElementById('chap-dots');
          box.addEventListener('scroll', () => {
            const idx = Math.round(box.scrollTop / box.clientHeight);
            [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx));
          }, { passive: true });
        }
      } catch (err: any) {
        console.warn("[motion-menu] snap-chapters failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SnapChapters;
