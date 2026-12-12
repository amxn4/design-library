// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// word rotator — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">63</span><h3>Word rotator</h3><div class=\"tags\"><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"word-rotator\" href=\"/r/word-rotator.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"rotator\">Built for <span class=\"slot\"><span id=\"rotator-word\">taste</span></span></div>\n        </div>\n        <p class=\"order\">Say: <b>\"hero line rotates with 63\"</b> \u2014 one slot in the sentence flips through your value props.</p>\n      </article>";

export function WordRotator() {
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
        /* ---- 63 · word rotator ---- */
        (async function rotatorLoop() {
          const el = document.getElementById('rotator-word');
          const words = ['taste', 'speed', 'revenue', 'the long run'];
          let i = 1;
          while (true) {
            await wait(2000);
            await new Promise((res) => gsap.to(el, { rotationX: 90, y: -8, opacity: 0, duration: 0.32, ease: 'power2.in', onComplete: res }));
            el.textContent = words[i % words.length];
            gsap.fromTo(el, { rotationX: -90, y: 8, opacity: 0 }, { rotationX: 0, y: 0, opacity: 1, duration: 0.42, ease: 'power2.out' });
            i++;
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] word-rotator failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WordRotator;
