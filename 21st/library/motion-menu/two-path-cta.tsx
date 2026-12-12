// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-path CTA — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">501</span><h3>Two-path CTA</h3><div class=\"tags\"><i>cta</i><i>choice</i><i>layout</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-path-cta\" href=\"/r/two-path-cta.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ctp\">\n  <a class=\"ctp-p ctp-main\" href=\"#\"><b>I'm ready</b><span>Start the brief \u2192</span></a>\n  <a class=\"ctp-p\" href=\"#\"><b>Not yet</b><span>See how it works \u2192</span></a>\n</div></div>\n        <p class=\"order\">Say: &quot;give them two doors&quot; \u2014 ready now versus not yet. Both are a yes; only one is a purchase.</p>\n      </article>";

export function TwoPathCta() {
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
        console.warn("[motion-menu] two-path-cta failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoPathCta;
