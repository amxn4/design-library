// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Centered wordmark bar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">313</span><h3>Centered wordmark bar</h3><div class=\"tags\"><i>nav</i><i>css</i><i>minimal</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"centered-wordmark-bar\" href=\"/r/centered-wordmark-bar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='ncw-wrap'><nav class='ncw-bar' aria-label='Primary'><a class='ncw-side' href='#'>Index</a><a class='ncw-mark' href='#'>AURELIA</a><button class='ncw-cta' type='button'>Contact</button></nav><p class='ncw-cap'>a balanced flank on either side of the mark</p></div></div>\n        <p class=\"order\">Say: &quot;centered wordmark nav&quot; \u2014 a minimal top bar with the mark dead-centre and matched flanks either side; reach for it when the brand mark should read as the anchor, not a corner logo.</p>\n      </article>";

export function CenteredWordmarkBar() {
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
        console.warn("[motion-menu] centered-wordmark-bar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CenteredWordmarkBar;
