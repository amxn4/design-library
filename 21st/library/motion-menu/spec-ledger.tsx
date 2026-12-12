// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Spec ledger — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">326</span><h3>Spec ledger</h3><div class=\"tags\"><i>content</i><i>spec</i><i>table</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"spec-ledger\" href=\"/r/spec-ledger.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"spl\">\n  <p class=\"spl-kick\">Specification</p>\n  <dl class=\"spl-list\">\n    <div class=\"spl-row\"><dt>Species</dt><dd>Black walnut</dd></div>\n    <div class=\"spl-row\"><dt>Finish</dt><dd>Hardwax oil, matte</dd></div>\n    <div class=\"spl-row\"><dt>Dimensions</dt><dd>1800 \u00d7 900 \u00d7 40 mm</dd></div>\n    <div class=\"spl-row\"><dt>Lead time</dt><dd>6 weeks</dd></div>\n  </dl>\n</div></div>\n        <p class=\"order\">Say: &quot;spec it as a ledger&quot; \u2014 label/value rows on hairlines. What a datasheet looks like when someone cared.</p>\n      </article>";

export function SpecLedger() {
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
        console.warn("[motion-menu] spec-ledger failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpecLedger;
