// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Snap strip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">342</span><h3>Snap strip</h3><div class=\"tags\"><i>gallery</i><i>scroll</i><i>native</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"snap-strip\" href=\"/r/snap-strip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gss\" tabindex=\"0\">\n  <div class=\"gss-item gss-1\"><span>01</span></div>\n  <div class=\"gss-item gss-2\"><span>02</span></div>\n  <div class=\"gss-item gss-3\"><span>03</span></div>\n  <div class=\"gss-item gss-4\"><span>04</span></div>\n</div></div>\n        <p class=\"order\">Say: &quot;browse it as a snap strip&quot; \u2014 native CSS scroll-snap, no carousel library, works with a trackpad and a thumb.</p>\n      </article>";

export function SnapStrip() {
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

      } catch (err: any) {
        console.warn("[motion-menu] snap-strip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SnapStrip;
