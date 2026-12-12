// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Bordered panel CTA with two actions — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">445</span><h3>Bordered panel CTA with two actions</h3><div class=\"tags\"><i>cta</i><i>panel</i><i>actions</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"bordered-panel-cta-two-actions\" href=\"/r/bordered-panel-cta-two-actions.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"cbp\">\n  <div class=\"cbp-panel\">\n    <h3 class=\"cbp-h\">Two ways to start.</h3>\n    <p class=\"cbp-sub\">Pick whichever fits how you like to work.</p>\n    <div class=\"cbp-actions\">\n      <button class=\"cbp-btn cbp-btn--primary\" type=\"button\">Start a brief</button>\n      <button class=\"cbp-btn cbp-btn--ghost\" type=\"button\">Book a call</button>\n    </div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;give me a CTA panel with two actions&quot; \u2014 a bordered card holding one filled and one outlined button side by side; reach for it when visitors split roughly evenly between two next steps.</p>\n      </article>";

export function BorderedPanelCtaTwoActions() {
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
        console.warn("[motion-menu] bordered-panel-cta-two-actions failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BorderedPanelCtaTwoActions;
