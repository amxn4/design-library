// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Tabbed spec groups — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">595</span><h3>Tabbed spec groups</h3><div class=\"tags\"><i>product</i><i>tabs</i><i>spec</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"tabbed-spec-groups\" href=\"/r/tabbed-spec-groups.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ptg-wrap\">\n  <input class=\"ptg-input\" type=\"radio\" name=\"ptg-tab\" id=\"ptg-t1\" checked aria-label=\"ptg-t1\">\n  <input class=\"ptg-input\" type=\"radio\" name=\"ptg-tab\" id=\"ptg-t2\" aria-label=\"ptg-t2\">\n  <input class=\"ptg-input\" type=\"radio\" name=\"ptg-tab\" id=\"ptg-t3\" aria-label=\"ptg-t3\">\n  <div class=\"ptg-tabs\" role=\"radiogroup\" aria-label=\"Spec section\">\n    <label class=\"ptg-tab\" for=\"ptg-t1\">Overview</label>\n    <label class=\"ptg-tab\" for=\"ptg-t2\">Materials</label>\n    <label class=\"ptg-tab\" for=\"ptg-t3\">Care</label>\n  </div>\n  <div class=\"ptg-body\">\n    <p class=\"ptg-panel ptg-p1\">A line about what it is, not why it's special.</p>\n    <p class=\"ptg-panel ptg-p2\">A short note on what it's made from.</p>\n    <p class=\"ptg-panel ptg-p3\">A short note on upkeep.</p>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;tabbed specs are &lt;n&gt;&quot; \u2014 radio-driven CSS-only tabs switching between spec categories, no JS; reach for it as an alternative to an accordion when the sections are peers, not a stack.</p>\n      </article>";

export function TabbedSpecGroups() {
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
        console.warn("[motion-menu] tabbed-spec-groups failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TabbedSpecGroups;
