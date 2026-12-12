// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Big-ask closer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">277</span><h3>Big-ask closer</h3><div class=\"tags\"><i>footer</i><i>type</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"big-ask-closer\" href=\"/r/big-ask-closer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"fba\">\n  <p class=\"fba-kick\">Next</p>\n  <h3 class=\"fba-line\">Let's make<br><span class=\"fba-em\">something</span></h3>\n  <a class=\"fba-mail\" href=\"#\">hello@example.com</a>\n</div></div>\n        <p class=\"order\">Say: &quot;end on the big ask&quot; \u2014 oversized closing line with the address as the only link. A visible ending shortens the perceived middle.</p>\n      </article>";

export function BigAskCloser() {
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
        console.warn("[motion-menu] big-ask-closer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BigAskCloser;
