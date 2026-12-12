// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Segmented pill switcher — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">315</span><h3>Segmented pill switcher</h3><div class=\"tags\"><i>nav</i><i>css</i><i>toggle</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"segmented-pill-switcher\" href=\"/r/segmented-pill-switcher.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='nsp-wrap'><div class='nsp-group' role='radiogroup' aria-label='View'><input class='nsp-input' type='radio' name='nsp-seg' id='nsp-a' checked aria-label=\"nsp-a\"><label class='nsp-seg' for='nsp-a'>Design</label><input class='nsp-input' type='radio' name='nsp-seg' id='nsp-b' aria-label=\"nsp-b\"><label class='nsp-seg' for='nsp-b'>Build</label><input class='nsp-input' type='radio' name='nsp-seg' id='nsp-c' aria-label=\"nsp-c\"><label class='nsp-seg' for='nsp-c'>Ship</label><span class='nsp-thumb' aria-hidden='true'></span></div><p class='nsp-cap'>a real switch \u2014 click a segment</p></div></div>\n        <p class=\"order\">Say: &quot;segmented pill switcher&quot; \u2014 a real three-way radio control with a pill that slides to the checked option; reach for it for view toggles, not page navigation.</p>\n      </article>";

export function SegmentedPillSwitcher() {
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
        console.warn("[motion-menu] segmented-pill-switcher failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SegmentedPillSwitcher;
