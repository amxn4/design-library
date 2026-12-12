// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// skeleton shimmer loop — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">77</span><h3>Skeleton shimmer</h3><div class=\"tags\"><i>CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"skeleton-shimmer-loop\" href=\"/r/skeleton-shimmer-loop.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"skel loading\" id=\"skel\">\n            <div class=\"sk-img\"></div>\n            <div class=\"sk-lines\">\n              <div class=\"sk-line\" style=\"width:70%\"><span>The 27Q monitor \u2014 matte 4K panel</span></div>\n              <div class=\"sk-line\" style=\"width:45%\"><span>$128 \u00b7 ships in 2 days</span></div>\n              <div class=\"sk-line\" style=\"width:58%\"><span>\u2605\u2605\u2605\u2605\u2605 214 reviews</span></div>\n            </div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"loading states use 77\"</b> \u2014 content shape shimmers before data lands. This one loads on a loop.</p>\n      </article>";

export function SkeletonShimmerLoop() {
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
        /* ---- 77 · skeleton shimmer loop ---- */
        (async function skelLoop() {
          const skel = document.getElementById('skel');
          while (true) {
            skel.classList.add('loading');
            await wait(1900);
            skel.classList.remove('loading');
            await wait(2400);
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] skeleton-shimmer-loop failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SkeletonShimmerLoop;
