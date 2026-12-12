// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Size and dimension selector — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">400</span><h3>Size and dimension selector</h3><div class=\"tags\"><i>product</i><i>size</i><i>dimensions</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"size-dimension-selector\" href=\"/r/size-dimension-selector.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class=\"pds-wrap\">\n  <div class=\"pds-sizes\">\n    <input class=\"pds-input\" type=\"radio\" name=\"pds-size\" id=\"pds-s\" aria-label=\"pds-s\">\n    <label class=\"pds-opt\" for=\"pds-s\">S</label>\n    <input class=\"pds-input\" type=\"radio\" name=\"pds-size\" id=\"pds-m\" checked aria-label=\"pds-m\">\n    <label class=\"pds-opt\" for=\"pds-m\">M</label>\n    <input class=\"pds-input\" type=\"radio\" name=\"pds-size\" id=\"pds-l\" aria-label=\"pds-l\">\n    <label class=\"pds-opt\" for=\"pds-l\">L</label>\n    <input class=\"pds-input\" type=\"radio\" name=\"pds-size\" id=\"pds-xl\" aria-label=\"pds-xl\">\n    <label class=\"pds-opt\" for=\"pds-xl\">XL</label>\n  </div>\n  <dl class=\"pds-dims\">\n    <div><dt>Width</dt><dd>1800 mm</dd></div>\n    <div><dt>Depth</dt><dd>900 mm</dd></div>\n    <div><dt>Height</dt><dd>450 mm</dd></div>\n  </dl>\n</form></div>\n        <p class=\"order\">Say: &quot;size selector is &lt;n&gt;&quot; \u2014 a row of size buttons over a live dimension readout, radio inputs only; reach for it wherever a product ships in more than one size.</p>\n      </article>";

export function SizeDimensionSelector() {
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
        console.warn("[motion-menu] size-dimension-selector failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SizeDimensionSelector;
