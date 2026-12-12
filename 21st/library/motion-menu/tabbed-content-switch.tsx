// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Tabbed content switch — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">548</span><h3>Tabbed content switch</h3><div class=\"tags\"><i>content</i><i>tabs</i><i>interactive</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"tabbed-content-switch\" href=\"/r/tabbed-content-switch.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"cts-wrap\">\n  <div class=\"cts-tabs\" role=\"tablist\" aria-label=\"Section\">\n    <input class=\"cts-input\" type=\"radio\" name=\"cts-t\" id=\"cts-1\" checked aria-label=\"cts-1\">\n    <label class=\"cts-tab\" for=\"cts-1\">Overview</label>\n    <input class=\"cts-input\" type=\"radio\" name=\"cts-t\" id=\"cts-2\" aria-label=\"cts-2\">\n    <label class=\"cts-tab\" for=\"cts-2\">Specs</label>\n    <input class=\"cts-input\" type=\"radio\" name=\"cts-t\" id=\"cts-3\" aria-label=\"cts-3\">\n    <label class=\"cts-tab\" for=\"cts-3\">Notes</label>\n  </div>\n  <div class=\"cts-panels\">\n    <p class=\"cts-panel cts-p1\">The Alta bench at a glance: solid walnut, 1.8 metres, built for daily use.</p>\n    <p class=\"cts-panel cts-p2\">1800 \u00d7 900 \u00d7 450 mm \u00b7 FSC walnut \u00b7 powder-coated steel legs \u00b7 31 kg.</p>\n    <p class=\"cts-panel cts-p3\">Re-oil twice a year. Keep it out of standing water; it will outlast you.</p>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;switch the content in tabs&quot; \u2014 real radio inputs and :has(), no JS, so one panel of copy replaces another on click. For overview/specs/notes style content.</p>\n      </article>";

export function TabbedContentSwitch() {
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
        console.warn("[motion-menu] tabbed-content-switch failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TabbedContentSwitch;
