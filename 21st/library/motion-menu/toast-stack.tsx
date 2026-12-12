// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// toast stack — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">76</span><h3>Toast stack</h3><div class=\"tags\"><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"toast-stack\" href=\"/r/toast-stack.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <button class=\"btn\" id=\"toast-btn\">trigger an event</button>\n          <div class=\"toast-zone\" id=\"toast-zone\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"notifications = 76\"</b> \u2014 events slide in, stack, and excuse themselves. Cart adds, saves, agent updates.</p>\n      </article>";

export function ToastStack() {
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
        /* ---- 76 · toast stack ---- */
        {
          const zone = document.getElementById('toast-zone');
          const msgs = ['✓ added to cart — Monitor 27Q', '✓ saved to wishlist', '⚡ agent: order #1043 shipped', '✓ size guide sent', '⚡ price drop on 2 saved items'];
          let i = 0;
          document.getElementById('toast-btn').addEventListener('click', () => {
            const t = document.createElement('div');
            t.className = 'toast';
            t.textContent = msgs[i++ % msgs.length];
            zone.appendChild(t);
            gsap.fromTo(t, { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
            setTimeout(() => {
              gsap.to(t, { x: 70, opacity: 0, height: 0, marginTop: -8, paddingTop: 0, paddingBottom: 0, duration: 0.4, ease: 'power2.in', onComplete: () => t.remove() });
            }, 2600);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] toast-stack failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ToastStack;
