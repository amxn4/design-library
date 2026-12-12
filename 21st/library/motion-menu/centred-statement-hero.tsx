// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Centred statement hero — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">344</span><h3>Centred statement hero</h3><div class=\"tags\"><i>hero</i><i>centered</i><i>statement</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"centred-statement-hero\" href=\"/r/centred-statement-hero.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"hcs-wrap\">\n  <p class=\"hcs-eyebrow\">New \u2014 version two</p>\n  <h3 class=\"hcs-title\">One platform.<br>Every workflow.</h3>\n  <a class=\"hcs-cta\" href=\"#\">Get started<span aria-hidden=\"true\"> \u2192</span></a>\n</section></div>\n        <p class=\"order\">Say: &quot;give me a centred statement hero&quot; \u2014 an eyebrow, one bold claim, a single CTA; reach for it when the product needs one clear sentence and nothing competing with it.</p>\n      </article>";

export function CentredStatementHero() {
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
        console.warn("[motion-menu] centred-statement-hero failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CentredStatementHero;
