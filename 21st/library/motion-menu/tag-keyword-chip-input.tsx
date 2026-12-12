// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Tag and keyword chip input — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">461</span><h3>Tag and keyword chip input</h3><div class=\"tags\"><i>form</i><i>tags</i><i>chips</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"tag-keyword-chip-input\" href=\"/r/tag-keyword-chip-input.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='ftag-wrap'><span class='ftag-label'>Keywords</span><div class='ftag-field'><span class='ftag-chip'>Editorial<button class='ftag-remove' type='button' aria-label='Remove Editorial'>\u00d7</button></span><span class='ftag-chip'>Minimal<button class='ftag-remove' type='button' aria-label='Remove Minimal'>\u00d7</button></span><span class='ftag-chip'>Dark mode<button class='ftag-remove' type='button' aria-label='Remove Dark mode'>\u00d7</button></span><input class='ftag-input' type='text' placeholder='Add keyword\u2026' aria-label='Add keyword'></div></div></div>\n        <p class=\"order\">Say: &quot;tag input is &lt;n&gt;&quot; \u2014 removable keyword chips with a trailing text field; reach for it wherever someone builds a list of their own terms.</p>\n      </article>";

export function TagKeywordChipInput() {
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
        console.warn("[motion-menu] tag-keyword-chip-input failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TagKeywordChipInput;
