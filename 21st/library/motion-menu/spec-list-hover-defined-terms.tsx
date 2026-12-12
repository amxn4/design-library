// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Spec list with hover-defined terms — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">593</span><h3>Spec list with hover-defined terms</h3><div class=\"tags\"><i>product</i><i>spec</i><i>glossary</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"spec-list-hover-defined-terms\" href=\"/r/spec-list-hover-defined-terms.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"psg-wrap\">\n  <div class=\"psg-row\">\n    <span class=\"psg-label\">Grade A</span>\n    <span class=\"psg-term\"><button class=\"psg-btn\" type=\"button\" aria-label=\"What does Grade A mean?\">?</button><span class=\"psg-tip\" role=\"note\">Kiln-dried to 8% moisture \u2014 no movement after install.</span></span>\n    <span class=\"psg-val\">FSC walnut</span>\n  </div>\n  <div class=\"psg-row\">\n    <span class=\"psg-label\">Density</span>\n    <span class=\"psg-term\"><button class=\"psg-btn\" type=\"button\" aria-label=\"What does Density mean?\">?</button><span class=\"psg-tip\" role=\"note\">640 kg/m\u00b3 \u2014 heavy enough to never feel flimsy.</span></span>\n    <span class=\"psg-val\">640 kg/m\u00b3</span>\n  </div>\n  <div class=\"psg-row\">\n    <span class=\"psg-label\">Finish class</span>\n    <span class=\"psg-term\"><button class=\"psg-btn\" type=\"button\" aria-label=\"What does Finish class mean?\">?</button><span class=\"psg-tip\" role=\"note\">Class II \u2014 wipeable, food-safe once cured.</span></span>\n    <span class=\"psg-val\">Hardwax II</span>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;glossary spec list is &lt;n&gt;&quot; \u2014 spec rows with a small marker that reveals a plain-words definition on hover or focus; reach for it when a spec sheet uses jargon a buyer shouldn't have to look up elsewhere.</p>\n      </article>";

export function SpecListHoverDefinedTerms() {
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
        console.warn("[motion-menu] spec-list-hover-defined-terms failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpecListHoverDefinedTerms;
