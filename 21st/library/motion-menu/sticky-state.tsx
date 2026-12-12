// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// sticky-state — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">202</span><h3>Sticky-state styling</h3><div class=\"tags\"><i>scroll-state()</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sticky-state\" href=\"/r/sticky-state.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><span class=\"support-badge\" id=\"sup-202\"></span><div class=\"stickydemo\" id=\"stickydemo\" data-lenis-prevent></div></div>\n        <p class=\"order\">Say: <b>\"headers know via 202\"</b> \u2014 the bar restyles itself the moment it sticks. Zero JS where supported; scroll the box.</p>\n      </article>";

export function StickyState() {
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
        /* ---- 202 · sticky-state ---- */
        {
          setSupport('sup-202', CSS.supports('container-type', 'scroll-state'));
          const box = document.getElementById('stickydemo');
          box.innerHTML = '<div style="height:46px"></div><div class="sticky-bar">COLLECTION — watch me change when I stick</div><div class="sticky-filler">keep scrolling…<br><br>the bar above is position:sticky.<br><br>when it pins to the top, scroll-state(stuck) restyles it —<br>green tint, green border —<br><br>with zero JavaScript<br>in supporting browsers.<br><br>keep going…<br><br>…<br><br>done.</div>';
        }
      } catch (err: any) {
        console.warn("[motion-menu] sticky-state failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StickyState;
