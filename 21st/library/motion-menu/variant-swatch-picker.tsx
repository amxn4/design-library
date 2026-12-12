// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Variant swatch picker — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">401</span><h3>Variant swatch picker</h3><div class=\"tags\"><i>product</i><i>variant</i><i>swatch</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"variant-swatch-picker\" href=\"/r/variant-swatch-picker.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class=\"psw-wrap\">\n  <p class=\"psw-label\">Finish \u2014 <span class=\"psw-val\">Walnut</span></p>\n  <div class=\"psw-row\">\n    <input class=\"psw-input\" type=\"radio\" name=\"psw-finish\" id=\"psw-a\" checked aria-label=\"psw-a\">\n    <label class=\"psw-swatch psw-s1\" for=\"psw-a\"><span class=\"psw-sr\">Walnut</span></label>\n    <input class=\"psw-input\" type=\"radio\" name=\"psw-finish\" id=\"psw-b\" aria-label=\"psw-b\">\n    <label class=\"psw-swatch psw-s2\" for=\"psw-b\"><span class=\"psw-sr\">Ash</span></label>\n    <input class=\"psw-input\" type=\"radio\" name=\"psw-finish\" id=\"psw-c\" aria-label=\"psw-c\">\n    <label class=\"psw-swatch psw-s3\" for=\"psw-c\"><span class=\"psw-sr\">Charcoal</span></label>\n    <input class=\"psw-input\" type=\"radio\" name=\"psw-finish\" id=\"psw-d\" aria-label=\"psw-d\">\n    <label class=\"psw-swatch psw-s4\" for=\"psw-d\"><span class=\"psw-sr\">Ivory</span></label>\n  </div>\n</form></div>\n        <p class=\"order\">Say: &quot;swatch picker is &lt;n&gt;&quot; \u2014 a colour/finish choice as real radio inputs with no JS; reach for it wherever a product has variants to choose between.</p>\n      </article>";

export function VariantSwatchPicker() {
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
        console.warn("[motion-menu] variant-swatch-picker failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VariantSwatchPicker;
