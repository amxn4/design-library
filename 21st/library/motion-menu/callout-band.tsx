// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Callout band — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">376</span><h3>Callout band</h3><div class=\"tags\"><i>content</i><i>callout</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"callout-band\" href=\"/r/callout-band.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"clb\"><span class=\"clb-tag\">Important</span><p class=\"clb-text\">The one sentence in this section a reader must not skim past, set apart so they cannot.</p></div></div>\n        <p class=\"order\">Say: &quot;pull it out as a callout band&quot; \u2014 a bordered aside for the sentence that must not be skimmed past.</p>\n      </article>";

export function CalloutBand() {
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
        console.warn("[motion-menu] callout-band failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CalloutBand;
