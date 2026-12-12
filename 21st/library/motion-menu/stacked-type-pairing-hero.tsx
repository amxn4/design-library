// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Stacked type-pairing hero — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">476</span><h3>Stacked type-pairing hero</h3><div class=\"tags\"><i>hero</i><i>typography</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stacked-type-pairing-hero\" href=\"/r/stacked-type-pairing-hero.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"hsm\">\n  <p class=\"hsm-mono\">SECTION \u2014 01 / STUDY</p>\n  <h3 class=\"hsm-display\">Form follows<br>a quieter logic.</h3>\n  <p class=\"hsm-mono hsm-mono--b\">Editorial \u00b7 Typography \u00b7 Layout</p>\n</section></div>\n        <p class=\"order\">Say: &quot;give me a hero with a serif/mono pairing&quot; \u2014 an italic display line stacked between two small monospace labels; reach for it when the typography itself should carry the editorial tone.</p>\n      </article>";

export function StackedTypePairingHero() {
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
        console.warn("[motion-menu] stacked-type-pairing-hero failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StackedTypePairingHero;
