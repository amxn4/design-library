// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Checklist panel — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">408</span><h3>Checklist panel</h3><div class=\"tags\"><i>content</i><i>list</i><i>panel</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"checklist-panel\" href=\"/r/checklist-panel.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ckp\">\n  <h4 class=\"ckp-h\">What this covers</h4>\n  <ul class=\"ckp-list\">\n    <li class=\"ckp-i\">A first item</li><li class=\"ckp-i\">A second item</li>\n    <li class=\"ckp-i\">A third item</li><li class=\"ckp-i ckp-off\">Not included</li>\n  </ul>\n</div></div>\n        <p class=\"order\">Say: &quot;list it as a checklist&quot; \u2014 ticked rows in a bordered panel. For scope, inclusions, or requirements.</p>\n      </article>";

export function ChecklistPanel() {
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
        console.warn("[motion-menu] checklist-panel failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ChecklistPanel;
