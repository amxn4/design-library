// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Web Share — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"S\">\n        <header><span class=\"num\">223</span><h3>Web Share</h3><div class=\"tags\"><i>native</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"web-share\" href=\"/r/web-share.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/web-share\">See the code \u2192</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem;\">\n          <span class=\"support-badge\" id=\"sup-223\"></span>\n          <button class=\"btn\" id=\"share-btn\">share the motion menu</button>\n        </div>\n        <p class=\"order\">Say: <b>\"sharing native via 223\"</b> \u2014 the OS share sheet, not a row of social icons. One API call.</p>\n      </article>";

export function WebShare() {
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
        /* ---- 223 · Web Share ---- */
        {
          setSupport('sup-223', !!navigator.share);
          document.getElementById('share-btn').addEventListener('click', () => {
            if (navigator.share) navigator.share({ title: 'Motion Menu', url: location.href }).catch(() => {});
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] web-share failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WebShare;
