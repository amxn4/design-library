// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// blur-in reveal — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">61</span><h3>Blur-in reveal</h3><div class=\"tags\"><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"blur-reveal\" href=\"/r/blur-reveal.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <button class=\"btn corner\" id=\"replay-blur\">replay</button>\n          <h4 class=\"blur-heading\" id=\"blur-heading\">Focus arrives late</h4>\n        </div>\n        <p class=\"order\">Say: <b>\"soft entrances use 61\"</b> \u2014 characters sharpen out of a blur. Dreamier than 07.</p>\n      </article>";

export function BlurReveal() {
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
        /* ---- 61 · blur-in reveal ---- */
        {
          const chars = splitChars(document.getElementById('blur-heading'));
          const play = () => gsap.fromTo(chars,
            { opacity: 0, filter: 'blur(10px)', y: 8 },
            { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.9, ease: 'power2.out', stagger: 0.035 });
          document.getElementById('replay-blur').addEventListener('click', play);
          ScrollTrigger.create({ trigger: '#blur-heading', start: 'top 85%', onEnter: play, once: true });
        }
      } catch (err: any) {
        console.warn("[motion-menu] blur-reveal failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BlurReveal;
